import { Router, Request, Response } from 'express'
import { db } from '../data/store'
import { processDecision } from '../domain/decisionEngine'
import { AppError } from '../domain/errors'

const router = Router()

const buildPayoutViewModel = (p: any) => {
  const creator = db.creators.get(p.creatorId)

  const signals = db.fraudSignals.get(p.id) || []

  const payoutSignals = signals.filter(
    (s) => s.entityType === 'payout' && s.entityId === p.id
  )
  const fraudSignal =
    payoutSignals.length > 0
      ? payoutSignals[payoutSignals.length - 1]
      : undefined

  const decisions = db.decisions.get(p.id) || []
  const decision =
    decisions.length > 0 ? decisions[decisions.length - 1] : undefined

  // Return full invoice objects instead of just IDs
  const invoices = db.invoices.get(p.id) || []

  // Find payment for this payout and get latest attempt
  let latestPaymentAttempt = undefined
  for (const payment of db.payments.values()) {
    if (payment.payoutId === p.id) {
      const attempts = db.paymentAttempts.get(payment.id) || []
      if (attempts.length > 0) {
        // Get the most recent attempt
        latestPaymentAttempt = attempts.sort(
          (a, b) =>
            new Date(b.attemptedAt).getTime() -
            new Date(a.attemptedAt).getTime()
        )[0]
      }
      break
    }
  }

  return {
    ...p,
    creator,
    fraudSignal,
    decision,
    invoices,
    latestPaymentAttempt,
  }
}

// GET /payouts
router.get('/', (req: Request, res: Response) => {
  const status =
    typeof req.query.status === 'string'
      ? req.query.status.toLowerCase()
      : undefined
  const rawPayouts = Array.from(db.payouts.values())

  let data = rawPayouts.map(buildPayoutViewModel)

  if (status && status !== 'all') {
    data = data.filter((p) => p.status === status)
  }

  data.sort(
    (a, b) =>
      new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime()
  )

  res.json({ data })
})

// POST /:id/decision
router.post('/:id/decision', async (req: Request, res: Response) => {
  const { id } = req.params
  const action = (req.body.action || req.body.type) as unknown
  const reason = req.body.reason as unknown

  if (typeof id !== 'string') {
    res.status(400).json({ error: 'ID required' })
    return
  }

  if (typeof action !== 'string') {
    res.status(400).json({ error: 'Action required' })
    return
  }

  const reasonString = typeof reason === 'string' ? reason : undefined

  try {
    await processDecision(id, action, reasonString)

    const payout = db.payouts.get(id)
    res.json({ data: buildPayoutViewModel(payout) })
  } catch (err) {
    if (err instanceof AppError) {
      res.status(err.statusCode).json({ error: err.message })
    } else {
      console.error(err)
      res.status(500).json({ error: 'Internal Server Error' })
    }
  }
})

export default router

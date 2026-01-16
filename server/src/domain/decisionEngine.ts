import { db } from '../data/store'
import { PayoutDecision } from './models'
import { AppError, NotFoundError, ValidationError } from './errors'

export const processDecision = async (
  payoutId: string,
  action: string,
  reason?: string
): Promise<PayoutDecision> => {
  if (!payoutId) {
    throw new ValidationError('Payout ID required')
  }

  const payout = db.payouts.get(payoutId)
  if (!payout) {
    throw new NotFoundError(`Payout ${payoutId} not found`)
  }

  if (action === 'reject' && !reason) {
    throw new ValidationError('Reason required for rejection')
  }

  if (payout.status === 'paid' || payout.status === 'rejected') {
    throw new ValidationError('Cannot change status of final state payout')
  }

  // 4. Create Decision
  const decision: PayoutDecision = {
    id: `dec_${Date.now()}`,
    payoutId: payoutId,
    action: action as 'approve' | 'reject' | 'hold',
    ...(reason ? { reason } : {}),
    decidedBy: 'mock_admin',
    decidedAt: new Date().toISOString(),
  }

  const existingDecisions = db.decisions.get(payoutId) || []
  db.decisions.set(payoutId, [...existingDecisions, decision])

  if (action === 'approve') {
    payout.status = 'paid'
  }
  if (action === 'reject') {
    payout.status = 'rejected'
  }
  if (action === 'hold') {
    payout.status = 'held'
  }

  db.payouts.set(payoutId, payout)

  console.log(
    `[Audit] Payout ${payoutId} ${action} by mock_admin. Reason: ${
      reason || 'N/A'
    }`
  )

  return decision
}

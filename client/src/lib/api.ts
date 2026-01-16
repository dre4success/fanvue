export const BASE_URL = 'http://localhost:8080/api'

export type PayoutStatus = 'pending' | 'flagged' | 'held' | 'paid' | 'rejected'

export interface Creator {
  id: string
  handle: string
  email: string
  riskTier?: 'low' | 'medium' | 'high'
}

export interface Payout {
  id: string
  creatorId: string
  amount: number
  currency: string
  status: PayoutStatus
  scheduledAt: string
  method: 'bank_transfer' | 'paypal'
  riskScore: number
  creator: Creator
  fraudSignal?: FraudSignal
  invoices?: PayoutInvoice[]
  latestPaymentAttempt?: PaymentAttempt
  decision?: PayoutDecision
}

export interface PayoutDecision {
  id: string
  payoutId: string
  action: 'approve' | 'reject' | 'hold'
  reason?: string
  decidedBy: string
  decidedAt: string
}

export interface FraudSignal {
  id: string
  entityType: 'creator' | 'payment' | 'payout'
  entityId: string
  riskScore: number
  flags: string[]
  detectedAt: string
}

export interface PayoutInvoice {
  id: string
  payoutId: string
  amount: number
  status: 'open' | 'paid' | 'void'
}

export interface PaymentAttempt {
  id: string
  paymentId: string
  attemptedAt: string
  status: 'success' | 'failed'
  errorCode?: string
}

export const fetchPayouts = async (status?: string): Promise<Payout[]> => {
  const query = status ? `?status=${status}` : ''
  const res = await fetch(`${BASE_URL}/payouts${query}`)
  const json = await res.json()
  return json.data
}

export const fetchStats = async () => {
  const res = await fetch(`${BASE_URL}/statistics`)
  return await res.json()
}

export const makeDecision = async (
  id: string,
  action: 'approve' | 'reject' | 'hold',
  reason?: string
) => {
  const res = await fetch(`${BASE_URL}/payouts/${id}/decision`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, reason }),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error || 'Failed to submit decision')
  }
  return await res.json()
}

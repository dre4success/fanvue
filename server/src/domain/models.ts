export type PayoutStatus =
  | 'pending' // scheduled, not yet acted on
  | 'flagged' // blocked by fraud signal
  | 'held' // manually paused
  | 'paid' // successfully settled
  | 'rejected' // permanently blocked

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
}

export interface PayoutInvoice {
  id: string
  payoutId: string
  amount: number
  status: 'open' | 'paid' | 'void'
}

export interface Payment {
  id: string
  payoutId: string
  provider: 'stripe' | 'adyen'
  status: 'initiated' | 'settled' | 'failed'
}

export interface PaymentAttempt {
  id: string
  paymentId: string
  attemptedAt: string
  status: 'success' | 'failed'
  errorCode?: string
}

export interface FraudSignal {
  id: string
  entityType: 'creator' | 'payment' | 'payout'
  entityId: string
  riskScore: number
  flags: string[]
  detectedAt: string
}

export interface PayoutDecision {
  id: string
  payoutId: string
  action: 'approve' | 'reject' | 'hold'
  reason?: string
  decidedBy: string
  decidedAt: string
}

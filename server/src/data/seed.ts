import { db } from './store'
import type { Creator, Payout } from '../domain/models'

export const seedDatabase = () => {
  // Clear existing
  Object.values(db).forEach((map) => map.clear())

  // Creators
  const creators: Creator[] = [
    {
      id: 'c1',
      handle: 'AliceWonder',
      email: 'alice@example.com',
      riskTier: 'low',
    },
    {
      id: 'c2',
      handle: 'BobBuilder',
      email: 'bob@example.com',
      riskTier: 'high',
    },
    {
      id: 'c3',
      handle: 'CharlieChef',
      email: 'charlie@example.com',
      riskTier: 'medium',
    },
    {
      id: 'c4',
      handle: 'DianaDeviant',
      email: 'diana@example.com',
      riskTier: 'low',
    },
  ]
  creators.forEach((c) => db.creators.set(c.id, c))

  // Payouts
  const payouts: Payout[] = [
    {
      id: 'p1',
      creatorId: 'c1',
      amount: 450.0,
      currency: 'USD',
      status: 'pending',
      scheduledAt: new Date().toISOString(),
      method: 'bank_transfer',
      riskScore: 10,
    },
    {
      id: 'p2',
      creatorId: 'c2',
      amount: 1250.5,
      currency: 'GBP',
      status: 'held',
      scheduledAt: new Date().toISOString(),
      method: 'paypal',
      riskScore: 85,
    },
    {
      id: 'p3',
      creatorId: 'c3',
      amount: 3200.0,
      currency: 'EUR',
      status: 'paid',
      scheduledAt: new Date(Date.now() - 86400000).toISOString(),
      method: 'bank_transfer',
      riskScore: 5,
    },
    {
      id: 'p4',
      creatorId: 'c4',
      amount: 8500.0,
      currency: 'USD',
      status: 'pending',
      scheduledAt: new Date().toISOString(),
      method: 'bank_transfer',
      riskScore: 65,
    },
  ]
  payouts.forEach((p) => db.payouts.set(p.id, p))

  // Fraud Signals
  db.fraudSignals.set('p1', [
    {
      id: 'fs1',
      entityType: 'payout',
      entityId: 'p1',
      riskScore: 10,
      flags: [],
      detectedAt: new Date().toISOString(),
    },
  ])
  // P2 signal
  db.fraudSignals.set('p2', [
    {
      id: 'fs2',
      entityType: 'payout',
      entityId: 'p2',
      riskScore: 85,
      flags: ['ip_mismatch'],
      detectedAt: new Date().toISOString(),
    },
  ])
  // P3 signal
  db.fraudSignals.set('p3', [
    {
      id: 'fs3',
      entityType: 'payout',
      entityId: 'p3',
      riskScore: 5,
      flags: [],
      detectedAt: new Date().toISOString(),
    },
  ])
  // P4 signal
  db.fraudSignals.set('p4', [
    {
      id: 'fs4',
      entityType: 'payout',
      entityId: 'p4',
      riskScore: 65,
      flags: ['large_amount'],
      detectedAt: new Date().toISOString(),
    },
  ])

  // Invoices (Keyed by PayoutID)
  db.invoices.set('p1', [
    { id: 'inv_101', payoutId: 'p1', amount: 450, status: 'paid' },
  ])
  db.invoices.set('p3', [
    { id: 'inv_301', payoutId: 'p3', amount: 1000, status: 'paid' },
    { id: 'inv_302', payoutId: 'p3', amount: 2200, status: 'paid' },
  ])

  // Decisions
  db.decisions.set('p3', [
    {
      id: 'd1',
      payoutId: 'p3',
      action: 'approve',
      decidedBy: 'system',
      decidedAt: new Date(Date.now() - 86400000).toISOString(),
    },
  ])

  // Payments (keyed by paymentId, but have payoutId reference)
  db.payments.set('pay_1', {
    id: 'pay_1',
    payoutId: 'p1',
    provider: 'stripe',
    status: 'initiated',
  })
  db.payments.set('pay_3', {
    id: 'pay_3',
    payoutId: 'p3',
    provider: 'stripe',
    status: 'settled',
  })
  db.payments.set('pay_4', {
    id: 'pay_4',
    payoutId: 'p4',
    provider: 'adyen',
    status: 'initiated',
  })

  // Payment Attempts (keyed by paymentId)
  db.paymentAttempts.set('pay_1', [
    {
      id: 'pa_1',
      paymentId: 'pay_1',
      attemptedAt: new Date().toISOString(),
      status: 'success',
    },
  ])
  db.paymentAttempts.set('pay_3', [
    {
      id: 'pa_3a',
      paymentId: 'pay_3',
      attemptedAt: new Date(Date.now() - 90000000).toISOString(),
      status: 'failed',
      errorCode: 'INSUFFICIENT_FUNDS',
    },
    {
      id: 'pa_3b',
      paymentId: 'pay_3',
      attemptedAt: new Date(Date.now() - 86400000).toISOString(),
      status: 'success',
    },
  ])
  db.paymentAttempts.set('pay_4', [
    {
      id: 'pa_4',
      paymentId: 'pay_4',
      attemptedAt: new Date(Date.now() - 3600000).toISOString(),
      status: 'failed',
      errorCode: 'BANK_DECLINED',
    },
  ])
}

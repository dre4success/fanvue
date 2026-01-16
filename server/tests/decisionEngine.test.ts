import request from 'supertest'
import app from '../src/app'
import { db } from '../src/data/store'
import { seedDatabase } from '../src/data/seed'
import type { Payout } from '../src/domain/models'

describe('Decision Logic', () => {
  // Reset database before each test
  beforeEach(() => {
    seedDatabase()
  })

  // Helper to get first payout
  const getFirstPayout = (): Payout => {
    const p = Array.from(db.payouts.values())[0]
    if (!p) throw new Error('No payouts in seed data')
    return p
  }

  describe('Reject action', () => {
    it('should reject a payout without a reason', async () => {
      const payout = getFirstPayout()
      payout.status = 'pending'
      db.payouts.set(payout.id, payout)

      const res = await request(app)
        .post(`/api/payouts/${payout.id}/decision`)
        .send({ action: 'reject' })

      expect(res.status).toBe(400)
      expect(res.body.error).toBe('Reason required for rejection')
    })

    it('should reject a payout with a valid reason', async () => {
      const payout = getFirstPayout()
      payout.status = 'pending'
      db.payouts.set(payout.id, payout)

      const res = await request(app)
        .post(`/api/payouts/${payout.id}/decision`)
        .send({ action: 'reject', reason: 'Suspicious activity detected' })

      expect(res.status).toBe(200)
      expect(res.body.data.status).toBe('rejected')
      expect(res.body.data.decision.reason).toBe('Suspicious activity detected')

      const updated = db.payouts.get(payout.id)
      expect(updated?.status).toBe('rejected')
    })
  })

  describe('Approve action', () => {
    it('should approve a pending payout', async () => {
      const payout = getFirstPayout()
      payout.status = 'pending'
      db.payouts.set(payout.id, payout)

      const res = await request(app)
        .post(`/api/payouts/${payout.id}/decision`)
        .send({ action: 'approve' })

      expect(res.status).toBe(200)
      expect(res.body.data.status).toBe('paid')

      const updated = db.payouts.get(payout.id)
      expect(updated?.status).toBe('paid')
    })

    it('should approve a held payout', async () => {
      const payout = getFirstPayout()
      payout.status = 'held'
      db.payouts.set(payout.id, payout)

      const res = await request(app)
        .post(`/api/payouts/${payout.id}/decision`)
        .send({ action: 'approve' })

      expect(res.status).toBe(200)
      expect(res.body.data.status).toBe('paid')
    })

    it('should approve a flagged payout', async () => {
      const payout = getFirstPayout()
      payout.status = 'flagged'
      db.payouts.set(payout.id, payout)

      const res = await request(app)
        .post(`/api/payouts/${payout.id}/decision`)
        .send({ action: 'approve' })

      expect(res.status).toBe(200)
      expect(res.body.data.status).toBe('paid')
    })
  })

  describe('Hold action', () => {
    it('should hold a pending payout', async () => {
      const payout = getFirstPayout()
      payout.status = 'pending'
      db.payouts.set(payout.id, payout)

      const res = await request(app)
        .post(`/api/payouts/${payout.id}/decision`)
        .send({ action: 'hold' })

      expect(res.status).toBe(200)
      expect(res.body.data.status).toBe('held')

      const updated = db.payouts.get(payout.id)
      expect(updated?.status).toBe('held')
    })

    it('should hold a flagged payout', async () => {
      const payout = getFirstPayout()
      payout.status = 'flagged'
      db.payouts.set(payout.id, payout)

      const res = await request(app)
        .post(`/api/payouts/${payout.id}/decision`)
        .send({ action: 'hold' })

      expect(res.status).toBe(200)
      expect(res.body.data.status).toBe('held')
    })
  })

  describe('Final state protection', () => {
    it('should not allow changing a Paid payout', async () => {
      const payout = getFirstPayout()
      payout.status = 'paid'
      db.payouts.set(payout.id, payout)

      const res = await request(app)
        .post(`/api/payouts/${payout.id}/decision`)
        .send({ action: 'reject', reason: 'Too late' })

      expect(res.status).toBe(400)
      expect(res.body.error).toContain('Cannot change status')
    })

    it('should not allow changing a Rejected payout', async () => {
      const payout = getFirstPayout()
      payout.status = 'rejected'
      db.payouts.set(payout.id, payout)

      const res = await request(app)
        .post(`/api/payouts/${payout.id}/decision`)
        .send({ action: 'approve' })

      expect(res.status).toBe(400)
      expect(res.body.error).toContain('Cannot change status')
    })

    it('should not allow holding a Rejected payout', async () => {
      const payout = getFirstPayout()
      payout.status = 'rejected'
      db.payouts.set(payout.id, payout)

      const res = await request(app)
        .post(`/api/payouts/${payout.id}/decision`)
        .send({ action: 'hold' })

      expect(res.status).toBe(400)
      expect(res.body.error).toContain('Cannot change status')
    })
  })

  describe('Error handling', () => {
    it('should return 404 for non-existent payout', async () => {
      const res = await request(app)
        .post('/api/payouts/non_existent_id/decision')
        .send({ action: 'approve' })

      expect(res.status).toBe(404)
      expect(res.body.error).toContain('not found')
    })

    it('should return 400 when action is missing', async () => {
      const payout = getFirstPayout()

      const res = await request(app)
        .post(`/api/payouts/${payout.id}/decision`)
        .send({})

      expect(res.status).toBe(400)
      expect(res.body.error).toBe('Action required')
    })
  })

  describe('Decision audit trail', () => {
    it('should create decision record with correct data', async () => {
      const payout = getFirstPayout()
      payout.status = 'pending'
      db.payouts.set(payout.id, payout)
      db.decisions.delete(payout.id) // Clear existing decisions

      const res = await request(app)
        .post(`/api/payouts/${payout.id}/decision`)
        .send({ action: 'approve' })

      expect(res.status).toBe(200)
      expect(res.body.data.decision).toBeDefined()
      expect(res.body.data.decision.action).toBe('approve')
      expect(res.body.data.decision.decidedBy).toBe('mock_admin')
      expect(res.body.data.decision.decidedAt).toBeDefined()
    })

    it('should preserve decision history', async () => {
      const payout = getFirstPayout()
      payout.status = 'pending'
      db.payouts.set(payout.id, payout)
      db.decisions.delete(payout.id)

      // First decision: hold
      await request(app)
        .post(`/api/payouts/${payout.id}/decision`)
        .send({ action: 'hold' })

      // Second decision: approve
      const res = await request(app)
        .post(`/api/payouts/${payout.id}/decision`)
        .send({ action: 'approve' })

      expect(res.status).toBe(200)

      const decisions = db.decisions.get(payout.id) ?? []
      expect(decisions).toHaveLength(2)
      expect(decisions[0]!.action).toBe('hold')
      expect(decisions[1]!.action).toBe('approve')
    })
  })
})

# Funds Console Challenge

## Setup
```bash
# Backend (port 3001)
cd server && npm install && npm run dev

# Frontend (port 3000)
cd client && npm install && npm run dev
```
Open http://localhost:3000

## What's Implemented
A Funds Console for operations specialists to review and action creator payouts:
- **Dashboard**: Header with stats (scheduled, held, flagged amounts), filterable payout table
- **Filters**: All, Pending, Paid, Held, Rejected, Flagged (persisted to localStorage)
- **Payout Table**: Creator, amount/currency, method, scheduled date, status, risk score
- **Detail Drawer**: Invoices (with status), latest payment attempt, fraud signals, decision history
- **Actions**: Approve, Hold, Reject (requires reason) with optimistic UI updates
- **Backend**: REST API with decision engine, audit logging, 14 unit tests

## Tech Stack
- **Frontend**: Next.js 15, TypeScript, Tailwind, TanStack Query
- **Backend**: Express, TypeScript, Jest/Supertest

## Data Model
In-memory `Map<string, Entity>` simulating relational storage:
- **Payout** -> has-many Invoices, has-one Creator, has-many Decisions
- **FraudSignal** -> keyed by PayoutID (1:N history, separate for async re-scoring)
- **Payment** -> has-many PaymentAttempts

### Production Schema
```sql
CREATE TABLE creators (
  id UUID PRIMARY KEY,
  handle VARCHAR,
  email VARCHAR UNIQUE,
  risk_tier VARCHAR -- 'low', 'medium', 'high'
);

CREATE TABLE payouts (
  id UUID PRIMARY KEY,
  creator_id UUID REFERENCES creators(id),
  amount DECIMAL(19,4),
  currency CHAR(3),
  status VARCHAR,        -- INDEX: pending, flagged, held, paid, rejected
  scheduled_at TIMESTAMP, -- INDEX
  method VARCHAR,
  risk_score INT
);

CREATE TABLE payout_invoices (
  id UUID PRIMARY KEY,
  payout_id UUID REFERENCES payouts(id), -- INDEX
  amount DECIMAL(19,4),
  status VARCHAR -- 'open', 'paid', 'void'
);

CREATE TABLE payments (
  id UUID PRIMARY KEY,
  payout_id UUID REFERENCES payouts(id),
  provider VARCHAR, -- 'stripe', 'adyen'
  status VARCHAR    -- 'initiated', 'settled', 'failed'
);

CREATE TABLE payment_attempts (
  id UUID PRIMARY KEY,
  payment_id UUID REFERENCES payments(id), -- INDEX
  attempted_at TIMESTAMP,
  status VARCHAR,  -- 'success', 'failed'
  error_code VARCHAR
);

CREATE TABLE fraud_signals (
  id UUID PRIMARY KEY,
  payout_id UUID REFERENCES payouts(id), -- INDEX
  risk_score INT,
  flags TEXT[],
  detected_at TIMESTAMP
);

CREATE TABLE payout_decisions (
  id UUID PRIMARY KEY,
  payout_id UUID REFERENCES payouts(id), -- INDEX
  decision_type VARCHAR, -- 'approve', 'reject', 'hold'
  reason TEXT,
  actor_id VARCHAR,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Why separate fraud_signals?** Fraud checks run async via 3rd parties (Trulioo, etc). Separate storage allows re-scoring without mutating payment records.

## Scope Decisions

**Prioritized:**
- End-to-end workflow (view -> filter -> select -> decide)
- Decision engine with state protection (can't modify paid/rejected)
- Audit trail for compliance
- 14 backend tests covering edge cases
- Invoice status and payment attempt display

**Deprioritized:**
- Frontend tests (backend tests prioritized)
- Authentication (documented, used mock_admin)
- Inline toast feedback (used alert() for speed)
- Idempotency handling (documented as future work)

## Scaling Considerations
- **Async fraud**: Workers consume fraud events, auto-approve low risk, flag high risk
- **Batching**: Approve -> `Ready_For_Batch`, cron generates SEPA/ACH files
- **Idempotency**: `Idempotency-Key` headers for decision endpoints

## Shortcuts & Limitations
- **Auth**: None. API assumes "mock_admin" user. Production: JWT/OAuth + RBAC
- **Database**: In-memory, resets on restart. Production: Postgres + ORM
- **Validation**: Basic. Production: Zod/Joi schemas
- **Audit**: Console logs. Production: Elasticsearch/Datadog

## AI Usage
| Prompt | Usage |
|--------|-------|
| "Tailwind class for pill filter button active/inactive" | UI styling |
| "TypeScript interface for Payout + seed data function" | Data model scaffolding |
| "Jest + TypeScript + Supertest setup for Express" | Test config boilerplate |

**Manual work**: Architecture planning, state transition logic, component assembly.

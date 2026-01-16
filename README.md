# Funds Console Challenge

## Setup
```bash
# Backend (port 8080)
cd server && npm install && npm run dev

# Frontend (port 3000)
cd client && npm install && npm run dev
```
Open http://localhost:3000

## Tech Stack
- **Frontend**: Next.js 15, TypeScript, Tailwind, TanStack Query
- **Backend**: Express, TypeScript, Jest/Supertest

## Data Model
In-memory `Map<string, Entity>` simulating relational storage. Key entities:
- **Payout** → has-many Invoices, has-one Creator
- **FraudSignal** → keyed by PayoutID (1:N history, separate for async re-scoring)
- **PayoutDecision** → audit trail keyed by PayoutID

### Production Schema
```sql
CREATE TABLE payouts (
  id UUID PRIMARY KEY,
  creator_id UUID REFERENCES creators(id),
  amount DECIMAL(19,4),
  currency CHAR(3),
  status VARCHAR,        -- INDEX
  scheduled_at TIMESTAMP -- INDEX
);

CREATE TABLE fraud_signals (
  id UUID PRIMARY KEY,
  payout_id UUID REFERENCES payouts(id),
  risk_score INT,
  flags TEXT[],
  detected_at TIMESTAMP
);

CREATE TABLE payout_decisions (
  id UUID PRIMARY KEY,
  payout_id UUID REFERENCES payouts(id),
  decision_type VARCHAR,
  reason TEXT,
  actor_id VARCHAR,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Why separate fraud_signals?** Fraud checks run async via 3rd parties (Trulioo, etc). Separate storage allows re-scoring without mutating payment records.

## Scaling Considerations
- **Async fraud**: Workers consume fraud events, auto-approve low risk, flag high risk
- **Batching**: Approve → `Ready_For_Batch`, cron generates SEPA/ACH files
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

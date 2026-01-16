import type {
  Creator,
  Payout,
  PayoutInvoice,
  Payment,
  PaymentAttempt,
  FraudSignal,
  PayoutDecision
} from "../domain/models";

export const db = {
  creators: new Map<string, Creator>(),
  payouts: new Map<string, Payout>(),
  invoices: new Map<string, PayoutInvoice[]>(),       // Key: PayoutID
  payments: new Map<string, Payment>(),               // Key: PaymentID
  paymentAttempts: new Map<string, PaymentAttempt[]>(), // Key: PaymentID
  fraudSignals: new Map<string, FraudSignal[]>(),     // Key: PayoutID
  decisions: new Map<string, PayoutDecision[]>()      // Key: PayoutID
};

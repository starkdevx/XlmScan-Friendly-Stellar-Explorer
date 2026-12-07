import { z } from "zod";
import type {
  CoverageInfo,
  LedgerBreakdownResult,
  NetworkPulseResult,
  TransferRecord,
} from "../stellar/providers/types";

export const IntentTypeSchema = z.enum([
  "account_transfers",
  "account_balances",
  "transaction_details",
  "contract_events",
  "network_pulse",
  "ledger_details",
  "ambiguous",
]);

export const DirectionSchema = z.enum(["incoming", "outgoing", "all"]);

export const AggregationSchema = z.enum([
  "sum",
  "count",
  "list",
  "senders",
  "failed_count",
]);

export const ParsedIntentSchema = z.object({
  intent: IntentTypeSchema,
  address: z.string().optional(),
  txHash: z.string().optional(),
  contractId: z.string().optional(),
  ledgerSequence: z.number().int().positive().optional(),
  direction: DirectionSchema.default("all"),
  asset: z
    .object({
      code: z.string().min(1).max(12),
    })
    .optional(),
  time_range: z
    .object({
      from: z.string().optional(),
      to: z.string().optional(),
      label: z.string().optional(),
    })
    .optional(),
  aggregation: AggregationSchema.default("list"),
  limit: z.number().int().min(1).max(50).optional(),
  clarification_needed: z.string().optional(),
});

export type ParsedIntent = z.infer<typeof ParsedIntentSchema>;

export interface NaturalLanguageQueryResult {
  question: string;
  network: "mainnet" | "testnet";
  parsedIntent: ParsedIntent;
  headline: string;
  subheadline: string;
  answer: string;
  needsClarification?: boolean;
  clarificationMessage?: string;
  evidence: {
    transfers?: TransferRecord[];
    transactionHash?: string;
    transactionSummary?: {
      hash: string;
      successful: boolean;
      ledger?: number;
      timestamp?: string;
      feeXlm?: string;
      operationCount: number;
      sourceAccount?: string;
      memo?: { type: string; value: string };
      contractId?: string;
      functionName?: string;
      operations?: Array<{
        index: number;
        title: string;
        sentence: string;
        category: string;
      }>;
      assetMovements?: Array<{
        direction: string;
        assetCode: string;
        amount: string;
        from?: string;
        to?: string;
      }>;
    };
    balances?: Array<{ code: string; balance: string; issuer?: string }>;
    networkPulse?: NetworkPulseResult;
    ledgerBreakdown?: LedgerBreakdownResult;
  };
  coverage: CoverageInfo;
  cached: boolean;
}

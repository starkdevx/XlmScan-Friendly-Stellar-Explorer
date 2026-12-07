"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  HelpCircle,
  ArrowRight,
  Coins,
  ArrowLeftRight,
  FileCode2,
  CheckCircle2,
  XCircle,
  Wallet,
  ChevronDown,
  ChevronUp,
  Layers,
  Clock,
  Fuel,
  Copy,
  Check,
  Cpu,
  MessageSquareText,
  Activity,
  Gauge,
} from "lucide-react";
import type { NaturalLanguageQueryResult } from "@/lib/ai/schemas";
import {
  formatAmount,
  formatDateTime,
  shortenAddress,
} from "@/lib/stellar/utils/format";
import { ActivityList } from "./ActivityList";
import { BalanceList } from "./BalanceList";
import { HistoryWarning } from "./HistoryWarning";
import { TokenAvatar } from "./TokenAvatar";

interface NaturalLanguageResultProps {
  result: NaturalLanguageQueryResult;
}

const INITIAL_TRANSFER_COUNT = 5;
const INITIAL_OPS_COUNT = 4;

function getIntentMeta(result: NaturalLanguageQueryResult) {
  if (result.needsClarification) {
    return {
      label: "Clarification needed",
      icon: HelpCircle,
      badgeClass: "border-amber-400/30 bg-amber-500/10 text-amber-300",
      topBar: "from-amber-400 via-orange-500 to-rose-500",
    };
  }

  switch (result.parsedIntent.intent) {
    case "account_balances":
      return {
        label: "Token Balances",
        icon: Coins,
        badgeClass: "border-cyan-400/30 bg-cyan-500/10 text-cyan-300",
        topBar: "from-cyan-400 via-sky-500 to-indigo-500",
      };
    case "transaction_details":
      return {
        label: "Transaction",
        icon: FileCode2,
        badgeClass: "border-indigo-400/30 bg-indigo-500/10 text-indigo-300",
        topBar: "from-indigo-400 via-violet-500 to-purple-500",
      };
    case "contract_events":
      return {
        label: "Contract Events",
        icon: Layers,
        badgeClass: "border-purple-400/30 bg-purple-500/10 text-purple-300",
        topBar: "from-purple-400 via-fuchsia-500 to-cyan-500",
      };
    case "network_pulse":
      return {
        label: "Network Health & Details",
        icon: Activity,
        badgeClass: "border-emerald-400/30 bg-emerald-500/10 text-emerald-300",
        topBar: "from-emerald-400 via-teal-400 to-cyan-500",
      };
    case "ledger_details":
      return {
        label: "Ledger Breakdown",
        icon: Layers,
        badgeClass: "border-cyan-400/30 bg-cyan-500/10 text-cyan-300",
        topBar: "from-cyan-400 via-indigo-500 to-violet-500",
      };
    default:
      return {
        label: "Transfer Activity",
        icon: ArrowLeftRight,
        badgeClass: "border-emerald-400/30 bg-emerald-500/10 text-emerald-300",
        topBar: "from-emerald-400 via-cyan-500 to-indigo-500",
      };
  }
}

export function NaturalLanguageResult({ result }: NaturalLanguageResultProps) {
  const [showAllTransfers, setShowAllTransfers] = useState(false);
  const [showAllOps, setShowAllOps] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const meta = getIntentMeta(result);
  const IntentIcon = meta.icon;
  const txSummary = result.evidence.transactionSummary;
  const pulse = result.evidence.networkPulse;
  const ledger = result.evidence.ledgerBreakdown;
  const transfers = result.evidence.transfers ?? [];
  const hasMoreTransfers = transfers.length > INITIAL_TRANSFER_COUNT;
  const visibleTransfers =
    hasMoreTransfers && !showAllTransfers
      ? transfers.slice(0, INITIAL_TRANSFER_COUNT)
      : transfers;

  const ops = txSummary?.operations ?? [];
  const hasMoreOps = ops.length > INITIAL_OPS_COUNT;
  const visibleOps =
    hasMoreOps && !showAllOps ? ops.slice(0, INITIAL_OPS_COUNT) : ops;

  function handleCopy(value: string) {
    navigator.clipboard?.writeText(value);
    setCopiedKey(value);
    setTimeout(() => setCopiedKey(null), 1500);
  }

  return (
    <div className="animate-fade-up space-y-5">
      {/* Main Answer Card */}
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0d1324]/95 p-5 sm:p-6 shadow-2xl shadow-black/40 backdrop-blur-xl">
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${meta.topBar}`}
        />

        {/* Compact Top Metadata Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
            >
              <IntentIcon className="h-3.5 w-3.5" />
              <span>{meta.label}</span>
            </span>

            <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-300">
              {result.network}
            </span>

            {result.cached && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                <Sparkles className="h-2.5 w-2.5" />
                Cached
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {result.parsedIntent.address && (
              <Link
                href={`/account/${result.parsedIntent.address}?network=${result.network}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-cyan-300 transition hover:border-cyan-400/40 hover:bg-cyan-500/10 hover:text-cyan-200"
              >
                <Wallet className="h-3.5 w-3.5" />
                <span>Inspect {shortenAddress(result.parsedIntent.address, 4)}</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            )}

            {result.evidence.transactionHash && (
              <button
                type="button"
                onClick={() => handleCopy(result.evidence.transactionHash!)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-xs text-slate-300 transition hover:border-cyan-400/40 hover:text-white"
                title={`Copy ${result.evidence.transactionHash}`}
              >
                <span>{shortenAddress(result.evidence.transactionHash, 6)}</span>
                {copiedKey === result.evidence.transactionHash ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-slate-400" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Concise Hero Headline & Answer */}
        <div className="mt-4">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {result.headline}
            </h2>
            {txSummary?.functionName && (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-purple-400/30 bg-purple-500/10 px-2.5 py-1 font-mono text-xs font-medium text-purple-200">
                <Cpu className="h-3.5 w-3.5 text-purple-300" />
                <span>{txSummary.functionName}()</span>
              </span>
            )}
          </div>
          {result.subheadline && (
            <p className="mt-1 text-xs sm:text-sm font-medium text-cyan-200/75">
              {result.subheadline}
            </p>
          )}
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-200">
            {result.answer}
          </p>
        </div>

        {/* Ledger Summary Strip (when ledgerBreakdown is present) */}
        {ledger && (
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
              <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <Layers className="h-3 w-3" />
                <span>Ledger</span>
              </div>
              <div className="mt-1 font-heading text-sm font-bold text-white tabular-nums">
                #{ledger.sequence.toLocaleString("en-US")}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
              <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <Clock className="h-3 w-3" />
                <span>Closed At</span>
              </div>
              <div className="mt-1 text-xs font-semibold text-slate-200">
                {formatDateTime(ledger.closedAt)}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Transactions
              </div>
              <div className="mt-1 font-heading text-sm font-bold text-white tabular-nums">
                {ledger.successfulTxCount} ok
                {ledger.failedTxCount > 0 && (
                  <span className="ml-1.5 text-xs font-medium text-rose-300">
                    · {ledger.failedTxCount} failed
                  </span>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
              <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <Fuel className="h-3 w-3" />
                <span>Ops & Base Fee</span>
              </div>
              <div className="mt-1 font-heading text-sm font-bold text-white tabular-nums">
                {ledger.operationCount} ops{" "}
                <span className="text-xs font-medium text-cyan-300">
                  · {ledger.baseFeeXlm} XLM
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Live Network Health & Details */}
        {pulse && (
          <div className="mt-5 space-y-4">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  <Layers className="h-3 w-3" />
                  <span>Latest Ledger</span>
                </div>
                <div className="mt-1 font-heading text-sm font-bold text-white tabular-nums">
                  #{pulse.sequence.toLocaleString("en-US")}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400">
                  {formatDateTime(pulse.closedAt)}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  <Activity className="h-3 w-3" />
                  <span>Speed & TPS</span>
                </div>
                <div className="mt-1 font-heading text-sm font-bold text-emerald-300 tabular-nums">
                  ~{pulse.avgCloseTimeSec}s finality
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400 tabular-nums">
                  {pulse.txPerSecond} tx/s · {pulse.opsPerSecond} ops/s
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Protocol & Reserve
                </div>
                <div className="mt-1 font-heading text-sm font-bold text-white tabular-nums">
                  Protocol v{pulse.protocolVersion}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400 tabular-nums">
                  Base reserve: {pulse.baseReserveXlm} XLM
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Latest Activity
                </div>
                <div className="mt-1 font-heading text-sm font-bold text-white tabular-nums">
                  {pulse.successfulTxCount} ok
                  {pulse.failedTxCount > 0 && (
                    <span className="ml-1.5 text-xs font-medium text-rose-300">
                      · {pulse.failedTxCount} failed
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400 tabular-nums">
                  {pulse.operationCount} operations
                </div>
              </div>
            </div>

            {/* Fee Gauge Card */}
            <div className="rounded-2xl border border-white/10 bg-[#080c18]/80 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-white">
                  <Gauge className="h-4 w-4 text-cyan-400" />
                  <span>Network Fee & Capacity Gauge</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400">
                    Ledger capacity: {Math.round(pulse.ledgerCapacityUsage * 100)}%
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      pulse.feeStatus === "Surge"
                        ? "bg-rose-500/15 text-rose-300 ring-1 ring-rose-400/30"
                        : pulse.feeStatus === "Elevated"
                        ? "bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/30"
                        : "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        pulse.feeStatus === "Surge"
                          ? "bg-rose-400"
                          : pulse.feeStatus === "Elevated"
                          ? "bg-amber-400"
                          : "bg-emerald-400"
                      }`}
                    />
                    {pulse.feeStatus}
                  </span>
                </div>
              </div>

              {/* Capacity Bar */}
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    pulse.feeStatus === "Surge"
                      ? "bg-gradient-to-r from-amber-400 to-rose-500"
                      : pulse.feeStatus === "Elevated"
                      ? "bg-gradient-to-r from-cyan-400 to-amber-400"
                      : "bg-gradient-to-r from-emerald-400 to-cyan-400"
                  }`}
                  style={{
                    width: `${Math.max(6, Math.round(pulse.ledgerCapacityUsage * 100))}%`,
                  }}
                />
              </div>

              {/* Fee Tiers */}
              <div className="mt-3.5 grid grid-cols-3 gap-2 text-center sm:text-left">
                <div className="rounded-xl bg-white/[0.03] px-3 py-2">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Base Fee
                  </div>
                  <div className="mt-0.5 font-mono text-xs font-semibold text-white">
                    {pulse.baseFeeXlm} XLM
                  </div>
                </div>
                <div className="rounded-xl bg-white/[0.03] px-3 py-2">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Median Fee
                  </div>
                  <div className="mt-0.5 font-mono text-xs font-semibold text-cyan-300">
                    {pulse.medianFeeXlm} XLM
                  </div>
                </div>
                <div className="rounded-xl bg-white/[0.03] px-3 py-2">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    90th Percentile
                  </div>
                  <div className="mt-0.5 font-mono text-xs font-semibold text-slate-200">
                    {pulse.p90FeeXlm} XLM
                  </div>
                </div>
              </div>
            </div>

            {/* Plain-English Network Facts */}
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-300">
              <span className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-1.5">
                Consensus: <strong className="text-white">SCP (No Mining)</strong>
              </span>
              <span className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-1.5">
                Epochs: <strong className="text-white">None (Continuous Ledgers)</strong>
              </span>
              <span className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-1.5">
                Total XLM Supply:{" "}
                <strong className="text-cyan-300">
                  {formatAmount(pulse.totalCoinsXlm)} XLM
                </strong>
              </span>
            </div>
          </div>
        )}

        {/* Rich Transaction Details Section */}
        {txSummary && (
          <div className="mt-5 space-y-4">
            {/* 4-Column Stat Strip */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Status
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-sm font-semibold">
                  {txSummary.successful ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      <span className="text-emerald-300">Succeeded</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 text-rose-400" />
                      <span className="text-rose-300">Failed</span>
                    </>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  <Layers className="h-3 w-3" />
                  <span>Ledger</span>
                </div>
                <div className="mt-1 font-heading text-sm font-bold text-white tabular-nums">
                  {txSummary.ledger != null
                    ? `#${txSummary.ledger.toLocaleString("en-US")}`
                    : "—"}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  <Fuel className="h-3 w-3" />
                  <span>Fee Paid</span>
                </div>
                <div className="mt-1 font-heading text-sm font-bold text-white tabular-nums">
                  {txSummary.feeXlm ? `${txSummary.feeXlm} XLM` : "—"}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  <Clock className="h-3 w-3" />
                  <span>Operations</span>
                </div>
                <div className="mt-1 font-heading text-sm font-bold text-white tabular-nums">
                  {txSummary.operationCount} op{txSummary.operationCount === 1 ? "" : "s"}
                </div>
              </div>
            </div>

            {/* Key Participants & Metadata Strip */}
            <div className="grid gap-2.5 sm:grid-cols-2">
              {txSummary.sourceAccount && (
                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-2.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Initiator
                  </span>
                  <Link
                    href={`/account/${txSummary.sourceAccount}?network=${result.network}`}
                    className="font-mono text-xs text-cyan-300 transition hover:text-cyan-200 hover:underline"
                  >
                    {shortenAddress(txSummary.sourceAccount, 6)}
                  </Link>
                </div>
              )}

              {txSummary.timestamp && (
                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-2.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Timestamp
                  </span>
                  <span className="text-xs font-medium text-slate-200">
                    {formatDateTime(txSummary.timestamp)}
                  </span>
                </div>
              )}

              {txSummary.contractId && (
                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-2.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Contract
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(txSummary.contractId!)}
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-purple-300 transition hover:text-purple-200"
                    title={txSummary.contractId}
                  >
                    <span>{shortenAddress(txSummary.contractId, 6)}</span>
                    {copiedKey === txSummary.contractId ? (
                      <Check className="h-3 w-3 text-emerald-400" />
                    ) : (
                      <Copy className="h-3 w-3 text-slate-400" />
                    )}
                  </button>
                </div>
              )}

              {txSummary.memo && txSummary.memo.type !== "none" && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-2.5">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <MessageSquareText className="h-3 w-3" />
                    Memo ({txSummary.memo.type})
                  </span>
                  <span className="truncate font-mono text-xs text-amber-200">
                    {txSummary.memo.value}
                  </span>
                </div>
              )}
            </div>

            {/* Asset Movements (if any) */}
            {txSummary.assetMovements && txSummary.assetMovements.length > 0 && (
              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Token Movements
                </div>
                <div className="flex flex-wrap gap-2">
                  {txSummary.assetMovements.map((m, idx) => (
                    <div
                      key={idx}
                      className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-3 py-1.5 text-xs"
                    >
                      <TokenAvatar code={m.assetCode} size="xs" />
                      <span className="font-heading font-bold text-emerald-300 tabular-nums">
                        {formatAmount(m.amount)} {m.assetCode}
                      </span>
                      {(m.from || m.to) && (
                        <span className="font-mono text-[11px] text-slate-300">
                          {m.from ? shortenAddress(m.from, 4) : ""}
                          {m.from && m.to ? " → " : ""}
                          {m.to ? shortenAddress(m.to, 4) : ""}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Operations Breakdown */}
            {visibleOps.length > 0 && (
              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  What Happened ({ops.length} operation{ops.length === 1 ? "" : "s"})
                </div>
                <div className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl border border-white/10 bg-[#080c18]/80">
                  {visibleOps.map((op) => (
                    <div
                      key={op.index}
                      className="flex flex-col gap-1 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-500/15 font-mono text-[10px] font-bold text-indigo-300">
                          {op.index + 1}
                        </span>
                        <div className="space-y-0.5">
                          <div className="text-xs font-semibold text-white">
                            {op.title}
                          </div>
                          <p className="text-xs leading-relaxed text-slate-300">
                            {op.sentence}
                          </p>
                        </div>
                      </div>
                      <span className="self-start rounded-md bg-white/5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 sm:self-center">
                        {op.category}
                      </span>
                    </div>
                  ))}
                </div>

                {hasMoreOps && (
                  <button
                    type="button"
                    onClick={() => setShowAllOps((prev) => !prev)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 transition hover:text-cyan-200"
                  >
                    {showAllOps ? (
                      <>
                        <ChevronUp className="h-3.5 w-3.5" />
                        <span>Show fewer operations</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-3.5 w-3.5" />
                        <span>Show all {ops.length} operations</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Quick Action Row for Transaction */}
        {result.evidence.transactionHash && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <span className="text-xs text-slate-400">
              Want raw XDR, contract events, or full signer details?
            </span>
            <Link
              href={`/transaction/${result.evidence.transactionHash}?network=${result.network}`}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-600/20 transition hover:from-indigo-500 hover:to-cyan-500"
            >
              <span>Open full transaction breakdown</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        {/* Helpful Hints when Clarification is Needed */}
        {result.needsClarification && (
          <div className="mt-4 rounded-2xl border border-amber-400/20 bg-amber-500/5 p-3.5 text-xs text-slate-300">
            <div className="font-semibold text-amber-300">What you can include:</div>
            <ul className="mt-1.5 space-y-1 text-slate-300/90">
              <li>
                • A wallet address (<code className="font-mono text-cyan-300">G...</code>) to check token balances or transfer history
              </li>
              <li>
                • A 64-character transaction hash to get a plain-English breakdown
              </li>
              <li>
                • A Soroban contract ID (<code className="font-mono text-purple-300">C...</code>) to inspect recent contract events
              </li>
              <li>
                • Or ask <code className="font-mono text-emerald-300">&quot;What&apos;s the latest ledger?&quot;</code> or <code className="font-mono text-emerald-300">&quot;Are Stellar fees high right now?&quot;</code>
              </li>
            </ul>
          </div>
        )}
      </div>

      {/* Ledger Transactions Row Table */}
      {ledger && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-slate-300">
              Transactions in Ledger #{ledger.sequence.toLocaleString("en-US")} (
              {ledger.transactions.length})
            </h3>
          </div>

          {ledger.transactions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-[#0b101d]/60 p-8 text-center text-sm text-slate-400">
              No transactions were included in this ledger.
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b101d]/95 shadow-2xl shadow-black/40 backdrop-blur-md">
              <div className="grid grid-cols-12 items-center border-b border-white/10 bg-white/[0.02] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <div className="col-span-5 sm:col-span-4">Transaction</div>
                <div className="hidden sm:block sm:col-span-3">Initiator</div>
                <div className="col-span-2 text-center">Ops</div>
                <div className="hidden md:block md:col-span-2 text-right">Fee</div>
                <div className="col-span-5 text-right sm:col-span-3 md:col-span-1">Status</div>
              </div>

              <div className="divide-y divide-white/[0.06]">
                {ledger.transactions.map((tx) => (
                  <div
                    key={tx.hash}
                    className="grid grid-cols-12 items-center px-4 py-3 transition-colors hover:bg-white/[0.03]"
                  >
                    <div className="col-span-5 flex items-center gap-2 min-w-0 sm:col-span-4">
                      <Link
                        href={`/transaction/${tx.hash}?network=${result.network}`}
                        className="truncate font-mono text-xs font-semibold text-cyan-300 transition hover:text-cyan-200 hover:underline"
                      >
                        {shortenAddress(tx.hash, 6)}
                      </Link>
                      {tx.memo && (
                        <span
                          className="hidden lg:inline-block truncate max-w-[110px] rounded bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] text-amber-200"
                          title={`${tx.memo.type}: ${tx.memo.value}`}
                        >
                          {tx.memo.value}
                        </span>
                      )}
                    </div>

                    <div className="hidden sm:block sm:col-span-3 min-w-0">
                      <Link
                        href={`/account/${tx.sourceAccount}?network=${result.network}`}
                        className="font-mono text-xs text-slate-300 transition hover:text-cyan-300 hover:underline"
                      >
                        {shortenAddress(tx.sourceAccount, 4)}
                      </Link>
                    </div>

                    <div className="col-span-2 text-center">
                      <span className="inline-flex rounded-md bg-white/5 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-200">
                        {tx.operationCount}
                      </span>
                    </div>

                    <div className="hidden md:block md:col-span-2 text-right font-mono text-xs text-slate-300 tabular-nums">
                      {tx.feeChargedXlm} XLM
                    </div>

                    <div className="col-span-5 flex justify-end sm:col-span-3 md:col-span-1">
                      {tx.successful ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          <span className="md:hidden">OK</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold text-rose-300">
                          <XCircle className="h-3 w-3" />
                          <span className="md:hidden">Fail</span>
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Token Balances Section */}
      {result.evidence.balances && result.evidence.balances.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-slate-300">
              Token Balances ({result.evidence.balances.length})
            </h3>
          </div>
          <BalanceList
            compactLimit={10}
            balances={result.evidence.balances.map((b) => ({
              asset: {
                type: b.code === "XLM" && !b.issuer ? "native" : "credit_alphanum4",
                code: b.code,
                issuer: b.issuer,
              },
              balance: b.balance,
            }))}
          />
        </div>
      )}

      {/* Supporting Transfers Section */}
      {result.evidence.transfers && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-slate-300">
              Transfers ({transfers.length})
            </h3>
          </div>
          <ActivityList
            transfers={visibleTransfers}
            network={result.network}
            emptyMessage="No matching transfers found for this query."
          />
          {hasMoreTransfers && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => setShowAllTransfers((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-cyan-400/40 hover:bg-white/[0.08] hover:text-white"
              >
                {showAllTransfers ? (
                  <>
                    <ChevronUp className="h-3.5 w-3.5 text-cyan-400" />
                    <span>Show fewer transfers</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3.5 w-3.5 text-cyan-400" />
                    <span>Show all {transfers.length} transfers</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}

      <HistoryWarning coverage={result.coverage} cached={result.cached} />
    </div>
  );
}

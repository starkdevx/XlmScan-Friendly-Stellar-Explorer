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
} from "lucide-react";
import type { NaturalLanguageQueryResult } from "@/lib/ai/schemas";
import { formatDateTime, shortenAddress } from "@/lib/stellar/utils/format";
import { ActivityList } from "./ActivityList";
import { BalanceList } from "./BalanceList";
import { HistoryWarning } from "./HistoryWarning";

interface NaturalLanguageResultProps {
  result: NaturalLanguageQueryResult;
}

const INITIAL_TRANSFER_COUNT = 5;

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

  const meta = getIntentMeta(result);
  const IntentIcon = meta.icon;
  const txSummary = result.evidence.transactionSummary;
  const transfers = result.evidence.transfers ?? [];
  const hasMoreTransfers = transfers.length > INITIAL_TRANSFER_COUNT;
  const visibleTransfers =
    hasMoreTransfers && !showAllTransfers
      ? transfers.slice(0, INITIAL_TRANSFER_COUNT)
      : transfers;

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
        </div>

        {/* Concise Hero Headline & Answer */}
        <div className="mt-4">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {result.headline}
          </h2>
          {result.subheadline && (
            <p className="mt-1 text-xs sm:text-sm font-medium text-cyan-200/75">
              {result.subheadline}
            </p>
          )}
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-200">
            {result.answer}
          </p>
        </div>

        {/* Mini Transaction Summary Grid (for transaction_details queries) */}
        {txSummary && (
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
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
                <span>Fee</span>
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
        )}

        {/* Quick Action Row for Transaction */}
        {result.evidence.transactionHash && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            {txSummary?.timestamp ? (
              <span className="text-xs text-slate-400">
                Time: <span className="text-slate-200">{formatDateTime(txSummary.timestamp)}</span>
              </span>
            ) : (
              <span />
            )}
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
            </ul>
          </div>
        )}
      </div>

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

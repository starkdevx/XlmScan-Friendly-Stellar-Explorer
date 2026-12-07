"use client";

import { useState } from "react";
import {
  Sparkles,
  ArrowRight,
  Activity,
  Zap,
  Coins,
  FileText,
  Search,
  ArrowLeft,
  X,
  Layers,
} from "lucide-react";
import type { NaturalLanguageQueryResult } from "@/lib/ai/schemas";
import { NaturalLanguageResult } from "@/components/NaturalLanguageResult";
import { SearchBar } from "@/components/SearchBar";
import { useNetwork } from "@/components/NetworkContext";

const SAMPLE_PROMPTS = [
  {
    icon: Activity,
    label: "Stellar network health & fees",
    value: "How is Stellar network health right now?",
    tag: "Network",
  },
  {
    icon: Sparkles,
    label: "What did this wallet receive this week?",
    value:
      "What did GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN receive this week?",
    tag: "Query",
  },
  {
    icon: FileText,
    label: "Explain a sample transaction",
    value:
      "Explain transaction 2f7d7912d1dda5d97d69e81f54afb2462864b1e66d728c5ea608538f2ee688a6",
    tag: "Tx",
  },
  {
    icon: Coins,
    label: "Check Circle USDC Issuer",
    value: "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN",
    tag: "Wallet",
  },
  {
    icon: Zap,
    label: "Show recent XLM transfers",
    value:
      "Show the last 5 XLM transfers for GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN",
    tag: "Transfers",
  },
  {
    icon: Layers,
    label: "Latest block breakdown",
    value: "What happened in the latest ledger?",
    tag: "Ledger",
  },
];

const CAPABILITIES = [
  {
    icon: FileText,
    title: "Plain-English Transactions",
    desc: "Turn raw operations and Soroban calls into clear summaries.",
    badge: "Tx & XDR",
    prompt: "What happened in the latest ledger?",
    topBar: "from-indigo-400 via-blue-500 to-cyan-400",
    iconBg: "from-indigo-500/20 to-cyan-500/20 text-cyan-300 ring-cyan-400/25",
  },
  {
    icon: Coins,
    title: "Wallet & Token Rows",
    desc: "Inspect XLM, classic assets, and transfers in a clean table.",
    badge: "Balances",
    prompt: "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN",
    topBar: "from-cyan-400 via-teal-400 to-emerald-400",
    iconBg: "from-cyan-500/20 to-emerald-500/20 text-emerald-300 ring-emerald-400/25",
  },
  {
    icon: Activity,
    title: "Network Health & Fees",
    desc: "Check live ledger speed, TPS, network health, and fee levels.",
    badge: "Real-time",
    prompt: "How is Stellar network health right now?",
    topBar: "from-purple-400 via-fuchsia-500 to-cyan-400",
    iconBg: "from-purple-500/20 to-fuchsia-500/20 text-purple-300 ring-purple-400/25",
  },
];

export default function HomePage() {
  const { network } = useNetwork();
  const [queryResult, setQueryResult] =
    useState<NaturalLanguageQueryResult | null>(null);
  const [contractNotice, setContractNotice] = useState<{
    message: string;
    contractId: string;
  } | null>(null);
  const [seedInput, setSeedInput] = useState("");
  const hasActiveResult = Boolean(queryResult || contractNotice);

  function handleResetToHome() {
    setQueryResult(null);
    setContractNotice(null);
    setSeedInput("");
  }

  return (
    <div
      className={`relative mx-auto max-w-5xl transition-all duration-200 ${
        hasActiveResult ? "py-2" : "py-4 sm:py-4"
      }`}
    >
      {/* Ambient background glow */}
      <div className="pointer-events-none absolute -top-20 left-1/2 -z-10 h-80 w-[620px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-indigo-500/25 via-cyan-400/20 to-purple-500/25 blur-3xl opacity-75 dark:opacity-40" />

      {/* Hero Section (collapsed when showing query results) */}
      {!hasActiveResult && (
        <div className="text-center space-y-4 max-w-5xl mx-auto px-2">
          {/* Modern Pill Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-xs backdrop-blur-md dark:border-indigo-800/60 dark:bg-zinc-900/80 dark:text-indigo-300">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400 animate-pulse" />
            <span>Ask Stellar Anything</span>
            <span className="h-1 w-1 rounded-full bg-indigo-400" />
            <span className="font-normal text-zinc-500 dark:text-zinc-400">
              Natural-Language Blockchain Explorer
            </span>
          </div>

          {/* Hero Headline (Appears in 1 line on desktop) */}
          <h1 className="text-3xl sm:text-5xl lg:text-5xl font-black tracking-tight leading-tight sm:whitespace-nowrap">
            Stellar Chain, explained{" "}
            <span className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 bg-clip-text text-transparent dark:from-indigo-400 dark:via-cyan-300 dark:to-cyan-400">
              in plain English.
            </span>
          </h1>

          {/* Hero Subtitle (Wider width to appear in 1 line on desktop) */}
          <p className="mx-auto max-w-4xl text-base sm:text-lg font-normal leading-relaxed text-zinc-600 dark:text-zinc-400 md:whitespace-nowrap">
            Understand what is happening on Stellar, simply. Paste any wallet address, transaction hash, or ask a question.
          </p>
        </div>
      )}

      {/* Main Search Component */}
      <div
        className={
          hasActiveResult
            ? "mx-auto max-w-4xl space-y-3"
            : "mt-10 mx-auto max-w-3xl"
        }
      >
        {hasActiveResult && (
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={handleResetToHome}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-slate-400 transition hover:bg-white/5 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to explorer home</span>
            </button>

            <button
              type="button"
              onClick={handleResetToHome}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:border-white/20 hover:text-white"
            >
              <X className="h-3 w-3" />
              <span>Clear</span>
            </button>
          </div>
        )}

        <SearchBar
          key={`${seedInput}-${network}`}
          initialValue={seedInput}
          network={network}
          onQueryResult={(res) => {
            setContractNotice(null);
            setQueryResult(res);
          }}
          onContractNotice={(message, contractId) => {
            setQueryResult(null);
            setContractNotice({ message, contractId });
          }}
        />
      </div>

      {/* Sample Query Chips */}
      {!queryResult && !contractNotice && (
        <div className="mt-5 space-y-3">
          <div className="flex items-center justify-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Try asking or pasting:</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {SAMPLE_PROMPTS.map((sample) => {
              const Icon = sample.icon;
              return (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => setSeedInput(sample.value)}
                  className="group inline-flex items-center gap-2 rounded-xl border border-zinc-200/90 bg-white/80 px-3.5 py-2 text-xs font-medium text-zinc-700 shadow-2xs backdrop-blur-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-white hover:text-indigo-600 hover:shadow-xs active:translate-y-0 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300 dark:hover:border-indigo-700 dark:hover:bg-zinc-800 dark:hover:text-indigo-300"
                >
                  <Icon className="h-3.5 w-3.5 text-zinc-400 transition-colors group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
                  <span>{sample.label}</span>
                  <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-500 uppercase tracking-wider dark:bg-zinc-800 dark:text-zinc-400">
                    {sample.tag}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Contract Notice Box */}
      {contractNotice && (
        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50/90 p-5 text-sm text-amber-900 backdrop-blur-sm dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
          <div className="font-semibold flex items-center gap-2">
            <span>Soroban Smart Contract Recognized</span>
            <span className="font-mono text-xs text-amber-700 dark:text-amber-300">
              ({contractNotice.contractId})
            </span>
          </div>
          <p className="mt-1 leading-relaxed">{contractNotice.message}</p>
        </div>
      )}

      {/* Natural Language Query Result View */}
      {queryResult && (
        <div className="mx-auto mt-6 max-w-4xl">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="text-xs text-slate-400">
              Showing result for{" "}
              <span className="font-medium text-slate-200">
                &ldquo;{queryResult.question}&rdquo;
              </span>
            </div>
          </div>
          <NaturalLanguageResult result={queryResult} />
        </div>
      )}

      {/* Feature Capabilities Grid */}
      {!queryResult && !contractNotice && (
        <div className="mt-14 sm:mt-16">
          <div className="mb-4 flex items-center justify-between px-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              What You Can Explore
            </span>
            <span className="text-[11px] text-slate-500">
              Click any card to try
            </span>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-3">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <button
                  key={cap.title}
                  type="button"
                  onClick={() => setSeedInput(cap.prompt)}
                  className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0d1324]/85 p-4 text-left shadow-lg shadow-black/25 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-400/40 hover:bg-[#10182e]/95 hover:shadow-cyan-500/10"
                >
                  <div
                    className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r opacity-70 transition-opacity group-hover:opacity-100 ${cap.topBar}`}
                  />

                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ring-1 ${cap.iconBg}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                      {cap.badge}
                    </span>
                  </div>

                  <h3 className="mt-3.5 flex items-center justify-between font-heading text-sm font-bold text-white">
                    <span>{cap.title}</span>
                    <ArrowRight className="h-3.5 w-3.5 -translate-x-1 text-cyan-400 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                  </h3>

                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {cap.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

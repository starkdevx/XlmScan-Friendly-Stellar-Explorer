"use client";

import { useMemo, useState } from "react";
import { Check, ChevronDown, ChevronUp, Copy, Eye, EyeOff } from "lucide-react";
import type { AccountBalance } from "@/lib/stellar/providers/types";
import { formatAmount, shortenAddress } from "@/lib/stellar/utils/format";

interface BalanceListProps {
  balances: AccountBalance[];
  compactLimit?: number;
}

function getTokenAvatarStyle(code: string, type: AccountBalance["asset"]["type"]): string {
  const upper = code.toUpperCase();
  if (type === "native" || upper === "XLM") {
    return "from-cyan-400 via-sky-500 to-indigo-600 text-white shadow-cyan-500/25";
  }
  if (upper === "USDC" || upper === "EURC" || upper === "USDT" || upper === "PYUSD") {
    return "from-emerald-400 to-teal-600 text-white shadow-emerald-500/20";
  }
  if (type === "soroban") {
    return "from-fuchsia-500 to-purple-600 text-white shadow-purple-500/20";
  }
  return "from-indigo-500 to-violet-600 text-white shadow-indigo-500/20";
}

export function BalanceList({ balances, compactLimit }: BalanceListProps) {
  const [showAll, setShowAll] = useState(false);
  const [hideZero, setHideZero] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const sortedBalances = useMemo(() => {
    return [...balances].sort((a, b) => {
      if (a.asset.type === "native" && b.asset.type !== "native") return -1;
      if (b.asset.type === "native" && a.asset.type !== "native") return 1;
      const diff = Number(b.balance) - Number(a.balance);
      if (diff !== 0) return diff;
      return a.asset.code.localeCompare(b.asset.code);
    });
  }, [balances]);

  const zeroCount = useMemo(
    () => sortedBalances.filter((b) => Number(b.balance) === 0).length,
    [sortedBalances]
  );

  const filtered = useMemo(() => {
    if (!hideZero) return sortedBalances;
    return sortedBalances.filter((b) => Number(b.balance) > 0);
  }, [sortedBalances, hideZero]);

  if (balances.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-white/15 bg-[#0b101d]/60 p-8 text-center text-sm text-slate-400">
        No active asset balances found on this account.
      </div>
    );
  }

  const hasLimit = typeof compactLimit === "number" && filtered.length > compactLimit;
  const visible = hasLimit && !showAll ? filtered.slice(0, compactLimit) : filtered;

  function handleCopy(id: string) {
    navigator.clipboard?.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  return (
    <div className="space-y-3">
      {zeroCount > 0 && zeroCount < sortedBalances.length && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setHideZero((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:border-cyan-400/30 hover:text-white"
          >
            {hideZero ? (
              <>
                <Eye className="h-3 w-3 text-cyan-400" />
                <span>Show {zeroCount} zero-balance trustline{zeroCount === 1 ? "" : "s"}</span>
              </>
            ) : (
              <>
                <EyeOff className="h-3 w-3 text-slate-400" />
                <span>Hide {zeroCount} zero balance{zeroCount === 1 ? "" : "s"}</span>
              </>
            )}
          </button>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item, idx) => {
          const isNative = item.asset.type === "native";
          const isSoroban = item.asset.type === "soroban";
          const isZero = Number(item.balance) === 0;
          const identifier = item.asset.issuer ?? item.asset.contractId;
          const avatarStyle = getTokenAvatarStyle(item.asset.code, item.asset.type);

          return (
            <div
              key={`${item.asset.code}-${identifier ?? idx}`}
              className={`group relative overflow-hidden rounded-2xl border bg-[#0d1324]/90 p-4 shadow-lg shadow-black/25 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-400/40 hover:shadow-cyan-500/10 ${
                isZero ? "border-white/5 opacity-70" : "border-white/10"
              }`}
            >
              <div
                className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r opacity-70 transition-opacity group-hover:opacity-100 ${
                  isNative
                    ? "from-indigo-500 via-cyan-400 to-teal-400"
                    : isSoroban
                    ? "from-cyan-400 to-purple-500"
                    : "from-violet-500 to-indigo-500"
                }`}
              />

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-[11px] font-bold tracking-tight shadow-md ${avatarStyle}`}
                  >
                    {item.asset.code.slice(0, 4)}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate font-heading text-sm font-bold tracking-tight text-white">
                      {item.asset.code}
                    </div>
                    <span
                      className={`inline-block text-[10px] font-semibold uppercase tracking-wider ${
                        isNative
                          ? "text-cyan-300"
                          : isSoroban
                          ? "text-purple-300"
                          : "text-indigo-300"
                      }`}
                    >
                      {isNative ? "Native XLM" : isSoroban ? "Soroban" : "Classic"}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-heading text-lg font-bold tracking-tight text-slate-50 tabular-nums">
                    {formatAmount(item.balance)}
                  </div>
                </div>
              </div>

              {identifier && (
                <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-2.5">
                  <span className="font-mono text-[11px] text-slate-400">
                    {item.asset.issuer ? "Issuer " : "Contract "}
                    <span className="text-slate-300">{shortenAddress(identifier, 5)}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(identifier)}
                    title={`Copy ${identifier}`}
                    className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] text-slate-400 transition hover:bg-white/5 hover:text-cyan-300"
                  >
                    {copiedId === identifier ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
                        <span className="text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {hasLimit && (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-cyan-400/40 hover:bg-white/[0.08] hover:text-white"
          >
            {showAll ? (
              <>
                <ChevronUp className="h-3.5 w-3.5 text-cyan-400" />
                <span>Show fewer tokens</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5 text-cyan-400" />
                <span>Show all {filtered.length} tokens</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

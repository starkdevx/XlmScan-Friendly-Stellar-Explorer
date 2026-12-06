"use client";

import { useMemo, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Copy,
  Eye,
  EyeOff,
  Search,
  X,
} from "lucide-react";
import type { AccountBalance } from "@/lib/stellar/providers/types";
import { formatAmount, shortenAddress } from "@/lib/stellar/utils/format";

interface BalanceListProps {
  balances: AccountBalance[];
  compactLimit?: number;
}

function getTokenAvatarStyle(code: string, type: AccountBalance["asset"]["type"]): string {
  const upper = code.toUpperCase();
  if (type === "native" || upper === "XLM") {
    return "from-cyan-400 via-sky-500 to-indigo-600 text-white";
  }
  if (upper === "USDC" || upper === "EURC" || upper === "USDT" || upper === "PYUSD") {
    return "from-emerald-400 to-teal-600 text-white";
  }
  if (type === "soroban") {
    return "from-fuchsia-500 to-purple-600 text-white";
  }
  return "from-indigo-500 to-violet-600 text-white";
}

const PAGE_SIZE_OPTIONS = [10, 20, 30] as const;

export function BalanceList({ balances, compactLimit }: BalanceListProps) {
  const [rowsPerPage, setRowsPerPage] = useState<number>(compactLimit ?? 10);
  const [page, setPage] = useState(1);
  const [hideZero, setHideZero] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showSearch, setShowSearch] = useState(false);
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
    const q = searchTerm.trim().toLowerCase();
    return sortedBalances.filter((b) => {
      if (hideZero && Number(b.balance) === 0) return false;
      if (q) {
        const codeMatch = b.asset.code.toLowerCase().includes(q);
        const issuerMatch = b.asset.issuer?.toLowerCase().includes(q);
        const contractMatch = b.asset.contractId?.toLowerCase().includes(q);
        if (!codeMatch && !issuerMatch && !contractMatch) return false;
      }
      return true;
    });
  }, [sortedBalances, hideZero, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * rowsPerPage;
  const visible = filtered.slice(startIdx, startIdx + rowsPerPage);

  if (balances.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-white/15 bg-[#0b101d]/60 p-8 text-center text-sm text-slate-400">
        No active asset balances found on this account.
      </div>
    );
  }

  function handleCopy(id: string) {
    navigator.clipboard?.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  function handleRowsPerPageChange(size: number) {
    setRowsPerPage(size);
    setPage(1);
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b101d]/95 shadow-2xl shadow-black/40 backdrop-blur-md">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-white">
            {filtered.length} token{filtered.length === 1 ? "" : "s"}
          </span>

          {zeroCount > 0 && zeroCount < sortedBalances.length && (
            <button
              type="button"
              onClick={() => {
                setHideZero((prev) => !prev);
                setPage(1);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                hideZero
                  ? "border-cyan-400/40 bg-cyan-500/10 text-cyan-200"
                  : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/20 hover:text-white"
              }`}
            >
              {hideZero ? (
                <Eye className="h-3 w-3 text-cyan-300" />
              ) : (
                <EyeOff className="h-3 w-3 text-slate-400" />
              )}
              <span>
                {hideZero ? `Showing non-zero (${zeroCount} hidden)` : "Hide 0 balances"}
              </span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {showSearch ? (
            <div className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#060913] px-2.5 py-1">
              <Search className="h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                placeholder="Filter token..."
                autoFocus
                className="w-28 bg-transparent text-xs text-white placeholder:text-slate-500 focus:outline-none sm:w-36"
              />
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setShowSearch(false);
                  setPage(1);
                }}
                className="text-slate-400 hover:text-white"
                aria-label="Close token filter"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ) : (
            balances.length > 3 && (
              <button
                type="button"
                onClick={() => setShowSearch(true)}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-400 transition hover:border-white/20 hover:text-white"
                title="Filter tokens"
              >
                <Search className="h-3.5 w-3.5" />
              </button>
            )
          )}
        </div>
      </div>

      {/* Table Header */}
      <div className="grid grid-cols-12 items-center border-b border-white/10 bg-white/[0.02] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        <div className="col-span-6 sm:col-span-5">Token</div>
        <div className="hidden sm:block sm:col-span-2">Type</div>
        <div className="hidden md:block md:col-span-2">Issuer / ID</div>
        <div className="col-span-6 text-right sm:col-span-5 md:col-span-3">Balance</div>
      </div>

      {/* Rows */}
      {visible.length === 0 ? (
        <div className="px-4 py-8 text-center text-xs text-slate-400">
          No tokens match your filter.
        </div>
      ) : (
        <div className="divide-y divide-white/[0.06]">
          {visible.map((item, idx) => {
            const isNative = item.asset.type === "native";
            const isSoroban = item.asset.type === "soroban";
            const isZero = Number(item.balance) === 0;
            const identifier = item.asset.issuer ?? item.asset.contractId;
            const avatarStyle = getTokenAvatarStyle(item.asset.code, item.asset.type);

            return (
              <div
                key={`${item.asset.code}-${identifier ?? idx}`}
                className={`grid grid-cols-12 items-center px-4 py-3 transition-colors hover:bg-white/[0.03] ${
                  isZero ? "opacity-60" : ""
                }`}
              >
                {/* Token Column */}
                <div className="col-span-6 flex items-center gap-3 min-w-0 sm:col-span-5">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-[10px] font-bold tracking-tight shadow-sm ${avatarStyle}`}
                  >
                    {item.asset.code.slice(0, 4)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate font-heading text-sm font-semibold text-white">
                        {item.asset.code}
                      </span>
                      {identifier && (
                        <button
                          type="button"
                          onClick={() => handleCopy(identifier)}
                          title={`Copy ${identifier}`}
                          className="inline-flex items-center text-slate-500 transition hover:text-cyan-300"
                        >
                          {copiedId === identifier ? (
                            <Check className="h-3 w-3 text-emerald-400" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </button>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 sm:hidden">
                      {isNative ? "Native XLM" : isSoroban ? "Soroban" : "Classic"}
                    </div>
                  </div>
                </div>

                {/* Type Column */}
                <div className="hidden sm:block sm:col-span-2">
                  <span
                    className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                      isNative
                        ? "bg-cyan-500/10 text-cyan-300"
                        : isSoroban
                        ? "bg-purple-500/10 text-purple-300"
                        : "bg-indigo-500/10 text-indigo-300"
                    }`}
                  >
                    {isNative ? "Native" : isSoroban ? "Soroban" : "Classic"}
                  </span>
                </div>

                {/* Issuer / Contract Column */}
                <div className="hidden md:block md:col-span-2">
                  {identifier ? (
                    <span className="font-mono text-xs text-slate-400">
                      {shortenAddress(identifier, 4)}
                    </span>
                  ) : (
                    <span className="text-xs text-slate-500">Stellar Ledger</span>
                  )}
                </div>

                {/* Balance Column */}
                <div className="col-span-6 text-right font-heading text-sm font-semibold tabular-nums text-white sm:col-span-5 md:col-span-3">
                  {formatAmount(item.balance)}{" "}
                  <span className="text-xs font-medium text-slate-400">
                    {item.asset.code}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Pagination Footer */}
      {filtered.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-white/[0.02] px-4 py-2.5 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span>Rows per page</span>
            <div className="inline-flex overflow-hidden rounded-lg border border-white/10 bg-[#070a14]">
              {PAGE_SIZE_OPTIONS.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => handleRowsPerPageChange(size)}
                  className={`px-2.5 py-1 text-[11px] font-semibold transition ${
                    rowsPerPage === size
                      ? "bg-white/10 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage(1)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-[#070a14] text-slate-300 transition hover:border-white/20 hover:text-white disabled:opacity-35 disabled:pointer-events-none"
              aria-label="First page"
            >
              <ChevronsLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-[#070a14] text-slate-300 transition hover:border-white/20 hover:text-white disabled:opacity-35 disabled:pointer-events-none"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="px-2 text-[11px] font-medium text-slate-300">
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-[#070a14] text-slate-300 transition hover:border-white/20 hover:text-white disabled:opacity-35 disabled:pointer-events-none"
              aria-label="Next page"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage(totalPages)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-[#070a14] text-slate-300 transition hover:border-white/20 hover:text-white disabled:opacity-35 disabled:pointer-events-none"
              aria-label="Last page"
            >
              <ChevronsRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

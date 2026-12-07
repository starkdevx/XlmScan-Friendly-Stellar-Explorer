import {
  getCachedQueryResult,
  saveCachedQueryResult,
} from "../cache/cache";
import {
  fetchAccountBalances,
  fetchAccountTransfers,
  fetchContractEvents,
  fetchLedgerBreakdown,
  fetchNetworkPulse,
  fetchTransaction,
} from "../stellar/data-source";
import { humanizeTransaction } from "../stellar/humanizer";
import {
  formatAmount,
  formatDateShort,
  shortenAddress,
  sumDecimalStrings,
} from "../stellar/utils/format";
import type { StellarNetwork } from "../stellar/validation";
import type { NaturalLanguageQueryResult, ParsedIntent } from "./schemas";

export function buildQueryCacheKey(
  network: StellarNetwork,
  intent: ParsedIntent
): string {
  const parts = [
    "v2",
    network,
    intent.intent,
    intent.address ?? "",
    intent.txHash ?? "",
    intent.contractId ?? "",
    String(intent.ledgerSequence ?? ""),
    intent.direction,
    intent.asset?.code?.toUpperCase() ?? "ALL",
    intent.time_range?.from ?? "",
    intent.time_range?.to ?? "",
    intent.aggregation,
    String(intent.limit ?? 20),
  ];
  return parts.join("|");
}

export async function executeNaturalLanguageQuery(
  question: string,
  network: StellarNetwork,
  intent: ParsedIntent
): Promise<NaturalLanguageQueryResult> {
  if (intent.intent === "ambiguous") {
    return {
      question,
      network,
      parsedIntent: intent,
      headline: "More context needed",
      subheadline: "Could not identify a wallet or transaction",
      answer:
        intent.clarification_needed ??
        "Please include a Stellar wallet address (G...) or transaction hash so I can look up the on-chain data.",
      needsClarification: true,
      clarificationMessage: intent.clarification_needed,
      evidence: {},
      coverage: {
        provider: "cache",
        method: "intent_parser",
      },
      cached: false,
    };
  }

  if (intent.intent === "network_pulse") {
    const pulse = await fetchNetworkPulse(network);
    const totalTxs = pulse.successfulTxCount + pulse.failedTxCount;
    return {
      question,
      network,
      parsedIntent: intent,
      headline: `Stellar ${network === "mainnet" ? "Mainnet" : "Testnet"} is ${pulse.networkHealth}`,
      subheadline: `Ledger #${pulse.sequence.toLocaleString("en-US")} · ~${pulse.avgCloseTimeSec}s finality · ${pulse.feeStatus} fees`,
      answer: `Stellar ${network} is ${pulse.networkHealth.toLowerCase()}, finalizing ledgers in ~${pulse.avgCloseTimeSec}s at ${pulse.txPerSecond} tx/s (${pulse.opsPerSecond} ops/s). Latest ledger #${pulse.sequence.toLocaleString("en-US")} included ${totalTxs} transaction(s), and fees are ${pulse.feeStatus.toLowerCase()} (median ${pulse.medianFeeXlm} XLM).`,
      evidence: { networkPulse: pulse },
      coverage: pulse.coverage,
      cached: false,
    };
  }

  if (intent.intent === "ledger_details") {
    if (intent.ledgerSequence != null) {
      const cacheKey = buildQueryCacheKey(network, intent);
      const cached =
        await getCachedQueryResult<NaturalLanguageQueryResult>(cacheKey);
      if (cached) {
        return { ...cached, question, cached: true };
      }
    }

    try {
      const ledger = await fetchLedgerBreakdown(
        network,
        intent.ledgerSequence,
        Math.min(intent.limit ?? 10, 20)
      );
      const totalTxs = ledger.successfulTxCount + ledger.failedTxCount;
      const result: NaturalLanguageQueryResult = {
        question,
        network,
        parsedIntent: intent,
        headline: `Ledger #${ledger.sequence.toLocaleString("en-US")}`,
        subheadline: `${totalTxs} transaction${totalTxs === 1 ? "" : "s"} · ${ledger.operationCount} operations · Protocol v${ledger.protocolVersion}`,
        answer: `Ledger #${ledger.sequence.toLocaleString("en-US")} closed on ${formatDateShort(ledger.closedAt)} with ${ledger.successfulTxCount} successful transaction(s)${ledger.failedTxCount > 0 ? ` (${ledger.failedTxCount} failed)` : ""} and ${ledger.operationCount} total operation(s). Showing ${ledger.transactions.length} transaction(s) below.`,
        evidence: { ledgerBreakdown: ledger },
        coverage: ledger.coverage,
        cached: false,
      };
      if (intent.ledgerSequence != null) {
        await saveCachedQueryResult(
          buildQueryCacheKey(network, intent),
          network,
          intent.intent,
          result
        );
      }
      return result;
    } catch {
      return {
        question,
        network,
        parsedIntent: intent,
        headline:
          intent.ledgerSequence != null
            ? `Ledger #${intent.ledgerSequence.toLocaleString("en-US")} not found`
            : "Ledger unavailable",
        subheadline: `Stellar ${network}`,
        answer:
          intent.ledgerSequence != null
            ? `Could not find ledger #${intent.ledgerSequence.toLocaleString("en-US")} on Stellar ${network}. Check the ledger sequence or try switching networks.`
            : "Could not fetch the latest ledger transactions right now.",
        evidence: {},
        coverage: { provider: "horizon_public", method: "horizon/ledgers" },
        cached: false,
      };
    }
  }

  const cacheKey = buildQueryCacheKey(network, intent);
  const cached = await getCachedQueryResult<NaturalLanguageQueryResult>(cacheKey);
  if (cached) {
    return { ...cached, question, cached: true };
  }

  if (intent.intent === "transaction_details" && intent.txHash) {
    const { transaction, providerHealth } = await fetchTransaction(
      network,
      intent.txHash
    );
    if (!transaction) {
      return {
        question,
        network,
        parsedIntent: intent,
        headline: "Transaction not found in available history",
        subheadline: `Hash ${shortenAddress(intent.txHash, 6)}`,
        answer:
          "This transaction was not found within the current provider's ledger retention window. It may be older than the supported history range or on a different Stellar network.",
        evidence: { transactionHash: intent.txHash },
        coverage: {
          provider: providerHealth?.provider ?? "horizon_public",
          method: "getTransaction",
          oldestLedger: providerHealth?.oldestLedger,
          latestLedger: providerHealth?.latestLedger,
          ledgerRetentionWindow: providerHealth?.ledgerRetentionWindow,
        },
        cached: false,
      };
    }

    const humanized = humanizeTransaction(transaction);
    const sorobanOp = transaction.operations.find(
      (op) => op.contractId || op.functionName
    );
    const result: NaturalLanguageQueryResult = {
      question,
      network,
      parsedIntent: intent,
      headline: humanized.statusLabel,
      subheadline: humanized.ledgerDescription,
      answer: humanized.summary,
      evidence: {
        transactionHash: transaction.hash,
        transactionSummary: {
          hash: transaction.hash,
          successful: transaction.status === "SUCCESS",
          ledger: transaction.ledger,
          timestamp: transaction.closedAt,
          feeXlm: transaction.feeChargedXlm,
          operationCount: transaction.operations.length,
          sourceAccount: transaction.sourceAccount,
          memo: transaction.memo,
          contractId: sorobanOp?.contractId,
          functionName: sorobanOp?.functionName,
          operations: humanized.operations,
          assetMovements: humanized.assetMovements.map((m) => ({
            direction: m.direction,
            assetCode: m.assetCode,
            amount: m.amount,
            from: m.from,
            to: m.to,
          })),
        },
      },
      coverage: transaction.coverage,
      cached: false,
    };
    await saveCachedQueryResult(cacheKey, network, intent.intent, result);
    return result;
  }

  if (intent.intent === "account_balances" && intent.address) {
    const balResult = await fetchAccountBalances(network, intent.address);
    const filtered = intent.asset?.code
      ? balResult.balances.filter(
          (b) => b.asset.code.toUpperCase() === intent.asset!.code.toUpperCase()
        )
      : balResult.balances;

    const sorted = [...filtered].sort((a, b) => {
      if (a.asset.type === "native" && b.asset.type !== "native") return -1;
      if (b.asset.type === "native" && a.asset.type !== "native") return 1;
      return Number(b.balance) - Number(a.balance);
    });

    const nonZero = sorted.filter((b) => Number(b.balance) > 0);
    const displayList = nonZero.length > 0 ? nonZero : sorted;

    const summaryParts = displayList.map(
      (b) => `${formatAmount(b.balance)} ${b.asset.code}`
    );

    const headline =
      sorted.length === 0
        ? "0 balances"
        : sorted.length === 1
        ? summaryParts[0]
        : `${sorted.length} Assets Held`;

    const answer =
      sorted.length === 0
        ? intent.asset?.code
          ? `Wallet ${shortenAddress(intent.address)} does not hold any ${intent.asset.code}.`
          : `Wallet ${shortenAddress(intent.address)} has no active asset balances.`
        : sorted.length <= 3
        ? `Wallet ${shortenAddress(intent.address)} holds ${summaryParts.join(", ")}.`
        : `Wallet ${shortenAddress(intent.address)} holds ${sorted.length} assets, led by ${summaryParts.slice(0, 2).join(" and ")}.`;

    const result: NaturalLanguageQueryResult = {
      question,
      network,
      parsedIntent: intent,
      headline,
      subheadline: balResult.asOfLedger
        ? `As of ledger ${balResult.asOfLedger.toLocaleString("en-US")}`
        : "Current account snapshot",
      answer,
      evidence: {
        balances: sorted.map((b) => ({
          code: b.asset.code,
          balance: b.balance,
          issuer: b.asset.issuer,
        })),
      },
      coverage: balResult.coverage,
      cached: false,
    };
    await saveCachedQueryResult(cacheKey, network, intent.intent, result);
    return result;
  }

  if (intent.intent === "contract_events" && intent.contractId) {
    const evRes = await fetchContractEvents(network, intent.contractId, {
      limit: intent.limit ?? 20,
    });
    const result: NaturalLanguageQueryResult = {
      question,
      network,
      parsedIntent: intent,
      headline: `${evRes.events.length} contract event(s)`,
      subheadline: `Contract ${shortenAddress(intent.contractId)}`,
      answer:
        evRes.events.length > 0
          ? `Found ${evRes.events.length} recent event(s) for contract ${shortenAddress(intent.contractId)} within the RPC retention window.`
          : `No recent events were found for contract ${shortenAddress(intent.contractId)} in the RPC retention window.`,
      evidence: {},
      coverage: evRes.coverage,
      cached: false,
    };
    await saveCachedQueryResult(cacheKey, network, intent.intent, result);
    return result;
  }

  // Default: account_transfers
  if (!intent.address) {
    return {
      question,
      network,
      parsedIntent: intent,
      headline: "Wallet address required",
      subheadline: "Missing account context",
      answer: "Please provide a Stellar wallet address (G...) to search transfers.",
      needsClarification: true,
      evidence: {},
      coverage: { provider: "cache", method: "validation" },
      cached: false,
    };
  }

  const transferRes = await fetchAccountTransfers(network, intent.address, {
    limit: intent.limit ?? 20,
    maxPages: intent.time_range?.from ? 3 : 1,
    from: intent.time_range?.from,
    to: intent.time_range?.to,
  });

  let matched = transferRes.transfers;
  if (intent.direction === "incoming") {
    matched = matched.filter((t) => t.direction === "incoming");
  } else if (intent.direction === "outgoing") {
    matched = matched.filter((t) => t.direction === "outgoing");
  }

  if (intent.asset?.code) {
    const targetCode = intent.asset.code.toUpperCase();
    matched = matched.filter((t) => t.asset.code.toUpperCase() === targetCode);
  }

  if (intent.limit) {
    matched = matched.slice(0, intent.limit);
  }

  const timeLabel = intent.time_range?.label ?? "in recent history";
  const assetLabel = intent.asset?.code ? intent.asset.code.toUpperCase() : "all assets";

  let headline = `${matched.length} transfer${matched.length === 1 ? "" : "s"}`;
  let answer = "";

  if (intent.aggregation === "failed_count") {
    const failed = matched.filter((t) => !t.successful);
    headline = `${failed.length} failed`;
    answer = `Found ${failed.length} failed transfer(s) out of ${matched.length} checked ${timeLabel}.`;
    matched = failed;
  } else if (intent.aggregation === "sum" && intent.asset?.code) {
    const total = sumDecimalStrings(
      matched.filter((t) => t.successful).map((t) => t.amount)
    );
    headline = `${formatAmount(total)} ${intent.asset.code.toUpperCase()}`;
    const verb =
      intent.direction === "incoming"
        ? "received"
        : intent.direction === "outgoing"
        ? "sent"
        : "transferred";
    answer = `Wallet ${shortenAddress(intent.address)} ${verb} ${formatAmount(total)} ${intent.asset.code.toUpperCase()} across ${matched.length} transfer(s) ${timeLabel}.`;
  } else if (intent.aggregation === "senders") {
    const senders = Array.from(
      new Set(
        matched
          .filter((t) => t.direction === "incoming")
          .map((t) => shortenAddress(t.from))
      )
    );
    headline = `${senders.length} sender${senders.length === 1 ? "" : "s"}`;
    answer =
      senders.length > 0
        ? `Wallet ${shortenAddress(intent.address)} received ${assetLabel} from ${senders.join(", ")} ${timeLabel}.`
        : `No incoming ${assetLabel} transfers were found ${timeLabel}.`;
  } else {
    const dirLabel =
      intent.direction === "incoming"
        ? "incoming"
        : intent.direction === "outgoing"
        ? "outgoing"
        : "";
    answer =
      matched.length > 0
        ? `Found ${matched.length} ${dirLabel ? `${dirLabel} ` : ""}transfer(s) (${assetLabel}) for ${shortenAddress(intent.address)} ${timeLabel}. Most recent: ${formatAmount(matched[0].amount)} ${matched[0].asset.code} on ${formatDateShort(matched[0].timestamp)}.`
        : `No ${dirLabel ? `${dirLabel} ` : ""}transfers (${assetLabel}) were found for ${shortenAddress(intent.address)} ${timeLabel}.`;
  }

  const result: NaturalLanguageQueryResult = {
    question,
    network,
    parsedIntent: intent,
    headline,
    subheadline: `${timeLabel} · ${matched.length} matching transfer${matched.length === 1 ? "" : "s"}`,
    answer,
    evidence: { transfers: matched },
    coverage: transferRes.coverage,
    cached: false,
  };

  await saveCachedQueryResult(cacheKey, network, intent.intent, result);
  return result;
}

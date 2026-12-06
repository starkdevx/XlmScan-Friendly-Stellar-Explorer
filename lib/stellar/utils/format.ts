const STROOPS_PER_XLM = 10_000_000n;

export function stroopsToXlm(stroops: string | number | bigint): string {
  try {
    const value = BigInt(stroops);
    const negative = value < 0n;
    const abs = negative ? -value : value;
    const whole = abs / STROOPS_PER_XLM;
    const frac = abs % STROOPS_PER_XLM;
    if (frac === 0n) {
      return `${negative ? "-" : ""}${whole.toString()}`;
    }
    const fracStr = frac.toString().padStart(7, "0").replace(/0+$/, "");
    return `${negative ? "-" : ""}${whole.toString()}.${fracStr}`;
  } catch {
    return "0";
  }
}

export function shortenAddress(address?: string, chars = 4): string {
  if (!address) return "unknown";
  if (address.length <= chars * 2 + 3) return address;
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}

export function formatAmount(amount: string | number): string {
  const str = typeof amount === "number" ? amount.toString() : amount.trim();
  const num = Number(str);
  if (!Number.isFinite(num)) return str;

  if (Number.isInteger(num) && !str.includes(".")) {
    return num.toLocaleString("en-US");
  }

  const rounded = Math.round((num + Number.EPSILON) * 100) / 100;
  return rounded.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function parseTimestamp(value?: string): Date | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (/^\d{10}$/.test(trimmed)) {
    return new Date(Number(trimmed) * 1000);
  }
  if (/^\d{13}$/.test(trimmed)) {
    return new Date(Number(trimmed));
  }
  const d = new Date(trimmed);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatDateShort(iso?: string): string {
  if (!iso) return "unknown time";
  const d = parseTimestamp(iso);
  if (!d) return iso;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateTime(iso?: string): string {
  if (!iso) return "unknown time";
  const d = parseTimestamp(iso);
  if (!d) return iso;
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
}

export function sumDecimalStrings(amounts: string[]): string {
  let totalScaled = 0n;
  for (const raw of amounts) {
    const cleaned = raw.trim();
    if (!cleaned) continue;
    const negative = cleaned.startsWith("-");
    const unsigned = negative ? cleaned.slice(1) : cleaned;
    const [wholeStr = "0", fracStr = ""] = unsigned.split(".");
    const paddedFrac = fracStr.slice(0, 7).padEnd(7, "0");
    const scaled =
      BigInt(wholeStr || "0") * STROOPS_PER_XLM + BigInt(paddedFrac || "0");
    totalScaled += negative ? -scaled : scaled;
  }
  return stroopsToXlm(totalScaled);
}

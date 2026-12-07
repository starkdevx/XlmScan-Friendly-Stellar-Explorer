"use client";

import type { AssetIdentifier } from "@/lib/stellar/providers/types";
import { getTokenIconUri } from "@/lib/stellar/token-icons";

interface TokenAvatarProps {
  code: string;
  type?: AssetIdentifier["type"];
  size?: "xs" | "sm" | "md";
}

function getFallbackStyle(
  code: string,
  type?: AssetIdentifier["type"]
): string {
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

const SIZE_CLASSES = {
  xs: "h-5 w-5 text-[8px]",
  sm: "h-6 w-6 text-[9px]",
  md: "h-8 w-8 text-[10px]",
} as const;

export function TokenAvatar({ code, type, size = "md" }: TokenAvatarProps) {
  const iconUri = getTokenIconUri(code);
  const sizeClass = SIZE_CLASSES[size];

  if (iconUri) {
    return (
      <img
        src={iconUri}
        alt={`${code} token`}
        className={`${sizeClass} shrink-0 rounded-full object-cover ring-1 ring-white/15 shadow-sm`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-bold tracking-tight shadow-sm ${getFallbackStyle(
        code,
        type
      )}`}
    >
      {code.slice(0, 4)}
    </div>
  );
}

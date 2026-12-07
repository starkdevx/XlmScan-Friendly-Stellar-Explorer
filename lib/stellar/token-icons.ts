/**
 * Curated constant map of Stellar ecosystem token icons as inline SVG data URIs.
 * Zero network requests, zero DB lookups, zero added latency.
 */
function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const XLM_ICON = svgToDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
    <defs>
      <linearGradient id="xlmG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0ea5e9"/>
        <stop offset="100%" stop-color="#4f46e5"/>
      </linearGradient>
    </defs>
    <circle cx="20" cy="20" r="20" fill="url(#xlmG)"/>
    <path d="M29.5 11.5L10.5 21.2l-.1.6 15.2-7.8M29.5 16.5L10.5 26.2l-.1.6 19.1-9.7" stroke="#fff" stroke-width="2.2" stroke-linecap="round" fill="none"/>
    <circle cx="20" cy="20" r="7.2" stroke="#fff" stroke-width="2" fill="none" opacity="0.9"/>
  </svg>`
);

const USDC_ICON = svgToDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="20" fill="#2775CA"/>
    <circle cx="20" cy="20" r="13.5" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="19 5" stroke-linecap="round"/>
    <text x="20" y="25.5" text-anchor="middle" font-family="system-ui,sans-serif" font-size="16" font-weight="700" fill="#fff">$</text>
  </svg>`
);

const EURC_ICON = svgToDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="20" fill="#1D4ED8"/>
    <circle cx="20" cy="20" r="13.5" fill="none" stroke="#93C5FD" stroke-width="2" stroke-dasharray="19 5" stroke-linecap="round"/>
    <text x="20" y="25.5" text-anchor="middle" font-family="system-ui,sans-serif" font-size="16" font-weight="700" fill="#fff">€</text>
  </svg>`
);

const USDT_ICON = svgToDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="20" fill="#26A17B"/>
    <path d="M12 12h16v3.5h-6v3.2c3.8.2 6.6.9 6.6 1.8s-2.8 1.6-6.6 1.8V29h-4v-6.7c-3.8-.2-6.6-.9-6.6-1.8s2.8-1.6 6.6-1.8v-3.2h-6V12z" fill="#fff"/>
  </svg>`
);

const PYUSD_ICON = svgToDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="20" fill="#0070BA"/>
    <text x="20" y="25.5" text-anchor="middle" font-family="system-ui,sans-serif" font-size="16" font-weight="800" fill="#fff">P</text>
  </svg>`
);

const BTC_ICON = svgToDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="20" fill="#F7931A"/>
    <text x="20" y="26" text-anchor="middle" font-family="system-ui,sans-serif" font-size="18" font-weight="800" fill="#fff">₿</text>
  </svg>`
);

const ETH_ICON = svgToDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="20" fill="#627EEA"/>
    <polygon points="20,8 28,20.5 20,25 12,20.5" fill="#fff" opacity="0.95"/>
    <polygon points="20,26.8 28,22 20,32.5 12,22" fill="#fff" opacity="0.75"/>
  </svg>`
);

const AQUA_ICON = svgToDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
    <defs>
      <linearGradient id="aquaG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#22d3ee"/>
        <stop offset="100%" stop-color="#8b5cf6"/>
      </linearGradient>
    </defs>
    <circle cx="20" cy="20" r="20" fill="url(#aquaG)"/>
    <path d="M20 9c4.8 6.4 8 10.6 8 14.5a8 8 0 1 1-16 0C12 19.6 15.2 15.4 20 9z" fill="#fff" opacity="0.92"/>
  </svg>`
);

const YXLM_ICON = svgToDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
    <defs>
      <linearGradient id="yxlmG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#10b981"/>
        <stop offset="100%" stop-color="#0284c7"/>
      </linearGradient>
    </defs>
    <circle cx="20" cy="20" r="20" fill="url(#yxlmG)"/>
    <text x="20" y="25" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" font-weight="800" fill="#fff">yX</text>
  </svg>`
);

const BLND_ICON = svgToDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
    <defs>
      <linearGradient id="blndG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#34d399"/>
        <stop offset="100%" stop-color="#059669"/>
      </linearGradient>
    </defs>
    <circle cx="20" cy="20" r="20" fill="url(#blndG)"/>
    <circle cx="16.5" cy="20" r="6.5" fill="#fff" opacity="0.85"/>
    <circle cx="23.5" cy="20" r="6.5" fill="#064e3b" opacity="0.55"/>
  </svg>`
);

const CETES_ICON = svgToDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
    <defs>
      <linearGradient id="cetesG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#16a34a"/>
        <stop offset="100%" stop-color="#15803d"/>
      </linearGradient>
    </defs>
    <circle cx="20" cy="20" r="20" fill="url(#cetesG)"/>
    <circle cx="20" cy="20" r="13" fill="none" stroke="#bbf7d0" stroke-width="1.8"/>
    <text x="20" y="24.5" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="800" fill="#fff">MX</text>
  </svg>`
);

const USDGLO_ICON = svgToDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
    <defs>
      <linearGradient id="gloG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#2dd4bf"/>
        <stop offset="100%" stop-color="#0d9488"/>
      </linearGradient>
    </defs>
    <circle cx="20" cy="20" r="20" fill="url(#gloG)"/>
    <circle cx="20" cy="20" r="10.5" fill="none" stroke="#fff" stroke-width="2.2"/>
    <text x="20" y="24.5" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="800" fill="#fff">G$</text>
  </svg>`
);

const USDY_ICON = svgToDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="20" fill="#0f172a"/>
    <circle cx="20" cy="20" r="13" fill="none" stroke="#38bdf8" stroke-width="2"/>
    <text x="20" y="24.5" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="800" fill="#fff">OY</text>
  </svg>`
);

const SHX_ICON = svgToDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="20" fill="#4f46e5"/>
    <path d="M13 24l7-10 7 10H13z" fill="#fff" opacity="0.92"/>
  </svg>`
);

const KALE_ICON = svgToDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="20" fill="#15803d"/>
    <path d="M20 10c5 3 8 8 8 13a8 8 0 1 1-16 0c0-5 3-10 8-13z" fill="#86efac"/>
  </svg>`
);

const XRP_ICON = svgToDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="20" fill="#1e293b"/>
    <path d="M12 13l8 6.5L28 13M12 27l8-6.5L28 27" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none"/>
  </svg>`
);

export const STELLAR_TOKEN_ICONS: Record<string, string> = {
  XLM: XLM_ICON,
  USDC: USDC_ICON,
  EURC: EURC_ICON,
  USDT: USDT_ICON,
  PYUSD: PYUSD_ICON,
  BTC: BTC_ICON,
  WBTC: BTC_ICON,
  ETH: ETH_ICON,
  WETH: ETH_ICON,
  AQUA: AQUA_ICON,
  YXLM: YXLM_ICON,
  BLND: BLND_ICON,
  CETES: CETES_ICON,
  USDGLO: USDGLO_ICON,
  GLO: USDGLO_ICON,
  USDY: USDY_ICON,
  USTBL: USDY_ICON,
  SHX: SHX_ICON,
  KALE: KALE_ICON,
  XRP: XRP_ICON,
};

export function getTokenIconUri(code: string): string | undefined {
  return STELLAR_TOKEN_ICONS[code.trim().toUpperCase()];
}

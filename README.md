# XLMSCAN — Natural-Language Stellar Block Explorer

Ask questions about Stellar in plain natural language and get clear, human-readable answers—across Mainnet and Testnet. Paste any wallet address, transaction hash, contract ID, or simply ask what you want to know.

## What You Can Ask & Explore

- **Ask Stellar in Natural Language**: Query the blockchain in everyday English without knowing Stellar RPC or XDR:
  - *"How much USDC did `G...` receive this week?"*
  - *"Show the last 5 outgoing XLM transfers for `G...`"*
  - *"What is the latest ledger and are Stellar fees high right now?"*
  - *"Show ledger 65840099"* or *"What happened in the latest ledger?"*
  - *"Explain transaction `<64-char-hash>`"*
  - *"Show recent events for contract `C...`"*
- **Wallets & Token Balances (`G...`)**: Paginated token table (XLM, classic assets, Soroban tokens) with 2-decimal rounding, zero-balance filtering, copyable issuers, and transfer history.
- **Plain-English Transactions (`64-char hash`)**: Human-readable summaries, status/fee/ledger stats, decoded memos, token movements, and operation-by-operation timelines.
- **Live Network Pulse & Fees**: Latest ledger sequence, close time, tx/op counts, protocol version, and a real-time **Normal / Elevated / Surge** fee gauge.
- **Ledger Breakdown**: Ledger summary strip paired with a clickable table of transactions inside that ledger.

## Architecture

- **Frontend (`app/`, `components/`)**: Next.js 15 (App Router), React 19, TypeScript, and Tailwind CSS v4 with a dark-themed inspect UI and focused query result view.
- **AI Intent Parser (`lib/ai/`)**: Converts natural-language questions into structured intents using **Google Gemini** and **Groq** with automatic failover and a deterministic rule-based fallback. All balances, sums, and counts are computed directly from on-chain data.
- **Data Layer (`lib/stellar/`)**: On-demand retrieval from Stellar RPC and Horizon endpoints with automatic provider fallback and no continuous blockchain indexing required.
- **Decoders (`lib/stellar/transaction-decoder.ts`, `operation-decoder.ts`, `event-decoder.ts`, `humanizer.ts`)**: Deterministic XDR and SEP-41 event decoding via `@stellar/stellar-sdk`.
- **Caching & Rate Limiting (`lib/db/`, `lib/cache/`)**: MongoDB Atlas + Mongoose with automatic in-memory fallback when `MONGODB_URI` is omitted.

## Getting Started

1. Copy `.env.example` to `.env.local` and optionally add your API keys:
   ```bash
   cp .env.example .env.local
   ```
   *(Works out of the box without API keys using public Stellar Horizon/RPC, deterministic intent parsing, and in-memory caching.)*

2. Install dependencies and start the development server:
   ```bash
   npm install
   npm run dev
   ```

3. Verify types, tests, and production build:
   ```bash
   npm run typecheck
   npm test
   npm run build
   ```

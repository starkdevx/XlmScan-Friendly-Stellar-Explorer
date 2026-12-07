# XLMSCAN — Stellar Plain-English Explorer

An on-demand, natural-language Stellar block explorer (Mainnet & Testnet) that turns wallets, transactions, ledgers, and questions into clear, human-readable answers.

## What You Can Explore

- **Wallets & Token Balances (`G...`)**: Paginated token table (XLM, classic assets, Soroban tokens) with 2-decimal rounding, zero-balance filtering, copyable issuers, and transfer history.
- **Transactions (`64-char hash`)**: Plain-English explanations, status/fee/ledger summary, decoded memos, token movements, and operation-by-operation timelines.
- **Live Network Pulse & Fees**: Latest ledger sequence, close time, tx/op counts, protocol version, and a real-time **Normal / Elevated / Surge** fee gauge.
- **Ledger Breakdown**: Inspect any ledger by sequence (e.g., *"Show ledger 65840099"*) or check what happened in the latest ledger with a clean table of its transactions.
- **Natural-Language Search**: Ask questions in plain English—like balances, incoming/outgoing sums, unique senders, failed transfers, or Soroban contract events (`C...`).

## Architecture

- **Frontend (`app/`, `components/`)**: Next.js 15 (App Router), React 19, TypeScript, and Tailwind CSS v4 with a dark-themed inspect UI and focused query result view.
- **Data Layer (`lib/stellar/`)**: On-demand retrieval from Stellar RPC and Horizon endpoints with automatic provider fallback and no continuous blockchain indexing required.
- **Decoders (`lib/stellar/transaction-decoder.ts`, `operation-decoder.ts`, `event-decoder.ts`, `humanizer.ts`)**: Deterministic XDR and SEP-41 event decoding via `@stellar/stellar-sdk`.
- **AI Intent Parser (`lib/ai/`)**: Structured intent extraction using **Google Gemini** and **Groq** with automatic failover and a deterministic rule-based fallback. All balances, sums, and counts are computed directly from on-chain data.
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

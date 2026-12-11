# Charterly — Pan-African Licensed Financial Business Acquisition Marketplace

Charterly is a frontend-only demonstration marketplace for discovering, comparing, and evaluating licensed financial institutions across Africa.

## Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript (strict mode)
- **Styling:** Tailwind CSS v4, Lucide Icons, Recharts, Sonner
- **Data:** Client-side seeded demonstration catalog (`src/lib/demo-data.ts`) with interactive `localStorage` state (`src/components/providers/demo-store-provider.tsx`)

## Local Development & Deployment

```bash
npm install
npm run dev
```

Build for production (works directly on Vercel with zero environment variables or database setup):

```bash
npm run build
```

## Demonstration Sandbox Accounts

Use `/login` or click any workspace quick-enter button:

- **Buyer / Investor:** `buyer@kestrelcapital.africa`
- **Seller (Zuri Pay & Regional):** `seller@zuripay.ke`
- **Seller (PayNest NG & GateLynx):** `seller@paynest.ng`
- **Professional / Employer:** `talent@charterlypartners.africa`
- **Compliance Admin:** `admin@charterly.africa`

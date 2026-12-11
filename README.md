# Charterly — Pan-African Licensed Financial Business Acquisition Marketplace

Charterly is an institutional acquisition infrastructure platform connecting sellers of licensed financial institutions across Africa (microfinance banks, commercial banks, PSPs, payment gateways, MTOs, mobile money operators, digital lenders, and switches) with qualified buyers.

> **Important Regulatory Notice:** Charterly is an acquisition marketplace, not a financial licensing authority. Verification badges reflect document review depth (`SELLER_SUBMITTED`, `ADMIN_REVIEWED`, `INDEPENDENTLY_VERIFIED`) and never imply automatic licence transferability. Every transaction remains subject to statutory regulator change-of-control approval.

## Stack

- **Frontend:** Next.js 16 (App Router, `proxy.ts`), React 19, TypeScript (strict mode), Tailwind CSS v4, Lucide Icons, Recharts, Zod, Sonner
- **Backend & Database:** Next.js Server Components & Route Handlers, PostgreSQL, Prisma ORM v6, AES-256-GCM encrypted private storage (with Supabase Storage adapter), Resend transactional email adapter
- **Testing:** Vitest unit, integration, and security authorization suites

## Local Development

1. Copy `.env.example` to `.env` and configure secrets (`DATABASE_URL`, `SESSION_SECRET`, `FILE_SIGNING_SECRET`, `DOCUMENT_ENCRYPTION_KEY`).
2. Start the embedded PostgreSQL wire-protocol server (if you do not have an external PostgreSQL / Supabase database running):
   ```bash
   npm run db:local
   ```
3. Push the Prisma schema and seed demonstration data:
   ```bash
   npm run db:push
   npm run db:seed
   ```
4. Start Next.js:
   ```bash
   npm run dev
   ```

## Demonstration Accounts (Seeded Sandbox Data Only)

- **Buyer / Investor:** `buyer@kestrelcapital.africa` / `CharterlyBuyer!2026`
- **Seller (Zuri Pay & Regional):** `seller@zuripay.ke` / `CharterlySeller!2026`
- **Seller (PayNest NG & GateLynx):** `seller@paynest.ng` / `CharterlySeller!2026`
- **Professional / Employer:** `talent@charterlypartners.africa` / `CharterlyPro!2026`
- **Compliance Admin:** `admin@charterly.africa` / `CharterlyAdmin!2026`

## Production Deployment Checklist

- **PostgreSQL / Supabase:** Point `DATABASE_URL` and `DIRECT_URL` to managed PostgreSQL/Supabase and run `npx prisma migrate deploy`.
- **Private Data Room Storage:** Configure `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and a private `SUPABASE_STORAGE_BUCKET` (`charterly-private-docs`). Never make the bucket public.
- **Transactional Emails:** Configure `RESEND_API_KEY` and `EMAIL_FROM`.
- **Edge Security:** Place behind Cloudflare WAF/rate-limiting with HTTPS enforcement and configure `SENTRY_DSN` for server error monitoring.

## Testing

```bash
npm test
npm run build
```

# VoltNest 2.0 — Beyond Ordinary Living

Production-ready smart-home automation platform for **VoltNest**, engineered with Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Three.js (`RoomEnvironment`, procedural multi-PCB + `GLTFLoader` replaceable CAD pipeline), GSAP ScrollTrigger, multilingual routing (`en`, `hi`, `mr`), and a clean async repository layer supporting **PostgreSQL** in production and zero-config local development.

---

## 1. Prerequisites

- **Node.js**: `v22+` (verified on `v24.18.0`)
- **npm**: `v10+` (verified on `12.2.3`)
- **PostgreSQL 16+** (required for production; `docker-compose.yml` included for local Postgres)

---

## 2. Project Structure

```text
voltnest-2.0/
├── .env.example                 # Environment variable template (no secrets)
├── docker-compose.yml           # Local PostgreSQL 16 service
├── eslint.config.mjs            # ESLint 9 flat config (Next.js + TypeScript)
├── next.config.ts               # Security headers + isolated .next-dev/.next dirs
├── tests/
│   └── security-and-validation.test.mjs
└── src/
    ├── middleware.ts            # Locale detection & /{locale} routing
    ├── i18n/                    # Config & en / hi / mr translation dictionaries
    ├── lib/
    │   ├── db/                  # Async VoltNestDatabase repo (postgres-adapter + local-dev-adapter)
    │   ├── auth.ts              # HMAC-signed HttpOnly DB sessions & RBAC
    │   ├── auth-crypto.ts       # Salted scrypt hashing & timingSafeEqual verification
    │   ├── assistant-engine.ts  # Server-side Gemini proxy + 11-intent local verified fallback
    │   ├── audit.ts             # Admin audit trail & activity logger
    │   ├── rate-limit.ts        # Sliding-window rate limiter
    │   ├── seo.ts               # Multilingual canonical & hreflang metadata helper
    │   └── validation.ts        # Zod request/response schemas
    ├── components/
    │   ├── brand/               # Bespoke VoltNestLogo SVG
    │   ├── three/               # CircuitHero3D (3D logo), ProductExplorer3D, modularBoardBuilder, componentPrimitives, Static3DFallback
    │   ├── layout/              # SiteShell, FullscreenNav, Footer
    │   ├── guided/              # 3-Path GetStartedModal & HowItWorksInteractive
    │   ├── assistant/           # VoltNestAssistantDrawer (text + Web Speech voice)
    │   ├── products/            # ProductCatalogueClient & ComparisonClient
    │   ├── forms/               # Localized ContactFormClient
    │   ├── account/             # CustomerAccountClient
    │   └── admin/               # Protected AdminConsoleClient
    └── app/
        ├── sitemap.ts           # Dynamic multilingual XML sitemap
        ├── robots.ts            # Crawler rules
        ├── error.tsx / global-error.tsx / not-found.tsx
        ├── [locale]/            # All 13 localized pages (Home, Products, Details, Compare, Tech, How It Works, About, Team, Vision, Docs, Support, Contact, Account, Admin)
        └── api/                 # Auth, Products, Docs, Enquiries, Reviews, Languages, Uploads, Audit, Assistant, Health
```

---

## 3. Environment Setup

Copy `.env.example` to `.env.local` and configure your secrets:

```bash
cp .env.example .env.local
```

| Variable | Required | Description |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Yes | Canonical URL for SEO `sitemap.xml`, `robots.txt`, and Open Graph tags. |
| `DATABASE_URL` | Production | PostgreSQL connection string (`postgresql://user:pass@host:5432/voltnest`). If omitted in `development`, VoltNest uses `LocalDevDatabaseAdapter` at `VOLTNEST_LOCAL_DB_PATH`. |
| `DATABASE_SSL` | Optional | Set `true` for TLS-enabled managed PostgreSQL providers. |
| `VOLTNEST_SESSION_SECRET` | Yes | High-entropy 32+ character secret used to sign `HttpOnly` session cookies. |
| `VOLTNEST_ADMIN_EMAIL` | Bootstrap | Initial administrator email seeded on first database initialization when no admin user exists. |
| `VOLTNEST_ADMIN_PASSWORD` | Bootstrap | Initial administrator password (hashed via `scrypt` on seed). |
| `VOLTNEST_ADMIN_NAME` | Optional | Display name for the seeded admin account. |
| `GEMINI_API_KEY` | Optional | Server-only API key for live AI responses in `/api/assistant`. When omitted, the assistant runs in **Verified Local Knowledge Mode**. |

> **Security**: `.env`, `.env.local`, `.env.*.local`, `data/`, `.next/`, and `.next-dev/` are excluded in `.gitignore`. Never commit secrets to Git.

---

## 4. Database Setup

### Option A — Local PostgreSQL via Docker Compose
```bash
docker compose up -d
```
Set `DATABASE_URL=postgresql://voltnest:voltnest_local_dev_password@localhost:5432/voltnest` in `.env.local`. Schema ([schema.sql](src/lib/db/schema.sql)) and verified seed data ([seed.ts](src/lib/db/seed.ts)) initialize automatically on first request.

### Option B — Zero-Config Local Development
Leave `DATABASE_URL=` blank in `.env.local` while running `npm run dev`. `LocalDevDatabaseAdapter` implements the exact same async `VoltNestDatabase` interface and stores dev state in `./data/voltnest-dev.json`.

### Production PostgreSQL
In production (`NODE_ENV=production`), `DATABASE_URL` is strictly enforced. Connect to any managed PostgreSQL 16+ instance (RDS, Neon, Supabase, Cloud SQL, or self-hosted). Tables and initial seed records are created idempotently on startup.

---

## 5. Running Locally & Testing

> Note: `next.config.ts` isolates development output in `.next-dev/` and production builds in `.next/` so running `npm run dev` and `npm run build` never conflict.

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Lint, Typecheck & Automated Tests
npm run lint
npm run typecheck
npm run test

# Production build & start
npm run build
npm run start
```

---

## 6. 3D Visuals, Admin Setup & Replaceable Models

- **Front-Page 3D Emblem**: [CircuitHero3D.tsx](src/components/three/CircuitHero3D.tsx) renders the bespoke 3D VoltNest emblem with pointer parallax, touch drag, and `prefers-reduced-motion` support.
- **Modular Multi-PCB Explorer**: [ProductExplorer3D.tsx](src/components/three/ProductExplorer3D.tsx) renders an exploded brushed-aluminum & charcoal enclosure containing physically separate emerald-green FR4 boards (`PCB-01` Controller, `PCB-02` Relay Switching, `PCB-03` Power Management, `PCB-04` I/O Expansion where applicable) linked by curved flat-flex (FPC) ribbon cables and separate connector modules (`MOD-05`).
- **Replaceable `.glb`/`.gltf` Models**: Sign in to `/en/admin`, open **Products**, and upload `.glb`/`.gltf` CAD models or studio photos (`.png`, `.jpg`, `.webp`, `.svg`) directly per product.

---

## 7. Deployment Notes

- Deploy to any Node.js container host (Docker, Railway, Fly.io, Render, Cloud Run, VPS) with `npm run build` and `npm run start`.
- Configure all secrets in your platform's environment variable vault (`DATABASE_URL`, `VOLTNEST_SESSION_SECRET`, `NEXT_PUBLIC_SITE_URL`, etc.).
- Ensure persistent storage or object storage for `public/uploads/` if admins upload media in production.

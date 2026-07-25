# PRD.md — Free Fire Esports Platform

> This document is written for consumption by an AI coding agent (e.g. Claude Code). It defines architecture, data contracts, API surface, folder structure, and an ordered build plan so the agent can implement the system incrementally without re-deriving decisions.

---

## 1. Product Summary

A competitive esports matchmaking and tournament platform for Free Fire. Users register, verify their Free Fire identity, deposit funds via Bangladeshi mobile banking (bKash, Nagad, Rocket), pay entry fees to join custom matches, receive room credentials, and get automatically paid out based on admin-entered match results. Admins manage users, tournaments, results, and manual payment verification.

**Two separate repositories** (decoupled architecture):
- `frontend/` — Next.js (App Router), UI-only, no business logic, no direct DB access
- `backend/` — API server, database, business logic, auth verification, payout calculation

---

## 2. Technology Stack

### Frontend
| Concern | Choice |
|---|---|
| Language | TypeScript (strict mode) |
| Framework | Next.js 15 (App Router) |
| UI Primitives | Radix UI + shadcn/ui |
| Visual Flourish | Magic UI components |
| Animation | Framer Motion |
| Auth (client) | Better Auth (client SDK, cookie-based session) |
| Data fetching | fetch/axios wrapper + TanStack Query |
| Forms | React Hook Form + Zod |
| Image upload | ImgBB API (client uploads, stores returned URL) |

### Backend
| Concern | Choice |
|---|---|
| Language | TypeScript (strict mode) |
| Runtime | Node.js (Express or Fastify) |
| Auth | Better Auth (server) issuing JWT, session stored as HttpOnly cookie |
| Database | MongoDB (Atlas or self-hosted replica set — **replica set is required**, see §3a) |
| ODM | Mongoose |
| Validation | Zod (shared schema package recommended) |
| File storage | ImgBB (screenshots, avatars) — backend stores only the resulting URL |

### Cross-cutting
- Shared `packages/shared-types` (TypeScript types + Zod schemas) for API request/response contracts, imported by both `frontend` and `backend` if using a monorepo (npm/pnpm workspaces or Turborepo). If kept as two separate repos, duplicate the types manually and keep them in sync — see §11.
- All monetary values stored as **integers in the smallest currency unit (poisha)** to avoid floating-point errors. Convert to Taka only at display time.
-Follow `DESIGN.md` for design implentation

---

## 3. Architecture Rules (non-negotiable)

1. Frontend **never** talks to the database. All reads/writes go through backend REST (or tRPC-over-HTTP) endpoints.
2. Frontend Server Components may call backend APIs server-side (for SSR data), but must still go through the backend's HTTP API, not a shared DB client.
3. JWT/session cookie is `HttpOnly`, `Secure`, `SameSite=Lax`, issued by the backend on login and validated on every backend request.
4. All financial calculations (entry fee deduction, prize distribution, balance math) happen **only** in the backend, inside a DB transaction. The frontend only displays numbers it receives from the backend.
5. Every admin-facing mutation (approve deposit, publish result, adjust balance) must write an `AuditLog` row (actor, action, target, before/after, timestamp).
6. Idempotency: deposit/withdrawal approval endpoints must be safe against double-submission (unique index + status check before mutating).

### 3a. MongoDB-specific notes

- Multi-document atomicity (e.g. deduct entry fee **and** create `MatchEntry` **and** increment slot count) requires a **Mongo session with a multi-document transaction**, which requires a **replica set** (Atlas gives you this by default; a local standalone `mongod` does not — use `mongod --replSet rs0` locally, or just develop against Atlas).
- There is no row-level locking like Postgres. Concurrency-sensitive operations (slot assignment, balance deduction) must use **atomic `findOneAndUpdate`** with a condition in the filter (e.g. `{ _id: matchId, filledSlots: { $lt: slotCount } }`) combined with `$inc`, rather than read-then-write. Wrap the whole join flow (slot check + entry fee deduction + entry creation) in a transaction session regardless, as a second layer of safety.
- Use Mongoose schema-level `unique: true` indexes for `email`, `ffUid`, and the compound `(matchId, userId)` / `(matchId, slotNumber)` pairs on `MatchEntry`.
- Money fields remain integers (poisha) — Mongoose `type: Number` with a `SchemaType` validator (`Number.isInteger`) to reject decimals.

---

## 4. Data Model (Mongoose + TypeScript — reference)

Collections: `users`, `matches`, `matchentries`, `transactions`, `auditlogs`. `PrizeTier` is embedded inside `Match` (no independent lifecycle, always accessed with its parent). Each model file exports both the Mongoose model and its TS interface for use across `services/`, `routes/`, and validators.

```ts
// models/User.ts
import { Schema, model, Document, Types } from 'mongoose';

export type VerificationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type Role = 'USER' | 'ADMIN';
export type PaymentMethod = 'BKASH' | 'NAGAD' | 'ROCKET';

export interface IUser extends Document {
  _id: Types.ObjectId;
  email: string;
  passwordHash: string;
  displayName: string;
  avatarUrl?: string;
  ffUid: string;
  ffIgn: string;
  ffScreenshotUrl: string;
  verificationStatus: VerificationStatus;
  role: Role;
  walletBalance: number; // poisha, integer
  preferredPaymentMethod?: PaymentMethod;
  preferredPaymentNumber?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>({
  email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true },
  displayName: { type: String, required: true },
  avatarUrl: String,
  ffUid: { type: String, required: true, unique: true },
  ffIgn: { type: String, required: true },
  ffScreenshotUrl: { type: String, required: true },
  verificationStatus: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING' },
  role: { type: String, enum: ['USER', 'ADMIN'], default: 'USER' },
  walletBalance: { type: Number, default: 0, min: 0, validate: Number.isInteger },
  preferredPaymentMethod: { type: String, enum: ['BKASH', 'NAGAD', 'ROCKET'] },
  preferredPaymentNumber: String,
}, { timestamps: true });

export const User = model<IUser>('User', UserSchema);
```

```ts
// models/Match.ts
import { Schema, model, Document, Types } from 'mongoose';

export type MatchMode = 'SOLO' | 'DUO' | 'SQUAD';
export type MatchStatus = 'UPCOMING' | 'FULL' | 'LIVE' | 'COMPLETED' | 'CANCELLED';

export interface IPrizeTier {
  placement: number;
  prizeAmount: number; // poisha
}

export interface IMatch extends Document {
  _id: Types.ObjectId;
  title: string;
  mode: MatchMode;
  gameMode: string; // e.g. "Battle Royale", "Clash Squad"
  matchTime: Date;
  slotCount: number;
  filledSlots: number; // used for atomic slot-check updates
  entryFee: number; // poisha
  prizePool: number; // poisha
  perKillBonus: number; // poisha per kill, match-wide
  prizeTiers: IPrizeTier[];
  status: MatchStatus;
  roomId?: string;       // omitted from API response unless requester has a confirmed entry
  roomPassword?: string; // same
  createdAt: Date;
  updatedAt: Date;
}

const PrizeTierSchema = new Schema<IPrizeTier>({
  placement: { type: Number, required: true },
  prizeAmount: { type: Number, required: true, validate: Number.isInteger },
}, { _id: false });

const MatchSchema = new Schema<IMatch>({
  title: { type: String, required: true },
  mode: { type: String, enum: ['SOLO', 'DUO', 'SQUAD'], required: true },
  gameMode: { type: String, required: true },
  matchTime: { type: Date, required: true },
  slotCount: { type: Number, required: true },
  filledSlots: { type: Number, default: 0 },
  entryFee: { type: Number, required: true, validate: Number.isInteger },
  prizePool: { type: Number, required: true, validate: Number.isInteger },
  perKillBonus: { type: Number, default: 0, validate: Number.isInteger },
  prizeTiers: [PrizeTierSchema],
  status: { type: String, enum: ['UPCOMING', 'FULL', 'LIVE', 'COMPLETED', 'CANCELLED'], default: 'UPCOMING' },
  roomId: String,
  roomPassword: String,
}, { timestamps: true });

export const Match = model<IMatch>('Match', MatchSchema);
```

```ts
// models/MatchEntry.ts
import { Schema, model, Document, Types } from 'mongoose';

export interface IMatchEntry extends Document {
  _id: Types.ObjectId;
  matchId: Types.ObjectId;
  userId: Types.ObjectId;
  slotNumber: number;
  entryFeePaid: number;
  placement?: number;
  kills?: number;
  payoutAmount?: number; // computed after result entry
  createdAt: Date;
  updatedAt: Date;
}

const MatchEntrySchema = new Schema<IMatchEntry>({
  matchId: { type: Schema.Types.ObjectId, ref: 'Match', required: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  slotNumber: { type: Number, required: true },
  entryFeePaid: { type: Number, required: true },
  placement: Number,
  kills: Number,
  payoutAmount: Number,
}, { timestamps: true });

MatchEntrySchema.index({ matchId: 1, userId: 1 }, { unique: true });
MatchEntrySchema.index({ matchId: 1, slotNumber: 1 }, { unique: true });

export const MatchEntry = model<IMatchEntry>('MatchEntry', MatchEntrySchema);
```

```ts
// models/Transaction.ts
import { Schema, model, Document, Types } from 'mongoose';
import { PaymentMethod } from './User';

export type TransactionType = 'DEPOSIT' | 'WITHDRAWAL' | 'ENTRY_FEE' | 'PAYOUT' | 'ADJUSTMENT';
export type TransactionStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface ITransaction extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  type: TransactionType;
  method?: PaymentMethod;
  amount: number; // poisha, always positive; sign implied by type
  status: TransactionStatus;
  referenceNumber?: string; // bKash/Nagad txn ID user submits
  payerNumber?: string;
  adminNote?: string;
  resolvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const TransactionSchema = new Schema<ITransaction>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['DEPOSIT', 'WITHDRAWAL', 'ENTRY_FEE', 'PAYOUT', 'ADJUSTMENT'], required: true },
  method: { type: String, enum: ['BKASH', 'NAGAD', 'ROCKET'] },
  amount: { type: Number, required: true, validate: Number.isInteger },
  status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING' },
  referenceNumber: String,
  payerNumber: String,
  adminNote: String,
  resolvedAt: Date,
}, { timestamps: true });

export const Transaction = model<ITransaction>('Transaction', TransactionSchema);
```

```ts
// models/AuditLog.ts
import { Schema, model, Document, Types } from 'mongoose';

export interface IAuditLog extends Document {
  _id: Types.ObjectId;
  actorId: Types.ObjectId;
  action: string;
  targetType: string;
  targetId: Types.ObjectId;
  before?: unknown;
  after?: unknown;
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>({
  actorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true },
  targetType: { type: String, required: true },
  targetId: { type: Schema.Types.ObjectId, required: true },
  before: Schema.Types.Mixed,
  after: Schema.Types.Mixed,
}, { timestamps: true });

export const AuditLog = model<IAuditLog>('AuditLog', AuditLogSchema);
```

---

## 5. API Contract (backend, consumed by frontend)

Base path: `/api/v1`. All authenticated routes require the session cookie; backend resolves user from it.

### Auth
- `POST /auth/register` — email, password, displayName, ffUid, ffIgn, ffScreenshotUrl → creates user with `verificationStatus = PENDING`
- `POST /auth/login`
- `POST /auth/logout`
- `GET /auth/me`

### User
- `GET /users/me/overview` → totalDeposits, totalWithdrawals, totalMatchesPlayed, walletBalance
- `PATCH /users/me/profile` → displayName, avatarUrl, preferredPaymentMethod, preferredPaymentNumber

### Wallet
- `POST /wallet/deposit` → { amount, method, payerNumber, referenceNumber } → creates `Transaction(PENDING)`
- `POST /wallet/withdraw` → { amount, method, payerNumber } → validates `walletBalance >= amount`, creates `Transaction(PENDING)`, does **not** deduct balance until approved (or deduct immediately and refund on rejection — pick one and document; recommended: hold balance immediately to prevent overdraft races)
- `GET /wallet/transactions` (paginated, filterable by type/status)

### Matches
- `GET /matches` — public list, filterable by status/mode
- `GET /matches/:id` — public details; room credentials only included if requester has a confirmed `MatchEntry`
- `POST /matches/:id/join` → deducts entryFee from wallet in a DB transaction, creates `MatchEntry`, assigns next available `slotNumber`. Fails if match full, already joined, or insufficient balance.

### Admin — Users
- `GET /admin/users` (search/filter/paginate)
- `PATCH /admin/users/:id/verification` → APPROVED/REJECTED
- `PATCH /admin/users/:id/role`

### Admin — Wallet
- `GET /admin/transactions?status=PENDING`
- `PATCH /admin/transactions/:id/approve`
- `PATCH /admin/transactions/:id/reject` → { adminNote }

### Admin — Matches
- `POST /admin/matches` → create match (title, mode, gameMode, matchTime, slotCount, entryFee, prizeTiers[])
- `PATCH /admin/matches/:id` → update details / set roomId+roomPassword / cancel
- `GET /admin/matches/:id/roster` → entries with user info

### Admin — Results & Payouts
- `POST /admin/matches/:id/results` → array of { entryId, placement, kills } → backend computes `payoutAmount` per `PrizeTier` + `perKillBonus`, credits winners' wallets in a single DB transaction, sets `Match.status = COMPLETED`, writes `AuditLog`.

### Admin — Analytics
- `GET /admin/analytics/overview` → totalUsers, totalMatches, platformBalance, netProfit (sum entryFees − sum payouts − sum withdrawals approved, etc. — define formula explicitly in code, not left implicit)

---

## 6. Frontend Routes (App Router)

```
/                          landing page — match cards, hero
/login, /register          auth
/matches                   full match list w/ filters
/matches/[id]               match detail (public info; credentials if joined)
/dashboard                  user overview
/dashboard/profile          profile settings
/dashboard/wallet           deposit/withdraw + transaction history
/dashboard/matches          user's joined matches
/admin                      admin overview grid
/admin/users                user management table
/admin/matches              match list + "Add Match" form
/admin/matches/[id]/results add result panel (roster + placement/kills inputs)
/admin/transactions         pending deposit/withdrawal queue
/admin/analytics            charts/deep-dive stats
```

Route protection: middleware checks session cookie + role for `/dashboard/*` (any authenticated user) and `/admin/*` (role === ADMIN), redirecting otherwise.

---

## 7. Key Business Logic Details (must be explicit in implementation)

1. **Entry fee deduction & slot assignment** must happen inside one Mongo session/transaction, using an atomic `findOneAndUpdate` on `Match` with the filter `{ _id, filledSlots: { $lt: slotCount } }` and `$inc: { filledSlots: 1 }` to prevent overselling slots under concurrent joins (see §3a). Only after that succeeds do you deduct `walletBalance` and insert the `MatchEntry`, all within the same session.
2. **Payout calculation**: `payoutAmount = prizeTier.prizeAmount (if placement matches) + kills * prizeTier.perKillBonus`. If a user's placement has no matching `PrizeTier`, payout from placement is 0 but per-kill bonus (if a flat per-kill rule exists independent of tier) still applies — define whether per-kill bonus is tier-specific or match-wide; recommend match-wide flat rate as a `Match.perKillBonus` field for simplicity, with `PrizeTier` only covering placement prizes.
3. **Withdrawal race condition**: reserve (deduct) the withdrawal amount from `walletBalance` at request time and refund it if rejected, rather than deducting on approval — prevents user from spending funds already promised elsewhere.
4. **Verification gating**: users with `verificationStatus != APPROVED` cannot join matches or withdraw, but can still deposit and browse.
5. **Net profit formula** (define once, reuse everywhere): `netProfit = sum(entryFeePaid on completed matches) - sum(payoutAmount on completed matches)`. Deposits/withdrawals are pass-through, not profit.

---

## 8. Security Requirements

- Passwords hashed with argon2id (via Better Auth defaults) — never store plaintext.
- JWT/session cookie: `HttpOnly`, `Secure`, `SameSite=Lax`, short-lived access + refresh rotation if Better Auth supports it.
- Rate limit `/auth/*` and `/wallet/*` endpoints.
- Zod validation on every backend route input; reject unknown fields.
- FF UID uniqueness enforced at DB level, not just app level.
- Admin routes require role check server-side on every request (never trust a client-side "isAdmin" flag).
- File uploads (screenshots, avatars) validated for MIME type/size before sending to ImgBB.
- All money fields are integers (poisha); never use floats for currency anywhere in the codebase.
- Type the authenticated request object via Express type augmentation (`declare global { namespace Express { interface Request { user?: IUser } } }` in `backend/src/types/express.d.ts`) instead of casting `req as any` in every route handler.

---

## 9. Suggested Repository Structure

```
frontend/
  app/
    (public)/
    dashboard/
    admin/
  components/
    ui/            # shadcn/radix primitives
    magic/          # magic ui components
  lib/
    api-client.ts   # typed fetch wrapper to backend
    auth.ts         # better-auth client config
  middleware.ts
  tsconfig.json     # strict: true
  next-env.d.ts

backend/
  src/
    routes/
    services/       # business logic (wallet.service.ts, match.service.ts, payout.service.ts)
    db/
      connection.ts # mongoose.connect(), replica-set-aware URI
      models/        # User.ts, Match.ts, MatchEntry.ts, Transaction.ts, AuditLog.ts
    auth/           # better-auth server config (Mongo adapter)
    middleware/      # auth guard, role guard, error handler
    validators/      # zod schemas (shared with frontend if monorepo)
    types/           # request/response DTOs, Express type augmentation (req.user)
    index.ts
  tsconfig.json      # strict: true, target ES2022+
  package.json

shared/ (optional, if monorepo)
  types.ts            # DTOs shared across frontend/backend
  schemas.ts           # Zod schemas, source of truth for both validation and TS types (z.infer<>)
```

---

## 10. Build Plan (ordered phases for the agent)

**Phase 0 — Scaffolding**
- Init `frontend/` (Next.js + TypeScript + Tailwind + shadcn — `create-next-app --typescript`) and `backend/` (Node + TypeScript + Mongoose + MongoDB).
- Backend TS setup: `tsconfig.json` with `strict: true`, `esModuleInterop: true`, build via `tsc` or `tsx`/`ts-node-dev` for dev reload; add `@types/express` etc.
- Derive request/response DTOs from Zod schemas (`z.infer<typeof schema>`) instead of hand-duplicating types, so validation and typing can't drift apart.
- Confirm MongoDB connection is a replica set (Atlas, or local `--replSet`) since transactions are required — see §3a.
- Set up `.env.example` for both (`MONGODB_URI`, JWT secret, ImgBB API key, mobile banking placeholder numbers).

**Phase 1 — Auth & Users**
- Mongoose `User` model + indexes (`email`, `ffUid` unique).
- Better Auth integration with its MongoDB adapter (register/login/logout/me).
- FF UID/IGN/screenshot fields on registration form + backend validation.
- Admin verification approve/reject endpoint + UI toggle.

**Phase 2 — Wallet Core**
- `Transaction` model + deposit/withdraw request endpoints.
- Admin transaction queue (approve/reject) with balance mutation logic and audit log.
- User wallet page: balance, deposit form, withdrawal form, transaction history table.

**Phase 3 — Matches**
- `Match`, `PrizeTier`, `MatchEntry` models.
- Admin "Add Match" form + list.
- Public match cards on landing page + match detail page.
- Join flow: entry fee deduction, slot assignment, credential reveal.

**Phase 4 — Results & Payouts**
- Admin roster view per match.
- Result input (placement + kills) → payout calculation → wallet credit, inside transaction.
- Match status transitions (UPCOMING → FULL → LIVE → COMPLETED).

**Phase 5 — Dashboards & Analytics**
- User overview tab (totals).
- Admin overview grid + analytics tab (charts via recharts).

**Phase 6 — Polish**
- Framer Motion transitions, Magic UI accents on landing page.
- Empty/loading/error states across all data views.
- Rate limiting, input sanitization audit, final security pass.

---

## 11. Open Decisions to Confirm Before/During Build

- Withdrawal hold-vs-deduct-on-approval semantics (recommendation given in §7.3 — confirm before implementing).
- Whether per-kill bonus is match-wide flat or tier-specific (PRD assumes match-wide flat, see `Match.perKillBonus`).
- Monorepo vs. two separate repos (affects whether shared types/schemas are literally shared or duplicated).
- MongoDB hosting: Atlas (managed, replica set out of the box) vs. self-hosted replica set — Atlas recommended to avoid ops overhead, especially since transactions require a replica set.
- Backend TS build/dev tooling: `tsx`/`ts-node-dev` for fast dev reload vs. plain `tsc --watch` + `nodemon` — either is fine, pick one and keep it consistent.
- Real mobile banking integration vs. manual reference-number submission (PRD assumes **manual**, admin-verified — no live bKash/Nagad API integration).
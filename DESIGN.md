# design.md — Free Fire Esports Platform

> Companion to `PRD.md`. This document is the single source of truth for visual design: tokens, component behavior, motion, and per-section layout. Implement tokens first (§1–§4), then wire each section (§6) against them. Do not introduce colors, fonts, or component libraries outside what's specified here.

---

## 1. Design Tokens

### 1.1 Color — Light theme

| Token | Hex | Usage |
|---|---|---|
| `background` | `#FFFFFF` | Page background |
| `card` | `#FFFFFF` | Card surfaces |
| `foreground` / `card-foreground` | `#1F150C` | Body text, headings |
| `primary` (button bg) | `#285A48` | Primary buttons, active nav, filled controls |
| `primary-foreground` | `#FFFFFF` | Text/icons on primary buttons |
| `primary-hover` | `#3A7B65` | Button background on hover (lighter than `primary`) |
| `destructive-hover` | `#D22F23` | Button background on hover (lighter than `destructive`) |
| `border` | `#E7E2D9` | Card borders, dividers, input borders (derived: warm neutral, since bg/card share `#FFFFFF` and need a visible edge) |
| `muted` | `#F7F5F1` | Skeletons, subtle section backgrounds, disabled fills |
| `muted-foreground` | `#6B6154` | Secondary/help text, placeholders |
| `ring` (focus) | `#1F150C` at 40% opacity | Focus outlines on inputs/buttons |
| `destructive` | `#B3261E` | Delete/reject actions, error text |
| `destructive-foreground` | `#FFFFFF` | Text on destructive buttons |
| `success` | `#2E6B3E` | Approved states, positive deltas |
| `warning` | `#9A6A16` | Pending states |

### 1.2 Color — Dark theme

| Token | Hex | Usage |
|---|---|---|
| `background` | `#1B211A` | Page background |
| `card` | `#1B211A` | Card surfaces |
| `foreground` / `card-foreground` | `#E1DCC9` | Body text, headings |
| `primary` (button bg) | `#E1DCC9` | Primary buttons, active nav, filled controls |
| `primary-foreground` | `#1B211A` | Text/icons on primary buttons |
| `primary-hover` | `#EEE5DD` | Button background on hover (lighter than `#E1DCC9`) |
| `destructive-hover` | `#EB7C7A` | Button background on hover (lighter than `#E5484D`) |
| `border` | `#2B332A` | Card borders, dividers, input borders (derived: subtle step up from bg) |
| `muted` | `#232B22` | Skeletons, subtle section backgrounds, disabled fills |
| `muted-foreground` | `#9AA394` | Secondary/help text, placeholders |
| `ring` (focus) | `#E1DCC9` at 40% opacity | Focus outlines on inputs/buttons |
| `destructive` | `#E5484D` | Delete/reject actions, error text |
| `destructive-foreground` | `#1B211A` | Text on destructive buttons |
| `success` | `#5FAE73` | Approved states, positive deltas |
| `warning` | `#D8A53D` | Pending states |

Because `card` and `background` are identical in both themes by spec, **cards must be distinguished from the page using `border` only** (1px, `border` token) — never rely on a background difference. Do not add shadows in dark mode (reads muddy on `#1B211A`); a soft shadow (`0 1px 2px rgb(31 21 12 / 0.06)`) is acceptable in light mode only, on top of the border.

### 1.3 Implementation (shadcn CSS variables)

Define both palettes as HSL CSS custom properties in `globals.css` (shadcn's convention), toggled via a `.dark` class on `<html>` (use `next-themes`, `attribute="class"`, `defaultTheme="system"`).

```css
:root {
  --background: 0 0% 100%;
  --foreground: 24 33% 9%;      /* #1F150C */
  --card: 0 0% 100%;
  --card-foreground: 24 33% 9%;
  --primary: 24 33% 9%;
  --primary-foreground: 0 0% 100%;
  --primary-hover: 24 33% 16%;  /* #36261B */
  --border: 42 30% 91%;          /* #E7E2D9 */
  --input: 42 30% 91%;
  --muted: 40 25% 96%;           /* #F7F5F1 */
  --muted-foreground: 36 12% 40%; /* #6B6154 */
  --ring: 24 33% 9%;
  --destructive: 4 71% 40%;       /* #B3261E */
  --destructive-foreground: 0 0% 100%;
  --destructive-hover: 4 71% 48%; /* #D22F23 */
  --success: 144 43% 30%;
  --success-foreground: 0 0% 100%;
  --warning: 42 76% 35%;
  --warning-foreground: 0 0% 100%;
  --radius: 0.625rem;
}

.dark {
  --background: 106 12% 12%;      /* #1B211A */
  --foreground: 48 32% 84%;       /* #E1DCC9 */
  --card: 106 12% 12%;
  --card-foreground: 48 32% 84%;
  --primary: 48 32% 84%;
  --primary-foreground: 106 12% 12%;
  --primary-hover: 48 32% 90%;    /* #EEE5DD */
  --border: 104 10% 17%;          /* #2B332A */
  --input: 104 10% 17%;
  --muted: 104 12% 15%;           /* #232B22 */
  --muted-foreground: 100 8% 61%;  /* #9AA394 */
  --ring: 48 32% 84%;
  --destructive: 359 74% 62%;      /* #E5484D */
  --destructive-foreground: 106 12% 12%;
  --destructive-hover: 359 74% 70%; /* #EB7C7A */
  --success: 144 43% 53%;
  --success-foreground: 106 12% 12%;
  --warning: 42 76% 54%;
  --warning-foreground: 106 12% 12%;
}
```

`success`, `warning`, `primary-hover`, and `destructive-hover` are not part of shadcn's default token set — add them as extra custom properties (`--success`, `--warning`, `--primary-hover`, `--destructive-hover`, plus `-foreground` pairs) following the same pattern, and extend `tailwind.config.ts` `theme.extend.colors` to expose `success` / `warning` / `primary-hover` / `destructive-hover` alongside the standard shadcn color mappings.

### 1.4 Typography

- **Single family: Inter**, for everything — display, body, UI, numeric/data. No secondary typeface.
- Load via `next/font/google`: `import { Inter } from 'next/font/google'`, apply as a CSS variable (`--font-inter`) on `<html>`, reference in `tailwind.config.ts` under `fontFamily.sans`.
- Use `font-feature-settings: 'tnum' 1, 'cv11' 1` (tabular numerals) on any element displaying money, kill counts, or placements, so figures in tables/cards align.
- Type scale (Tailwind classes, all `font-sans`):

| Role | Class | Weight |
|---|---|---|
| Page title (H1) | `text-3xl md:text-4xl` | 700 |
| Section heading (H2) | `text-xl md:text-2xl` | 600 |
| Card title (H3) | `text-base md:text-lg` | 600 |
| Body | `text-sm md:text-base` | 400 |
| Label / eyebrow | `text-xs uppercase tracking-wide` | 500 |
| Numeric emphasis (balance, prize, entry fee) | `text-2xl md:text-3xl tabular-nums` | 700 |
| Caption / helper / timestamp | `text-xs` | 400 |

### 1.5 Spacing, radius, layout

- Radius: `--radius: 0.625rem` (10px) on cards and inputs, `calc(var(--radius) - 4px)` on small controls (badges, chips), full round (`rounded-full`) on avatars and status dots — consistent with shadcn's `rounded-lg` / `rounded-md` / `rounded-sm` scale.
- Page container: `max-w-6xl mx-auto px-4 md:px-6`.
- Card padding: `p-4 md:p-6`.
- Grid gaps: `gap-4 md:gap-6`.

---

## 2. Component Behavior (all via shadcn/ui)

### 2.1 Button

- Install shadcn `button` component; override its `default` variant to use `bg-primary text-primary-foreground` mapped to the tokens above (this already happens automatically once the CSS variables in §1.3 are set — do not hardcode hex values inside component files).
- **Hover**: scale + lighten, no color-shift on text. Implement as a Tailwind transition on the `default` and `destructive` variants:
  ```
  transition-all duration-150 ease-out hover:scale-[1.03] hover:bg-primary-hover active:scale-[0.98]
  ```
  `primary-hover` and `destructive-hover` are defined as extra CSS custom properties (§1.3) and Tailwind color tokens so this isn't a magic value in each component.
- **Focus-visible**: `ring-2 ring-ring ring-offset-2 ring-offset-background` — never remove focus rings, only restyle them.
- **Disabled**: `opacity-50 pointer-events-none`, no hover transform.
- **Loading state** (used on form submits — deposit, join match, publish result): swap label for a small inline spinner (`lucide-react`'s `Loader2` with `animate-spin`) + keep button width stable (`min-w-[...]` or reserve space) so layout doesn't jump.
- Variants used in this app: `default` (primary actions: Join Match, Deposit, Publish Result), `outline` (secondary actions: Cancel, Edit), `ghost` (icon-only / low-emphasis: table row actions), `destructive` (Reject, Cancel Match, Remove).

### 2.2 Input (shadcn `input`)

- Border uses `border` token, focus ring uses `ring` token (same focus treatment as buttons).
- Error state: `border-destructive` + a `text-xs text-destructive` message below the field (from React Hook Form's `formState.errors`), field keeps its layout position so the form doesn't reflow when an error appears — reserve a fixed-height message slot under every input.
- Money inputs (deposit/withdraw amount): right-aligned, `tabular-nums`, prefixed with a static `৳` glyph inside the input (shadcn input with a leading icon/text slot pattern).

### 2.3 Form (shadcn `form` + React Hook Form + Zod)

- Every form in the app (register, login, profile settings, deposit, withdrawal, add match, add result) uses shadcn's `Form`, `FormField`, `FormItem`, `FormLabel`, `FormControl`, `FormMessage` wired to a Zod resolver — this is the only form pattern in the codebase, no ad hoc `useState` form handling.
- Labels: `text-sm font-medium`, `text-foreground`.
- Submit buttons live at the bottom-right of the form on desktop, full-width on mobile (`w-full sm:w-auto`).

### 2.4 Modal (shadcn `dialog`)

Used for: join-match confirmation, deposit/withdrawal request, admin approve/reject confirmation, add/edit match, result entry per player.

- Overlay: `bg-black/50` in light mode, `bg-black/70` in dark mode (dark backgrounds need more contrast to separate from the page), with `backdrop-blur-sm`.
- Content surface: `bg-card border border-border rounded-lg` per §1.2/1.3 tokens — no separate modal color.
- Animation: keep Radix/shadcn's built-in data-state driven fade+zoom (`data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95`) — do not replace with Framer Motion; only the page-level transition (§3) uses Framer Motion, to avoid two competing animation systems fighting over the same DOM nodes.
- Every destructive modal action (reject transaction, cancel match) requires the confirm button to read the actual action ("Reject Transaction", never just "Confirm").

### 2.5 Toast (shadcn `sonner`)

- Position: top-right on desktop, top-center on mobile.
- Variants: `success` (approvals, successful deposits/joins) uses `success` token as an accent bar/icon color on a `card`-colored toast; `error` uses `destructive`; default/info uses `foreground`/`muted-foreground`.
- Every async mutation (join match, deposit request, withdrawal request, admin approve/reject, publish result) triggers exactly one toast on settle — success or error, never both, never silent failure.
- Copy follows the PRD's action vocabulary: a "Publish Result" button produces a "Result published" toast, not "Success!" — keep the verb consistent between control and confirmation (per the product's writing guidance).

### 2.6 Skeleton (shadcn `skeleton`)

- One rule for the whole app: **every skeleton is shaped like the exact content card it's replacing**, never a generic shimmer bar block unrelated to layout. Build a skeleton variant next to each real card component (e.g. `MatchCardSkeleton` colocated with `MatchCard`) that reproduces its outer dimensions, border, radius, and internal block layout (image/avatar placeholder, title bar, 2–3 text lines, button-shaped block) using `bg-muted` blocks with the shadcn `Skeleton`'s pulse animation.
- Applies to: match cards grid (landing/matches list), dashboard overview stat cards, wallet transaction list rows, admin user table rows, admin roster table rows. Render 3–6 skeleton instances (matching the typical real count) while the initial fetch is in flight; never spinner-only for list/grid views.

---

## 3. Motion

### 3.1 Page/view transitions (Framer Motion — already installed)

- Wrap route-level content in a single `AnimatePresence mode="wait"` at the layout level (e.g. `app/(public)/template.tsx` and equivalent for `dashboard`/`admin` segments — use `template.tsx`, not `layout.tsx`, since Next re-mounts templates on every navigation, which Framer Motion needs to detect enter/exit).
- First-view transition (initial page load and each route change): fade + small upward slide.
  ```ts
  const pageVariants = {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] } },
    exit: { opacity: 0, y: -4, transition: { duration: 0.16, ease: 'easeIn' } },
  };
  ```
- Respect `prefers-reduced-motion`: check via a small hook (`useReducedMotion` from Framer Motion) and, if true, drop the `y` offset and cut duration to near-zero (opacity-only or instant).
- Card entrance in grids (match cards, admin tables) staggers in on first mount only — `staggerChildren: 0.04` on the parent, each child using the same fade+slide variant — but does **not** replay on every re-render/refetch, only on genuine first mount (guard with a ref or key stability).
- Keep this to one orchestrated moment per view (the page transition itself, plus the one-time list stagger). Do not add hover/tap motion via Framer Motion on buttons — that's already owned by the CSS `scale` hover in §2.1; two motion systems on the same element causes jank.

---

## 4. Iconography & Imagery

- Icons: `lucide-react` (already available per the pptx/frontend stack conventions), stroke-based, sized `size-4` inline with text / `size-5` standalone, colored via `currentColor` so they inherit `foreground`/`muted-foreground` automatically across themes.
- Avatars (user profile photo, ImgBB-hosted): `rounded-full`, `border border-border`, fallback initials on `bg-muted text-muted-foreground` when no photo is set (shadcn `Avatar` + `AvatarFallback`).
- Match card thumbnail (if used): fixed aspect ratio (`aspect-video`), `object-cover`, `rounded-t-lg` to match card radius.

---

## 5. Theme Toggle

- Add a theme toggle (sun/moon icon button, `ghost` variant) in the top navigation, using `next-themes`' `useTheme`. Default to `system`. Persist user override in `localStorage` (this is `next-themes`' own storage, not app data — does not conflict with the "no localStorage in artifacts" rule, which is specific to the Claude Artifacts sandbox, not this Next.js app).

---

## 6. Section-by-Section Specs

Each section below maps 1:1 to a route in `PRD.md` §6.

### 6.1 Landing (`/`)

- Hero: platform name/tagline, primary CTA button ("Browse Matches" or "Join Free Fire Match Today") using `primary` token, secondary `outline` CTA ("How It Works" or similar) if needed.
- Match cards grid below hero: `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6`. Each card: mode badge (Solo/Duo/Squad), match time, entry fee (tabular-nums, prominent), prize pool, slots filled/total (e.g. "42/48"), a `default` "Join" button anchored to the card bottom.
- Loading: `MatchCardSkeleton` grid (§2.6), 6 instances.
- Empty state (no upcoming matches): centered icon + one-line explanation + nothing to click if there's truly nothing to do — don't fabricate a CTA.

### 6.2 Matches list (`/matches`)

- Same card component as landing, plus filter bar (mode, status) using shadcn `Select`/`Tabs` styled with the same tokens. Filters persist in the URL query string (shareable/back-button-safe), not local component state alone.

### 6.3 Match detail (`/matches/[id]`)

- Header: title, status badge (`UPCOMING`/`FULL`/`LIVE`/`COMPLETED`/`CANCELLED` — each mapped to a small colored dot: `muted-foreground` for upcoming, `warning` for full/live, `success` for completed, `destructive` for cancelled), match time, mode, game mode, entry fee, prize breakdown by placement (simple table, `tabular-nums`).
- If the viewer has a confirmed entry: a bordered "Your Slot" panel revealing Room ID, Password (with a copy-to-clipboard icon button, `ghost` variant), and Slot Number. If not joined and match is `UPCOMING`: a `default` "Join Match" button opens the confirmation `Dialog` (§2.4) showing entry fee and resulting wallet balance before confirming.
- If match is `FULL` or the user's wallet balance is insufficient: button is `disabled` with a `muted-foreground` helper line explaining why (never just gray it out silently).

### 6.4 Auth (`/login`, `/register`)

- Centered single-column card, `max-w-md`, on plain `background` (no hero imagery — keep it fast and plain, this is a task screen, not a marketing moment).
- Register form additionally includes FF UID, FF IGN, and a screenshot upload control (drag/drop or file picker styled as a bordered dropzone using `border-dashed border-border`, showing an ImgBB upload progress state inline, then a thumbnail preview once uploaded).
- All fields via shadcn `Form` (§2.3); submit button shows the loading state (§2.1) during the register/login request.

### 6.5 Dashboard overview (`/dashboard`)

- Stat cards row: Total Deposits, Total Withdrawals, Total Matches Played, Wallet Balance — 4-up grid on desktop (`grid-cols-2 lg:grid-cols-4`), each a plain bordered card with an eyebrow label (`text-xs uppercase tracking-wide text-muted-foreground`) and a large `tabular-nums` value.
- Loading: matching skeleton cards, same 4-up grid.

### 6.6 Profile settings (`/dashboard/profile`)

- Form (shadcn `Form`): display name, avatar upload (same dropzone/Avatar pattern as registration screenshot but for a photo), preferred payment method (`Select`: bKash/Nagad/Rocket) + preferred payment number (`Input`, numeric).
- Save button `default` variant, bottom-right on desktop; on save, `sonner` success toast: "Profile updated."

### 6.7 Wallet (`/dashboard/wallet`)

- Top: current balance, prominent `tabular-nums`, with two `default`/`outline` buttons: "Deposit" and "Withdraw" — both open a `Dialog` form (amount, method `Select`, payer number, and for deposit a reference-number `Input`).
- Below: transaction history table (or stacked cards on mobile) — type, amount (color-coded: `success` for credits/deposits/payouts, `foreground` for neutral, `destructive` for rejected), status badge (`PENDING` = `warning`, `APPROVED` = `success`, `REJECTED` = `destructive`), timestamp.
- Loading: row-shaped skeletons matching the table/card structure exactly (§2.6).

### 6.8 Dashboard matches (`/dashboard/matches`)

- List of joined matches reusing the match card component from §6.1/6.2 but with the user's own result overlay once available (placement, kills, payout) instead of a Join button.

### 6.9 Admin overview (`/admin`)

- 4-up metrics grid (Total Users, Total Matches, Platform Balance, Net Profit) — identical pattern to §6.5 but admin-scoped data; Net Profit uses `success`/`destructive` text color depending on sign.

### 6.10 Admin users (`/admin/users`)

- Data table: avatar, display name, email, FF UID, verification status badge, deposit/withdrawal totals, matches played, and a row-level action menu (`ghost` icon button → dropdown: Approve / Reject / Change Role) that opens a confirm `Dialog` for state changes.
- Search input + status filter above the table, same `Input`/`Select` treatment as §6.2.

### 6.11 Admin — Add Match (`/admin/matches`)

- List of existing matches (compact table, status-editable) + a `default` "Add Match" button opening a `Dialog`/full form (shadcn `Form`) with: title, mode (`Select`), game mode, match time (date/time picker), slot count, entry fee, prize tiers (dynamic row list — "Add Tier" `outline` button appending placement+amount rows, each removable via a `ghost` trash icon), per-kill bonus.

### 6.12 Admin — Add Result (`/admin/matches/[id]/results`)

- Roster table: slot number, player name, placement (`Input` type number), kills (`Input` type number), live-computed payout preview (derived client-side using the same formula as the backend, purely for admin feedback — backend remains source of truth on submit). "Publish Result" `default` button at the bottom, disabled until every row has both placement and kills filled, opens a confirm `Dialog` before submitting (irreversible action — credits wallets).

### 6.13 Admin transactions (`/admin/transactions`)

- Queue of `PENDING` transactions as cards or table rows: user, type, amount, method, reference number, payer number. Each row has `default` "Approve" and `destructive` "Reject" buttons (reject opens a `Dialog` requiring an `adminNote` `Input`/`Textarea` before confirming).

### 6.14 Admin analytics (`/admin/analytics`)

- Charts (recharts, per the PRD's frontend stack) styled with the token palette: line/bar strokes and fills use `primary` for the main series, `muted-foreground` for gridlines/axes, `success`/`destructive` for any positive/negative comparison series. No default recharts blue/green — every chart color must resolve from the CSS variables in §1.3, not a hardcoded hex, so charts stay correct in dark mode automatically.

---

## 7. Accessibility & Quality Floor

- Every interactive element keyboard-reachable with a visible focus ring (§2.1) — never `outline-none` without a replacement ring.
- Color is never the only signal: status badges pair color with a text label (not just a colored dot alone in tables where space allows).
- All motion in §3 respects `prefers-reduced-motion`.
- Responsive down to a 360px mobile viewport: stat grids collapse to 2-up then 1-up, tables collapse to stacked cards below `sm`, dialogs go full-width/near-full-height on mobile.
- Minimum text contrast: body text against `background`/`card` must meet WCAG AA (4.5:1) in both themes — `#1F150C` on `#FFFFFF` and `#E1DCC9` on `#1B211A` both pass comfortably; verify any derived `muted-foreground` values keep meeting AA for body-sized text (they were chosen above with this in mind).
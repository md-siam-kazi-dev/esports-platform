# Esports Platform

A full-stack esports tournament management platform built with modern web technologies. The platform allows users to browse, join, and participate in esports matches, manage their wallets for entry fees and prize money, and includes a comprehensive admin dashboard for managing players, matches, deposits, and withdrawals.

## 📋 Table of Contents

- [Tech Stack](#-tech-stack)
- [Architecture Overview](#-architecture-overview)
- [Project Structure](#-project-structure)
- [Frontend (esports-platform)](#-frontend-esports-platform)
  - [Routing Structure](#routing-structure)
  - [Authentication & Authorization](#authentication--authorization)
  - [Components](#components)
  - [State Management & Data Fetching](#state-management--data-fetching)
- [Backend (esports-backend)](#-backend-esports-backend)
  - [API Routes](#api-routes)
  - [Middleware](#middleware)
  - [Services & Business Logic](#services--business-logic)
  - [Database](#database)
- [Environment Variables](#-environment-variables)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Frontend Setup](#frontend-setup)
  - [Backend Setup](#backend-setup)
  - [Running with Docker](#running-with-docker)
- [Deployment](#-deployment)
- [Security](#-security)
- [Features](#-features)

---

## 🚀 Tech Stack

### Frontend (`esports-platform`)

| Technology | Purpose |
|------------|---------|
| **Next.js 16** (App Router) | React framework with server-side rendering, routing, and API routes |
| **TypeScript** | Type-safe JavaScript |
| **Tailwind CSS v4** | Utility-first CSS framework |
| **Better Auth** | Authentication library with session management and email/password auth |
| **shadcn/ui** | Reusable UI component library built on Radix UI primitives |
| **HeroUI** | React component library (Tailwind CSS v4 + React Aria) |
| **Lucide Icons** | SVG icon library |
| **Framer Motion** | Animation library for React |
| **Lenis** | Smooth scrolling library |
| **next-themes** | Theme management (dark/light mode) |
| **Bun** | JavaScript runtime & package manager |

### Backend (`esports-backend`)

| Technology | Purpose |
|------------|---------|
| **Node.js + Express** | Server-side runtime & web framework |
| **TypeScript** | Type-safe JavaScript |
| **MongoDB + Mongoose** | NoSQL database & ODM |
| **Better Auth** | Server-side authentication (JWKS, JWT) |
| **JWKS** | JSON Web Key Set for authentication |
| **Multer** | File upload handling |
| **Docker** | Containerization |

### DevOps & Tools

| Technology | Purpose |
|------------|---------|
| **Docker** | Containerization for both frontend & backend |
| **ESLint** | Code linting |
| **Git** | Version control |

---

## 🏗 Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                   Frontend (Next.js 16)              │
│                                                      │
│  ┌─────────────────┐  ┌──────────────────────────┐  │
│  │   Public Pages   │  │   Authenticated Pages    │  │
│  │  ┌─────────────┐ │  │  ┌───────────────────┐  │  │
│  │  │ Landing     │ │  │  │ My Matches        │  │  │
│  │  │ Matches     │ │  │  │ Profile           │  │  │
│  │  │ (Browse)    │ │  │  │ Wallet            │  │  │
│  │  └─────────────┘ │  │  └───────────────────┘  │  │
│  └─────────────────┘  │                          │  │
│                        │  ┌───────────────────┐  │  │
│  ┌─────────────────┐  │  │   Admin Pages     │  │  │
│  │   Auth Pages    │  │  │  ┌─────────────┐  │  │  │
│  │  ┌─────────────┐ │  │  │  │ Overview    │  │  │  │
│  │  │ Sign In     │ │  │  │  │ Analytics   │  │  │  │
│  │  │ Sign Up     │ │  │  │  │ Players     │  │  │  │
│  │  └─────────────┘ │  │  │  │ Matches     │  │  │  │
│  └─────────────────┘  │  │  │  Deposits    │  │  │  │
│                        │  │  │ Withdrawals│  │  │  │
│                        │  │  └─────────────┘  │  │  │
│                        │  └───────────────────┘  │  │
│  ┌─────────────────────────────────────────────┐  │
│  │        Proxy (src/proxy.ts)                 │  │
│  │   Forwards /api/* → Backend (Express)       │  │
│  └─────────────────────────────────────────────┘  │
└──────────────────────┬──────────────────────────┘
                       │ HTTP / API Calls
                       ▼
┌─────────────────────────────────────────────────────┐
│               Backend (Express.js)                   │
│                                                      │
│  ┌─────────────────────────────────────────────┐    │
│  │              Middleware Layer                │    │
│  │  ┌──────────────┐  ┌─────────────────────┐  │    │
│  │  │ verifyToken  │  │   adminVerify       │  │    │
│  │  └──────────────┘  └─────────────────────┘  │    │
│  └─────────────────────────────────────────────┘    │
│                                                      │
│  ┌─────────────────────────────────────────────┐    │
│  │               Route Handlers                 │    │
│  │  ┌──────────────┐  ┌─────────────────────┐  │    │
│  │  │  /admin/*    │  │   /user/*           │  │    │
│  │  └──────────────┘  └─────────────────────┘  │    │
│  └─────────────────────────────────────────────┘    │
│                                                      │
│  ┌─────────────────────────────────────────────┐    │
│  │              Services Layer                  │    │
│  │  ┌──────────────┐  ┌─────────────────────┐  │    │
│  │  │ admin.service│  │   user.service      │  │    │
│  │  │ adminmatch.  │  │                     │  │    │
│  │  │ service      │  │                     │  │    │
│  │  └──────────────┘  └─────────────────────┘  │    │
│  └─────────────────────────────────────────────┘    │
│                                                      │
│  ┌─────────────────────────────────────────────┐    │
│  │           Database (MongoDB)                 │    │
│  └─────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────┘
```

**Key Architecture Decisions:**

- **Next.js App Router** for file-based routing, server components, and API route handlers
- **Better Auth** for authentication on both client and server sides
- **Proxy pattern** (`src/proxy.ts`) to forward API calls from Next.js to the Express backend
- **Modular backend** with separate route/controller/service layers
- **Separation of concerns** between public, authenticated, and admin routes

---

## 📁 Project Structure

### Frontend (`esports-platform/`)

```
esports-platform/
├── public/                       # Static assets
│   ├── br.webp                   # Hero image
│   └── *.svg                     # SVG icons
├── src/
│   ├── proxy.ts                  # API proxy configuration (Next.js → Express)
│   ├── app/                      # Next.js App Router pages
│   │   ├── layout.tsx            # Root layout (providers, fonts)
│   │   ├── page.tsx              # Landing page
│   │   ├── globals.css           # Global styles & Tailwind imports
│   │   ├── favicon.ico
│   │   │
│   │   ├── (auth)/               # Authentication pages (route group)
│   │   │   ├── layout.tsx        # Auth layout (centered forms)
│   │   │   ├── signin/page.tsx   # Sign in page
│   │   │   └── signup/page.tsx   # Sign up page
│   │   │
│   │   ├── (authenticated)/      # Authenticated user pages (route group)
│   │   │   ├── layout.tsx        # Protected layout with navigation
│   │   │   ├── match/page.tsx    # My matches / joined matches
│   │   │   ├── profile/page.tsx  # User profile
│   │   │   └── wallet/page.tsx   # Wallet management
│   │   │
│   │   ├── (public)/             # Public pages (route group)
│   │   │   └── layout.tsx        # Public layout (navbar + footer)
│   │   │
│   │   ├── admin/                # Admin dashboard pages
│   │   │   ├── layout.tsx        # Admin layout with sidebar
│   │   │   ├── overview/page.tsx # Admin dashboard / overview
│   │   │   ├── analytics/page.tsx# Analytics & statistics
│   │   │   ├── player/page.tsx   # Player management
│   │   │   ├── match/page.tsx    # Match management
│   │   │   ├── deposit/page.tsx  # Deposit management
│   │   │   └── withdraw/page.tsx # Withdrawal management
│   │   │
│   │   ├── matches/              # Match listing (public browsing)
│   │   │   └── page.tsx          # Browse all matches
│   │   │
│   │   └── api/                  # Next.js API route handlers
│   │       ├── auth/[...all]/route.ts  # Better Auth API handlers
│   │       └── upload-image/route.ts   # Image upload endpoint
│   │
│   ├── components/               # Reusable UI components
│   │   ├── navbar.tsx            # Main navigation bar
│   │   ├── footer.tsx            # Footer component
│   │   ├── theme-provider.tsx    # Theme context provider (next-themes)
│   │   ├── theme-toaster.tsx     # Toast notifications
│   │   ├── theme-toggle.tsx      # Dark/light mode toggle
│   │   │
│   │   ├── ui/                   # shadcn/ui primitive components
│   │   │   ├── avatar.tsx
│   │   │   ├── button.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   ├── input.tsx
│   │   │   └── label.tsx
│   │   │
│   │   ├── matches/              # Match-related components
│   │   │   ├── JoinMatchModal.tsx
│   │   │   ├── MatchDetailModal.tsx
│   │   │   ├── PrizeDistributionModal.tsx
│   │   │   └── RoomCredentialsModal.tsx
│   │   │
│   │   ├── admin/                # Admin-specific components
│   │   │   ├── match/
│   │   │   │   ├── AddRoomModal.tsx
│   │   │   │   ├── BookedPlayersModal.tsx
│   │   │   │   └── SetResultModal.tsx
│   │   │   └── player/
│   │   │       ├── types.ts
│   │   │       ├── PlayerTable.tsx
│   │   │       ├── PlayerCard.tsx
│   │   │       ├── PlayerFilters.tsx
│   │   │       ├── PlayerDetailModal.tsx
│   │   │       ├── StatusBadge.tsx
│   │   │       ├── DetailRow.tsx
│   │   │       └── index.ts
│   │   │
│   │   └── wallet/
│   │       └── WalletModal.tsx   # Wallet transaction modal
│   │
│   └── lib/                      # Utility libraries & configuration
│       ├── auth.ts               # Better Auth server configuration
│       ├── auth-client.ts        # Better Auth client configuration
│       ├── api-client.ts         # HTTP client for backend API calls
│       ├── getsession.ts         # Helper to get current user session
│       ├── provider.tsx          # Better Auth session provider
│       ├── utils.ts              # General utility functions (cn helper)
│       └── interface/
│           └── index.ts          # TypeScript interfaces & types
│
├── next.config.ts                # Next.js configuration
├── postcss.config.mjs            # PostCSS configuration (Tailwind)
├── tsconfig.json                 # TypeScript configuration
├── eslint.config.mjs             # ESLint configuration
├── package.json                  # Dependencies & scripts
├── bun.lock                      # Bun lockfile
├── Dockerfile                    # Docker image for frontend
├── .env.example                  # Environment variable template
├── .env.local                    # Local environment variables
├── .gitignore
├── CLAUDE.md                     # AI assistant context
└── DESIGN.md                     # Design documentation
```

### Backend (`esports-backend/`)

```
esports-backend/
├── src/
│   ├── server.ts                 # Entry point - starts Express server
│   ├── app.ts                    # Express app configuration (CORS, JSON parsing)
│   │
│   ├── config/                   # Configuration modules
│   │   ├── env.ts                # Environment variable validation & loading
│   │   ├── db.ts                 # MongoDB connection setup (Mongoose)
│   │   ├── index.ts              # Config exports
│   │   └── jwks.ts               # JWKS (JSON Web Key Set) for Better Auth
│   │
│   ├── routes/                   # Route definitions
│   │   └── index.ts              # Main router aggregating all route modules
│   │
│   ├── modules/                  # Feature modules
│   │   ├── admin/
│   │   │   ├── admin.route.ts    # Admin API routes
│   │   │   ├── admin.controller.ts  # Request handlers
│   │   │   ├── admin.service.ts     # Business logic (dashboard, users, etc.)
│   │   │   └── adminmatch.service.ts # Match management business logic
│   │   └── user/
│   │       ├── user.route.ts     # User API routes
│   │       ├── user.controller.ts  # Request handlers
│   │       └── user.service.ts     # Business logic (profile, wallet, etc.)
│   │
│   ├── middlewares/              # Express middleware
│   │   ├── verifyToken.ts        # JWT token verification
│   │   └── adminVerify.ts        # Admin role verification
│   │
│   ├── types/                    # TypeScript type definitions
│   │   ├── match.ts              # Match-related types/interfaces
│   │   └── typeDeposit.ts        # Deposit-related types/interfaces
│   │
│   └── utils/                    # Utility functions
│       └── prizemoneyHelper.ts   # Prize money calculation helpers
│
├── .env.local                    # Local environment variables
├── .env.production               # Production environment variables
├── tsconfig.json                 # TypeScript configuration
├── package.json                  # Dependencies & scripts
├── DockerFile                    # Docker image for backend
└── .gitignore
```

---

## 🎨 Frontend (esports-platform)

### Routing Structure

The application uses Next.js App Router with route groups for logical separation:

```
/                       → Landing page (public)
/matches                → Browse all matches (public)
/signin                 → Sign in (auth layout)
/signup                 → Sign up (auth layout)
/match                  → My matches (authenticated)
/profile                → User profile (authenticated)
/wallet                 → Wallet management (authenticated)

/admin/overview         → Dashboard overview (admin)
/admin/analytics        → Platform analytics (admin)
/admin/player           → Player management (admin)
/admin/match            → Match management (admin)
/admin/deposit          → Deposit management (admin)
/admin/withdraw         → Withdrawal management (admin)
```

**Route Groups:**

- `(auth)/` — Authentication pages (sign in / sign up), using a centered auth layout
- `(authenticated)/` — Pages requiring user login (match, profile, wallet)
- `(public)/` — Public pages with navbar & footer (matches listing)
- `admin/` — Admin dashboard (requires admin role)

### Authentication & Authorization

Authentication is handled by **Better Auth**, which provides:

- **Email/Password authentication** — Standard sign in / sign up flow
- **Session management** — Server-side sessions with cookies
- **JWKS (JSON Web Key Set)** — For token verification

**Key Files:**

| File | Purpose |
|------|---------|
| `src/lib/auth.ts` | Better Auth server configuration (used by Next.js API routes) |
| `src/lib/auth-client.ts` | Better Auth client configuration (browser-side) |
| `src/lib/getsession.ts` | Server-side session retrieval helper |
| `src/lib/provider.tsx` | Session provider wrapping the app |
| `src/app/api/auth/[...all]/route.ts` | Better Auth API route handlers |

**Auth Flow:**

1. User signs in via Better Auth
2. Session is stored server-side (cookie-based)
3. Frontend checks session via `useSession()` hook from Better Auth
4. Protected routes (`(authenticated)`, `admin`) redirect unauthenticated users to `/signin`
5. Admin routes additionally verify the admin role through the backend `adminVerify` middleware

### Components

**UI Primitives (shadcn/ui):**

| Component | Purpose |
|-----------|---------|
| `Button` | Styled button with variants |
| `Input` | Form input field |
| `Label` | Form label |
| `Dialog` | Modal dialog |
| `DropdownMenu` | Dropdown menu |
| `Avatar` | User avatar display |

**Match Components:**

| Component | Purpose |
|-----------|---------|
| `MatchDetailModal` | View match details (entry fee, prize pool, format, etc.) |
| `JoinMatchModal` | Join a match (confirms entry fee deduction from wallet) |
| `PrizeDistributionModal` | Display prize breakdown for a match (1st, 2nd, 3rd, etc.) |
| `RoomCredentialsModal` | Display room details (ID, password) after joining a match |

**Admin Match Components:**

| Component | Purpose |
|-----------|---------|
| `AddRoomModal` | Add room credentials (ID, password) for a match |
| `SetResultModal` | Set match results / declare winners |
| `BookedPlayersModal` | View players who joined a match |

**Admin Player Components:**

| Component | Purpose |
|-----------|---------|
| `PlayerTable` | Data table listing all players |
| `PlayerCard` | Individual player card display |
| `PlayerFilters` | Filter/sort controls for the player list |
| `PlayerDetailModal` | Detailed player information modal |
| `StatusBadge` | Player status indicator (active/banned) |
| `DetailRow` | Label-value row for detail views |
| `index.ts` | Barrel export for player components |

**Wallet Components:**

| Component | Purpose |
|-----------|---------|
| `WalletModal` | Wallet transaction modal (deposit/withdraw) |

**Theme Components:**

| Component | Purpose |
|-----------|---------|
| `ThemeProvider` | next-themes provider for dark/light mode |
| `ThemeToggle` | Dark/light mode toggle button |
| `ThemeToaster` | Toast notification component |

**Layout Components:**

| Component | Purpose |
|-----------|---------|
| `Navbar` | Main navigation bar |
| `Footer` | Page footer |

### State Management & Data Fetching

The application uses:

- **Better Auth's `useSession()`** — For authentication state management
- **Custom API client** (`src/lib/api-client.ts`) — For backend communication
- **Server Components** — Next.js server components for initial data fetching
- **Client Components** — React client components with hooks for interactive features

---

## 🔧 Backend (esports-backend)

### API Routes

#### Admin Routes (`/api/admin/*`)

All admin routes require authentication + admin role verification (via `verifyToken` + `adminVerify` middleware).

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/api/admin/dashboard` | Dashboard stats (total users, matches, revenue) |
| `GET` | `/api/admin/analytics` | Platform analytics & metrics |
| `GET` | `/api/admin/players` | List all players with filters |
| `GET` | `/api/admin/players/:id` | Single player details |
| `PATCH` | `/api/admin/players/:id/status` | Update player status (ban/active) |
| `GET` | `/api/admin/matches` | List all matches |
| `POST` | `/api/admin/matches` | Create a new match |
| `PATCH` | `/api/admin/matches/:id/status` | Update match status |
| `POST` | `/api/admin/matches/:id/room` | Add room credentials for a match |
| `POST` | `/api/admin/matches/:id/result` | Set match winner/result |
| `GET` | `/api/admin/matches/:id/booked-players` | Get players who joined a match |
| `GET` | `/api/admin/deposits` | List deposit requests |
| `GET` | `/api/admin/withdrawals` | List withdrawal requests |
| `PATCH` | `/api/admin/deposits/:id` | Approve/reject deposit |
| `PATCH` | `/api/admin/withdrawals/:id` | Approve/reject withdrawal |

#### User Routes (`/api/user/*`)

All user routes require authentication (via `verifyToken` middleware).

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/api/user/profile` | Get user profile |
| `PATCH` | `/api/user/profile` | Update user profile |
| `GET` | `/api/user/wallet` | Get wallet balance & transactions |
| `POST` | `/api/user/wallet/deposit` | Request a deposit |
| `POST` | `/api/user/wallet/withdraw` | Request a withdrawal |
| `GET` | `/api/user/matches` | Get user's joined matches |
| `POST` | `/api/user/matches/:id/join` | Join a match (pay entry fee from wallet) |

### Middleware

**`verifyToken.ts`**

- Validates JWT tokens from incoming requests
- Extracts user ID and role from the decoded token
- Attaches user context to the request object
- Returns `401 Unauthorized` for invalid/expired tokens

**`adminVerify.ts`**

- Runs after `verifyToken`
- Checks if the authenticated user has the `admin` role
- Returns `403 Forbidden` for non-admin users

### Services & Business Logic

**`admin.service.ts`**

- Dashboard statistics aggregation (user counts, match counts, revenue)
- Player listing with filtering & pagination
- Deposit/withdrawal request management
- User status management (ban/activate)
- Platform analytics queries

**`adminmatch.service.ts`**

- Match CRUD operations
- Room credential management
- Match result / winner settlement
- Booked player management
- Prize distribution calculation (uses `prizemoneyHelper`)

**`user.service.ts`**

- User profile CRUD
- Wallet operations (balance check, deposit request, withdrawal request)
- Match joining logic (entry fee deduction from wallet, slot management)
- Transaction history

### Database

**MongoDB** with **Mongoose** ODM

**Collections (inferred from services & types):**

| Collection | Purpose |
|------------|---------|
| `users` | User accounts (name, email, role, status, wallet balance) |
| `matches` | Match details (game, format, entry fee, prize pool, slots, status, room credentials, results) |
| `deposits` | Deposit requests (amount, status, method, screenshot) |
| `withdrawals` | Withdrawal requests (amount, status, payment method) |
| `sessions` | User sessions (managed by Better Auth) |
| `accounts` | OAuth accounts (managed by Better Auth) |

---

## 🔐 Environment Variables

### Frontend (`esports-platform/.env.local`)

```env
# Better Auth
BETTER_AUTH_SECRET=your_secret_key
BETTER_AUTH_URL=http://localhost:3000

# Database (for Better Auth)
DATABASE_URL=mongodb_connection_string_for_better_auth
```

### Backend (`esports-backend/.env.local`)

```env
# Server
PORT=5000
NODE_ENV=development

# Database
DB_URI=mongodb_connection_string

# Better Auth
BETTER_AUTH_SECRET=your_secret_key
BETTER_AUTH_URL=http://localhost:3000

# JWKS
JWKS_PRIVATE_KEY=your_jwks_private_key
```

---

## 🏁 Getting Started

### Prerequisites

- **Node.js** v18+ (recommended: v20+)
- **Bun** (or npm/pnpm/yarn)
- **MongoDB** (local or Atlas)
- **Git**

### Frontend Setup

```bash
# Navigate to the frontend directory
cd esports-platform

# Install dependencies (using Bun)
bun install

# Copy environment template
cp .env.example .env.local

# Edit .env.local with your configuration, then start the dev server
bun run dev
```

The frontend will be available at `http://localhost:3000`.

### Backend Setup

```bash
# Navigate to the backend directory
cd esports-backend

# Install dependencies
npm install

# Create/edit .env.local with your configuration

# Start the development server
npm run dev
```

The backend will be available at `http://localhost:5000`.

### Running with Docker

```bash
# Build and run frontend
cd esports-platform
docker build -t esports-platform .
docker run -p 3000:3000 esports-platform

# Build and run backend
cd esports-backend
docker build -t esports-backend -f DockerFile .
docker run -p 5000:5000 esports-backend
```

---

## 🚢 Deployment

The platform can be deployed using Docker containers on any cloud provider (AWS, GCP, Azure, DigitalOcean, etc.).

**Recommended deployment architecture:**

1. **Frontend** → Vercel or Docker container on a VPS/CDN
2. **Backend** → Docker container on a VPS or cloud provider
3. **MongoDB** → MongoDB Atlas or self-hosted

---

## 🔒 Security

- **Authentication**: Better Auth with secure session cookies
- **Authorization**: Role-based (user/admin) middleware verification
- **Token Verification**: JWKS-based JWT verification
- **API Protection**: All admin routes require both token + admin role verification
- **Input Validation**: Server-side validation in the service layer
- **CORS**: Configured in Express app for the frontend origin
- **Environment Variables**: Secrets stored in `.env.local` (never committed to version control)

---

## ✨ Features

### User Features

- ✅ Browse available matches with filters
- ✅ Join matches with entry fee paid from wallet balance
- ✅ View match details (format, prize pool, available slots, etc.)
- ✅ Access room credentials after joining a match
- ✅ View prize distribution breakdown (1st, 2nd, 3rd, etc.)
- ✅ Wallet management (view balance, request deposit, request withdrawal)
- ✅ User profile management
- ✅ Track joined matches history

### Admin Features

- ✅ Dashboard with platform statistics (users, matches, revenue)
- ✅ Analytics & metrics visualization
- ✅ Player management (list, filter, view details, ban/activate)
- ✅ Match management (create matches, update status, add room credentials, set results)
- ✅ Deposit request management (approve/reject)
- ✅ Withdrawal request management (approve/reject)

---

## 📄 Scripts

### Frontend (`esports-platform/package.json`)

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "eslint"
}
```

### Backend (`esports-backend/package.json`)

```json
{
  "dev": "ts-node-dev --respawn --transpile-only src/server.ts",
  "build": "tsc",
  "start": "node dist/server.js"
}
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📝 License

This project is private and proprietary.
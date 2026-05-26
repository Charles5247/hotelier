# The HOTELIER — Hotel Management System

> Premium, full-stack hotel management platform built for African/Nigerian hoteliers.

---

## Project Overview

**The HOTELIER** is a complete hotel operations platform covering guest bookings, room management, housekeeping, POS & room service, key card access, staff management, inventory, and real-time analytics — all in one system.

---

## Key Features

| Module | Description |
|---|---|
| 🍽️ **POS Terminal** | Guest-facing (no login) and staff/admin POS — restaurant, bar, pool, room service, spa & table bookings |
| 📋 **Booking Management** | Create, confirm, check-in/out, and cancel reservations with status tracking |
| 🏨 **Room Management** | Manage all room types, statuses, pricing, and availability |
| 🔑 **Smart Key Cards** | NFC/QR digital key cards with real-time access logs |
| 🧹 **Housekeeping** | Assign, prioritize, and track housekeeping tasks in real time |
| 👥 **Guest & Staff Portals** | Role-based dashboards for guests, front-desk staff, and administrators |
| 📦 **Inventory Control** | Track hotel supplies, low-stock alerts, and usage |
| 📊 **Analytics & Reports** | Revenue, occupancy, POS, and performance reports |
| 🔔 **Real-time Notifications** | Server-Sent Events (SSE) for live updates across roles |
| 💳 **Payments** | Paystack & Flutterwave integration for Nigerian payment processing |
| 🎟️ **Coupons & Discounts** | Percentage and fixed-amount discount codes |
| 🛎️ **Services Catalog** | Admin-managed list of hotel services available via POS |
| 🤝 **Service Providers** | Manage external contractors (housekeeping, catering, spa, maintenance) |
| ✅ **KYC / Verification** | Guest identity verification workflow |

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| **Backend** | Express.js, TypeScript |
| **Database** | SQLite (via better-sqlite3) with optional PostgreSQL |
| **Auth** | JWT (JSON Web Tokens) |
| **Payments** | Paystack + Flutterwave |
| **Real-time** | Server-Sent Events (SSE) |
| **Styling** | Tailwind CSS + Playfair Display / Lora fonts |
| **Deployment** | Docker, Vercel, Render, Railway, Fly.io |

---

## UI Design System

- **Landing page & public pages**: Dark luxury theme (`#111` background, `#C9A96E` gold accent)
- **Dashboards (admin/staff/guest)**: Light cream/beige theme (`#F4EFE6` main background, `#FAF7F2` cards)
- **Sidebar**: Dark warm-brown (`#1C1814`) — visually separated from the light main content
- **Top bar**: White with subtle border — clearly separated from sidebar and content
- **Accent color**: `#C9A96E` (gold) throughout
- **Typography**: Playfair Display (headings), Lora (body)

---

## Project Structure

```
hotelier/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Landing page (dark luxury theme)
│   │   ├── pos/page.tsx                # POS Terminal (guest + admin access)
│   │   ├── auth/                       # Login & Register
│   │   ├── dashboard/
│   │   │   ├── admin/                  # Admin dashboards (20+ pages)
│   │   │   ├── staff/                  # Staff dashboards (8 pages)
│   │   │   └── guest/                  # Guest dashboards (7 pages)
│   │   ├── marketplace/page.tsx        # → redirects to /pos
│   │   ├── vendor/page.tsx             # → redirects to /pos
│   │   └── terms/, payment/, verification/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx             # Dark sidebar (role-based navigation)
│   │   │   ├── TopBar.tsx              # White top bar with notifications
│   │   │   └── DashboardLayout.tsx     # Auth-gated layout wrapper
│   │   └── ui/
│   │       ├── Badge.tsx, Button.tsx, DataTable.tsx
│   │       ├── Input.tsx, Modal.tsx, KpiCard.tsx
│   │       └── StatCard.tsx, RoomCard.tsx
│   ├── hooks/          # useAuth, useSSE, useToast
│   ├── lib/            # api.ts (axios), auth.ts, utils.ts
│   └── globals.css     # Tailwind base + cream/light theme variables
├── backend/
│   ├── src/
│   │   ├── server.ts                   # Express app entry
│   │   ├── routes/                     # 18+ REST API route handlers
│   │   ├── auth.ts                     # JWT middleware
│   │   └── lib/db.ts                   # SQLite/PostgreSQL adapter
│   └── data/                           # SQLite database files (git-ignored)
├── DATABASE_SCHEMA.sql                 # Full schema definition
├── docker-compose.yml                  # Full-stack Docker setup
└── .env.example                        # Environment variable template
```

---

## POS Terminal — `/pos`

The POS page is publicly accessible (no login required for guests):

### Guest Access (no account needed)
| Tab | Features |
|---|---|
| **Order Now** | Browse Restaurant, Bar, Room Service, Spa, Pool menus — add to cart, enter name/phone, select payment method (Cash / Card / Transfer / Room Charge), place order |
| **Book a Table** | Restaurant reservations with date, time, guest count, occasion selection |
| **Pool / Event** | Pool day pass, cabana rental, event hall bookings with event type and note |

### Staff / Admin Access
Click **🔐 Staff / Admin** on the POS page → enter PIN (demo: `1234`) to unlock:

| View | Features |
|---|---|
| **Live Orders** | View all current orders with status badges, update status (pending → in progress → completed) |
| **Walk-in Sale** | Full menu with category filter, cart management, guest details, payment method selection |
| **Table Bookings** | View all reservations, confirm or cancel individual bookings |

---

## User Roles & Portals

| Role | Login URL | Dashboard |
|---|---|---|
| **Guest** | `/auth/login?role=guest` | `/dashboard/guest` |
| **Staff / Front Desk** | `/auth/login?role=staff` | `/dashboard/staff` |
| **Admin** | `/auth/login?role=admin` | `/dashboard/admin` |

---

## Setup & Installation

### Prerequisites
- Node.js 20+
- npm 9+

### Frontend

```bash
cd hotelier
npm install
cp .env.example .env.local
# Edit .env.local: set NEXT_PUBLIC_API_URL=http://localhost:5000
npm run dev       # Development (http://localhost:3000)
npm run build     # Production build
npm run start     # Start production server
```

### Backend

```bash
cd hotelier/backend
npm install
cp ../.env.example .env
# Edit .env: set JWT_SECRET and DATABASE_URL
npm run db:migrate    # Run database migrations
npm run db:seed       # Seed initial data (optional)
npm run dev           # Development (http://localhost:5000)
npm run build         # Compile TypeScript
npm start             # Start production server
```

### Docker (Full Stack)

```bash
docker-compose up --build
# Frontend: http://localhost:3000
# Backend:  http://localhost:5000
```

---

## Environment Variables

### Frontend (`.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_NAME=The HOTELIER
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Backend (`backend/.env`)
```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your-32-char-minimum-secret-here
JWT_EXPIRES_IN=7d
DATABASE_URL=./data/hotelier.db
CORS_ORIGIN=http://localhost:3000
# Optional: SMTP, Paystack, Flutterwave keys
```

---

## API Endpoints (Backend)

| Prefix | Module |
|---|---|
| `POST /api/auth/login` | Authentication |
| `GET /api/rooms` | Room listing & management |
| `GET /api/bookings` | Booking CRUD & stats |
| `GET /api/housekeeping` | Housekeeping tasks |
| `GET /api/keycards` | Key card management |
| `GET /api/pos` | POS orders |
| `GET /api/inventory` | Inventory management |
| `GET /api/staff` | Staff management |
| `GET /api/reports` | Analytics & reports |
| `GET /api/notifications` | SSE-based notifications |
| `POST /api/payments` | Payment processing |
| `GET /api/admin/dashboard` | Admin KPI metrics |

---

## Deployment

### Vercel (Frontend)
```bash
npm run build
vercel --prod
```

### Railway / Render (Backend)
Push to connected GitHub repo — auto-deploys via `railway.json` / `render.yaml`.

### Fly.io
```bash
fly deploy  # Uses fly.toml (frontend & backend configs included)
```

---

## Changelog

### v5.5.0 (current)
- ✅ **UI Redesign**: Light cream/beige (`#FAF7F2` / `#F4EFE6`) dashboard theme replacing dark backgrounds
- ✅ **Visual Separation**: Dark sidebar (`#1C1814`) cleanly separated from white topbar and cream main content
- ✅ **POS Terminal** (`/pos`): Fully new public page — restaurant ordering, table booking, pool/event reservations, admin POS mode with live order management
- ✅ **Landing Page**: Replaced Marketplace button with "🍽️ Point of Sale" button; added POS services section
- ✅ **Marketplace Removed**: `/marketplace` and `/vendor` redirect to `/pos`; all "marketplace" terminology replaced with hotel-service logic
- ✅ **Products → Services Catalog**: Admin products page now manages hotel services (POS menu items)
- ✅ **Vendors → Service Providers**: Admin vendors page now manages internal/external hotel service contractors
- ✅ **Product Verification → Service Request Review**: Approves/rejects new service submissions from providers
- ✅ **Sidebar Updated**: "Services Catalog" and "Providers" links added to admin nav

### v5.4.0
- All dashboard pages implemented (admin, staff, guest)
- Backend API routes, migrations, seed data
- Docker, Vercel, Railway, Fly.io deployment configs
- README and git history established

---

## License

© 2025 The HOTELIER. All rights reserved.
Built with ❤️ in Nigeria.
# hotelier

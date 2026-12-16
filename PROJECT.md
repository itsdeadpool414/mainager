# mainager — 3D Cloud Multi-Business Management System

**mainager** is a mobile-first, 3D dark-navy glassmorphic management platform covering four business verticals (**Hotel PMS**, **Restaurant POS & KOT**, **Billiard & Snooker Club**, and **Gym & Fitness**) with **0% commission** direct UPI & WhatsApp workflows, bilingual **English / हिंदी** support, and **Supabase** cloud sync.

---

## Live Links & Infrastructure

- **Live Web App (Vercel)**: https://mainager-phi.vercel.app/
- **GitHub Repository**: https://github.com/itsdeadpool414/mainager
- **Supabase Project**: `https://bztaebientlnowbtlljq.supabase.co`
  - Dashboard: https://supabase.com/dashboard/project/bztaebientlnowbtlljq
- **Google Cloud OAuth Project**: `famous-palisade-517512-d6`

---

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite 6, Tailwind CSS v4, Lucide React
- **UI/UX**: Dark-navy blueprint-grid (`#0b2243`), 3D perspective & isometric floor views, interactive tilt hero showcase, high-contrast glassmorphic panels
- **Backend & Sync**: Supabase (`@supabase/supabase-js`) — Postgres, Row Level Security (RLS), Email + Google OAuth, Realtime subscriptions, Storage (`hotel-logos`, `guest-ids`), and Edge Functions
- **Offline Fallback**: Full `localStorage` persistence (`mainager_*` keys) when running in Offline Demo Mode

---

## 4 Business Verticals

### 1. Hotel PMS (26 Dashboard Routes)
- **Front Desk**: Live Room Board (with **3D Floor View** isometric toggle), 0%-commission QR/Link Booking with double-booking clash prevention, 3-Step Walk-in & Pre Check-in with returning-guest phone auto-fill, In-Room QR Portal, Room Service (`New → On the way → Done` auto-billing), Group Bookings, Owner Discount Approvals, Cash Drawer, and Housekeeping (`Cleaned → Ready`).
- **Upkeep**: Maintenance Tickets, Lost & Found Register, Amenity Stock Tracker (`+/-` with low-stock alerts).
- **Reports**: Multi-property Overview, Income/GST/Occupancy Reports, Printable & CSV-exportable Guest Register, Feedback.
- **Setup**: Bulk Room & Rate setup (`Rooms & rates`), Festival/Weekend Rate Calendar + `+15%` Smart Pricing, Menu, OTA iCal Sync, QR Codes.
- **Team & Account**: Staff roles, Daily Attendance (`P / A`) & Salary Slips, Direct UPI Payments, Branches, Custom Branding Settings (Hotel Name, Logo, GSTIN, UPI ID), Subscription.

### 2. Restaurant POS & KOT
- Live Table Board (`Free`, `Running`, `Ready`), 5% CGST+SGST billing, WhatsApp bill share, Happy Hour `10% OFF` toggle, Kitchen KOT workflow (`New → Cooking → Ready`), and Guest QR Menu ordering.

### 3. Billiard & Snooker Club
- Live ticking table timers (`Snooker 1/2`, `Pool 1/2`), mid-game player additions, cafe add-ons, fair per-player split-billing, and Owner `Payments to Confirm` queue.

### 4. Gym & Fitness
- Member Plans (`Monthly`, `Quarterly`, `Yearly`, `PT Plan`), Freeze/Renew, Gate QR Check-in (`Welcome` vs `Expired — Please Renew`), At-risk & Expired WhatsApp retention reminders, Group Batches, and Lead tracker.

---

## Project Structure

```text
mainager/
├── index.html
├── package.json
├── .env.example
├── supabase/
│   ├── schema.sql                         # 13 Postgres tables, RLS, Storage buckets & Realtime
│   └── functions/
│       ├── guest-room-portal/index.ts     # Public no-login Room QR Edge Function
│       └── public-booking/index.ts        # Public no-login QR Booking Edge Function
└── src/
    ├── App.tsx                            # Vertical router, Supabase Auth & Hotel PMS shell
    ├── index.css                          # Blueprint grid, 3D utilities & high-contrast dark theme
    ├── i18n/labels.ts                     # English / हिंदी labels
    ├── types/pms.ts                       # TypeScript interfaces
    ├── lib/
    │   ├── supabase.ts                    # Supabase client initialization
    │   └── pmsApi.ts                      # Cloud hydration, Realtime & Storage upload helpers
    ├── store/
    │   ├── seedData.ts                    # Initial demo inventory & sample records
    │   └── usePmsStore.ts                 # Unified state store (Supabase + localStorage fallback)
    └── components/
        ├── LandingPage.tsx                # 4-business switcher, 3D tilt showcase & Notification Bell
        ├── AuthScreen.tsx                 # Email/Password + Google OAuth + Offline Demo Mode
        ├── SidebarLayout.tsx              # Collapsible 26-route sidebar, language toggle & Sign out
        ├── RoomsBoardModule.tsx           # Live Room Board (Grid + 3D Isometric) & Rate Calendar
        ├── RoomsSetupModule.tsx           # Bulk room range & category setup
        ├── BookingModule.tsx              # 0%-commission QR/Link booking & UPI pay links
        ├── CheckInModule.tsx              # Pre check-in, 3-step walk-in & phone auto-fill
        ├── RoomQrModule.tsx               # In-room QR guest portal preview
        ├── RoomServiceModule.tsx          # Staff service queue with auto-folio billing
        ├── HousekeepingModule.tsx         # Cleaning queue, stock, maintenance & lost/found
        ├── BillingModule.tsx              # Combined GST invoice, discount request & WhatsApp bill
        ├── OwnerControlModule.tsx         # KPIs, discount approvals, role access & CSV register
        ├── StaffModule.tsx                # Attendance (P/A) & salary slip calculator
        ├── ExtraDashboardViews.tsx        # Groups, Cash drawer, Overview, Feedback, Menu, OTA, Settings
        ├── RestaurantDashboard.tsx        # Live Restaurant POS & KOT app
        ├── BilliardDashboard.tsx          # Live Billiard timer & split-bill app
        └── GymDashboard.tsx               # Live Gym members & gate QR app
```

---

## Local Development & Deployment

### 1. Install & Run Locally
```bash
npm install
cp .env.example .env   # Fill VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm run dev
```

### 2. Production Build
```bash
npm run build
```

### 3. Supabase Setup
1. Run `supabase/schema.sql` in your Supabase SQL Editor.
2. Under **Authentication → URL Configuration**, set **Site URL** and **Redirect URLs** to your deployed domain (`https://mainager-phi.vercel.app/**`).
3. Under **Authentication → Providers**, enable **Email** and **Google** (with your Google OAuth Client ID & Secret).

### 4. Vercel Deployment
- Connect the GitHub repository (`itsdeadpool414/mainager`, branch `main`).
- Framework Preset: **Vite** · Build Command: `npm run build` · Output Directory: `dist`.
- Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in **Project Settings → Environment Variables**.

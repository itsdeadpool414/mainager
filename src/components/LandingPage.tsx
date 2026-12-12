import React, { useState } from 'react';
import {
  ArrowRight,
  BedDouble,
  CheckCircle2,
  CircleDot,
  Dumbbell,
  MessageCircle,
  Play,
  QrCode,
  ShieldCheck,
  UtensilsCrossed,
} from 'lucide-react';
import { HotelProfile } from '../types/pms';

export type BusinessVertical = 'restaurant' | 'hotel' | 'billiard' | 'gym';

interface LandingPageProps {
  hotelProfile: HotelProfile;
  onEnterDashboard: (vertical: BusinessVertical) => void;
}

const VERTICALS: Record<
  BusinessVertical,
  {
    label: string;
    badge: string;
    headline: string;
    subcopy: string;
    cta: string;
    icon: typeof BedDouble;
    previewTitle: string;
    highlights: string[];
    tiles: { title: string; meta: string; status: string; color: string }[];
  }
> = {
  restaurant: {
    label: 'Restaurant',
    badge: 'QR MENU · KOT · BILLING',
    headline: 'Table QR ordering, instant KOT & GST billing on your phone.',
    subcopy:
      'Guests scan the table QR to order directly—no app download. Send KOT to kitchen, split bills, and track daily cash & UPI.',
    cta: 'Explore Hotel & POS Demo',
    icon: UtensilsCrossed,
    previewTitle: 'TABLE BOARD · LIVE',
    highlights: ['QR Menu Ordering', 'Kitchen KOT Sync', '0% Commission'],
    tiles: [
      { title: 'Table 01 · Family', meta: '₹1,420 · 4 items', status: 'Running', color: 'bg-blue-500/20 text-blue-200 border-blue-400/30' },
      { title: 'Table 02', meta: 'Ready to seat', status: 'Free', color: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30' },
      { title: 'Table 03 · KOT #18', meta: '2× Masala Chai', status: 'Preparing', color: 'bg-amber-500/20 text-amber-200 border-amber-400/30' },
      { title: 'Table 04 · Parcel', meta: '₹680 · UPI Paid', status: 'Settled', color: 'bg-indigo-500/20 text-indigo-200 border-indigo-400/30' },
    ],
  },
  hotel: {
    label: 'Hotel',
    badge: '1 SYSTEM, POORA HOTEL AAPKE PHONE PAR',
    headline: 'Booking se bill tak — 0% commission, 24×7 online.',
    subcopy:
      'QR & link bookings, 3-step check-in, in-room QR service, housekeeping, GST billing with WhatsApp links, and owner discount approvals.',
    cta: 'Open Hotel PMS Dashboard',
    icon: BedDouble,
    previewTitle: 'ROOM BOARD · LIVE (70%)',
    highlights: ['0% Commission QR Booking', 'Auto CGST + SGST Bill', '1st Month FREE'],
    tiles: [
      { title: '101 · Rahul Sharma', meta: 'Out: Today · ₹4,775 due', status: 'Occupied', color: 'bg-blue-500/20 text-blue-200 border-blue-400/30' },
      { title: '102 · Standard', meta: '₹1,800 / night', status: 'Available', color: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30' },
      { title: '103 · Turnover', meta: 'Check-out done', status: 'Cleaning', color: 'bg-amber-500/20 text-amber-200 border-amber-400/30' },
      { title: '203 · Deluxe', meta: 'AC check', status: 'Repair', color: 'bg-rose-500/20 text-rose-200 border-rose-400/30' },
    ],
  },
  billiard: {
    label: 'Billiard',
    badge: 'TABLE TIMER · CUE & CAFE BILLING',
    headline: 'Auto table timers, per-minute billing & snack orders in one tap.',
    subcopy:
      'Start/pause snooker & pool tables from your phone, add cold drinks or snacks to the table tab, and settle via direct UPI.',
    cta: 'Open PMS Dashboard',
    icon: CircleDot,
    previewTitle: 'POOL & SNOOKER · LIVE',
    highlights: ['Per-Minute Timer', 'Cafe Add-ons', 'Member Wallet'],
    tiles: [
      { title: 'Snooker 1 · Aarav', meta: '48 mins · ₹240', status: 'Playing', color: 'bg-blue-500/20 text-blue-200 border-blue-400/30' },
      { title: 'Pool 2 · 8-Ball', meta: '₹180 / hr', status: 'Free', color: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30' },
      { title: 'Pool 3 · Kabir', meta: '1h 12m + 2 Chai', status: 'Playing', color: 'bg-blue-500/20 text-blue-200 border-blue-400/30' },
      { title: 'Snooker 4', meta: 'Cloth brush', status: 'Hold', color: 'bg-amber-500/20 text-amber-200 border-amber-400/30' },
    ],
  },
  gym: {
    label: 'Gym',
    badge: 'MEMBERSHIP · ATTENDANCE · RENEWALS',
    headline: 'Track gym memberships, QR check-ins & WhatsApp fee reminders.',
    subcopy:
      'Manage monthly/yearly plans, trainer attendance, PT sessions, and send 1-tap WhatsApp renewal reminders before plans expire.',
    cta: 'Open PMS Dashboard',
    icon: Dumbbell,
    previewTitle: 'MEMBER CHECK-IN · LIVE',
    highlights: ['QR Attendance', 'Expiry Alerts', 'Trainer Payroll'],
    tiles: [
      { title: 'Rohan · Yearly', meta: 'Checked in 6:30 AM', status: 'Active', color: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30' },
      { title: 'Neha · Quarterly', meta: 'Expires in 3 days', status: 'Due Soon', color: 'bg-amber-500/20 text-amber-200 border-amber-400/30' },
      { title: 'Vikram · PT Plan', meta: '12 sessions left', status: 'Active', color: 'bg-blue-500/20 text-blue-200 border-blue-400/30' },
      { title: 'Karan · Monthly', meta: 'Expired yesterday', status: 'Overdue', color: 'bg-rose-500/20 text-rose-200 border-rose-400/30' },
    ],
  },
};

export const LandingPage: React.FC<LandingPageProps> = ({ hotelProfile, onEnterDashboard }) => {
  const [vertical, setVertical] = useState<BusinessVertical>('hotel');
  const [tilt, setTilt] = useState({ rx: 6, ry: -8 });
  const current = VERTICALS[vertical];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: Math.round(-y * 16), ry: Math.round(x * 18) });
  };

  return (
    <div className="min-h-screen bg-[#f0f7ff] text-[#0b2243]">
      {/* Sticky Navy Header */}
      <header className="sticky top-0 z-30 border-b border-blue-900/50 bg-[#0b2243]/95 text-white backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="font-display text-xl font-extrabold tracking-tight">
              AADANT<span className="text-[#3b82f6]">28</span>
            </span>
            <span className="hidden rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-blue-200 sm:inline-block">
              {hotelProfile.name}
            </span>
          </div>

          <nav className="hidden items-center gap-6 text-xs font-semibold text-blue-100 md:flex">
            {(['restaurant', 'hotel', 'billiard', 'gym'] as BusinessVertical[]).map((v) => (
              <button
                key={v}
                onClick={() => setVertical(v)}
                className={`transition hover:text-white ${
                  vertical === v ? 'text-white underline underline-offset-4' : ''
                }`}
              >
                For {VERTICALS[v].label}s
              </button>
            ))}
            <a href="#pricing" className="hover:text-white">
              Pricing
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onEnterDashboard(vertical)}
              className="rounded-xl border border-white/20 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-white/10"
            >
              Log in
            </button>
            <button
              onClick={() => onEnterDashboard(vertical)}
              className="rounded-xl bg-[#1E6FD9] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#1558B0]"
            >
              Open {current.label} App
            </button>
          </div>
        </div>
      </header>

      {/* Blueprint Grid Hero + 4-Option Switcher */}
      <section className="blueprint-grid px-4 pb-14 pt-8 text-white">
        <div className="mx-auto max-w-6xl">
          {/* 4-Option Business Switcher (2x2 mobile, 4-col desktop) */}
          <div className="mx-auto grid max-w-2xl grid-cols-2 gap-2.5 rounded-2xl border border-white/10 bg-white/5 p-2 sm:grid-cols-4">
            {(['restaurant', 'hotel', 'billiard', 'gym'] as BusinessVertical[]).map((key) => {
              const item = VERTICALS[key];
              const Icon = item.icon;
              const active = vertical === key;
              return (
                <button
                  key={key}
                  onClick={() => setVertical(key)}
                  className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                    active
                      ? 'bg-[#1E6FD9] text-white shadow-md'
                      : 'text-blue-200 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Split Hero */}
          <div className="mt-10 grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/30 bg-blue-500/15 px-3 py-1 font-mono text-[11px] font-bold text-blue-200">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                {current.badge}
              </span>
              <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
                {current.headline}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-blue-100">{current.subcopy}</p>

              <div className="mt-5 flex flex-wrap gap-2">
                {current.highlights.map((h) => (
                  <span
                    key={h}
                    className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-semibold text-blue-100"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> {h}
                  </span>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={() => onEnterDashboard(vertical)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#1E6FD9] px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-[#1558B0]"
                >
                  Open {current.label} Dashboard <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href="https://youtu.be/auZ3pS38_TY"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-sm font-bold text-white hover:bg-white/10"
                >
                  <Play className="h-4 w-4 fill-white" /> Watch Hindi Tour
                </a>
              </div>
            </div>

            {/* Live 3D Spatial Preview Card */}
            <div
              className="perspective-1200 lg:col-span-6"
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setTilt({ rx: 6, ry: -8 })}
            >
              <div
                style={{
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                  transition: 'transform 0.18s ease-out',
                }}
                className="preserve-3d relative rounded-3xl border border-blue-400/25 bg-gradient-to-br from-[#0f2e57]/95 via-[#0a1d3a]/95 to-[#061224]/95 p-5 shadow-[0_30px_70px_-15px_rgba(0,0,0,0.6)]"
              >
                {/* Floating 3D HUD Pill */}
                <div className="animate-float-3d pointer-events-none absolute -right-3 -top-4 hidden rounded-2xl border border-emerald-400/40 bg-emerald-500/90 px-3.5 py-2 text-[11px] font-extrabold text-white shadow-xl backdrop-blur sm:block">
                  0% Commission · Live 3D
                </div>

                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="font-mono text-xs font-bold text-blue-300">
                    {current.previewTitle}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                    <QrCode className="h-3 w-3" /> 0% Commission
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  {current.tiles.map((tile) => (
                    <div
                      key={tile.title}
                      className={`rounded-2xl border p-3.5 shadow-lg transition hover:-translate-y-1 ${tile.color}`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-xs font-bold text-white">{tile.title}</span>
                        <span className="rounded bg-black/25 px-1.5 py-0.5 text-[10px] font-bold">
                          {tile.status}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[11px] opacity-90">{tile.meta}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs">
                  <span className="text-blue-200">
                    Ready to manage <strong className="text-white">{hotelProfile.name}</strong>?
                  </span>
                  <button
                    onClick={() => onEnterDashboard(vertical)}
                    className="font-bold text-blue-300 hover:text-white"
                  >
                    Launch App →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing & Trial Strip */}
      <section id="pricing" className="mx-auto max-w-6xl px-4 py-12">
        <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                PEHLA MAHINA FREE · KOI CARD NAHI
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-[#0b2243]">
                Simple Pricing — ₹999/month or ₹7,999/year
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                All 26 hotel modules included. Direct UPI &amp; WhatsApp links with 0% commission.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={`https://wa.me/91${hotelProfile.phone || '9057703502'}?text=HOTEL`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" /> WhatsApp: 90577 03502
              </a>
              <button
                onClick={() => onEnterDashboard(vertical)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0b2243] px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
              >
                Open {current.label} App <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

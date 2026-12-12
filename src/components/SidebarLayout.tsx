import React, { useState } from 'react';
import {
  BedDouble,
  Bell,
  BellRing,
  Building2,
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  FileSpreadsheet,
  GitBranch,
  KeyRound,
  Link2,
  LogOut,
  Menu,
  MessageSquareHeart,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  Plus,
  QrCode,
  ReceiptIndianRupee,
  RotateCcw,
  SearchCheck,
  Settings,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  UtensilsCrossed,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import { ActiveTab, HotelProfile, Language, UserRole } from '../types/pms';
import { supabase } from '../lib/supabase';

interface SidebarLayoutProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  role: UserRole;
  hotelProfile: HotelProfile;
  onResetDemo: () => void;
  onGoHome?: () => void;
  onSignOut?: () => void;
  badges: {
    services: number;
    cleaning: number;
    approvals: number;
  };
  children: React.ReactNode;
}

interface NavItem {
  id: ActiveTab;
  label: string;
  hiLabel: string;
  icon: typeof BedDouble;
  tint: string;
  badge?: number;
}

export const SidebarLayout: React.FC<SidebarLayoutProps> = ({
  activeTab,
  onSelectTab,
  lang,
  onChangeLang,
  role,
  hotelProfile,
  onResetDemo,
  onGoHome,
  onSignOut,
  badges,
  children,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);

  const sections: { title: string; items: NavItem[] }[] = [
    {
      title: 'FRONT DESK',
      items: [
        { id: 'board', label: 'Room board', hiLabel: 'रूम बोर्ड', icon: BedDouble, tint: 'bg-blue-50 text-blue-600' },
        { id: 'bookings', label: 'Bookings', hiLabel: 'बुकिंग्स', icon: CalendarDays, tint: 'bg-indigo-50 text-indigo-600' },
        { id: 'bills', label: 'Bills', hiLabel: 'बिल और पेमेंट', icon: ReceiptIndianRupee, tint: 'bg-emerald-50 text-emerald-600' },
        { id: 'service', label: 'Room service', hiLabel: 'रूम सर्विस', icon: BellRing, tint: 'bg-amber-50 text-amber-600', badge: badges.services },
        { id: 'groups', label: 'Group bookings', hiLabel: 'ग्रुप बुकिंग', icon: Users, tint: 'bg-violet-50 text-violet-600' },
        { id: 'approvals', label: 'Approvals', hiLabel: 'अप्रूवल्स', icon: ShieldCheck, tint: 'bg-rose-50 text-rose-600', badge: badges.approvals },
        { id: 'cash', label: 'Cash drawer', hiLabel: 'कैश ड्रॉअर', icon: Wallet, tint: 'bg-teal-50 text-teal-600' },
        { id: 'housekeeping', label: 'Housekeeping', hiLabel: 'हाउसकीपिंग', icon: Sparkles, tint: 'bg-lime-50 text-lime-700', badge: badges.cleaning },
      ],
    },
    {
      title: 'UPKEEP',
      items: [
        { id: 'maintenance', label: 'Maintenance', hiLabel: 'मरम्मत', icon: Wrench, tint: 'bg-rose-50 text-rose-600' },
        { id: 'lost_found', label: 'Lost & found', hiLabel: 'खोया-पाया', icon: SearchCheck, tint: 'bg-amber-50 text-amber-600' },
        { id: 'stock', label: 'Stock', hiLabel: 'स्टॉक', icon: Package, tint: 'bg-blue-50 text-blue-600' },
      ],
    },
    {
      title: 'REPORTS',
      items: [
        { id: 'overview', label: 'All properties', hiLabel: 'सभी प्रॉपर्टी', icon: Building2, tint: 'bg-indigo-50 text-indigo-600' },
        { id: 'reports', label: 'Reports', hiLabel: 'रिपोर्ट्स', icon: TrendingUp, tint: 'bg-emerald-50 text-emerald-600' },
        { id: 'register', label: 'Guest register', hiLabel: 'गेस्ट रजिस्टर', icon: ClipboardList, tint: 'bg-teal-50 text-teal-600' },
        { id: 'feedback', label: 'Feedback', hiLabel: 'फीडबैक', icon: MessageSquareHeart, tint: 'bg-pink-50 text-pink-600' },
      ],
    },
    {
      title: 'SETUP',
      items: [
        { id: 'rooms', label: 'Rooms & rates', hiLabel: 'कमरे और रेट', icon: BedDouble, tint: 'bg-blue-50 text-blue-600' },
        { id: 'rates', label: 'Rate calendar', hiLabel: 'रेट कैलेंडर', icon: CalendarRange, tint: 'bg-violet-50 text-violet-600' },
        { id: 'menu', label: 'Menu', hiLabel: 'मेनू', icon: UtensilsCrossed, tint: 'bg-amber-50 text-amber-600' },
        { id: 'channels', label: 'OTA sync', hiLabel: 'OTA सिंक', icon: Link2, tint: 'bg-teal-50 text-teal-600' },
        { id: 'qr_codes', label: 'QR codes', hiLabel: 'QR कोड्स', icon: QrCode, tint: 'bg-indigo-50 text-indigo-600' },
      ],
    },
    {
      title: 'TEAM',
      items: [
        { id: 'staff', label: 'Staff', hiLabel: 'स्टाफ', icon: UserCheck, tint: 'bg-blue-50 text-blue-600' },
        { id: 'hr', label: 'Attendance & Salary', hiLabel: 'हाज़िरी और सैलरी', icon: FileSpreadsheet, tint: 'bg-emerald-50 text-emerald-600' },
      ],
    },
    {
      title: 'ACCOUNT',
      items: [
        { id: 'payments', label: 'Payments', hiLabel: 'पेमेंट्स', icon: CreditCard, tint: 'bg-emerald-50 text-emerald-600' },
        { id: 'branches', label: 'Branches', hiLabel: 'ब्रांच', icon: GitBranch, tint: 'bg-violet-50 text-violet-600' },
        { id: 'settings', label: 'Settings', hiLabel: 'सेटिंग्स', icon: Settings, tint: 'bg-slate-100 text-slate-700' },
        { id: 'subscribe', label: 'Subscription', hiLabel: 'सब्सक्रिप्शन', icon: CheckCircle2, tint: 'bg-blue-50 text-blue-600' },
      ],
    },
  ];

  const handleNavClick = (tab: ActiveTab) => {
    onSelectTab(tab);
    setMobileOpen(false);
  };

  const sidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-white">
      {/* Brand Header */}
      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3.5">
        <button
          onClick={() => (onGoHome ? onGoHome() : handleNavClick('board'))}
          title="Back to 4-Business Home"
          className="flex items-center gap-2 text-left"
        >
          <span className="font-display text-lg font-extrabold tracking-tight text-gray-900">
            {collapsed && !isMobile ? (
              <span className="text-[#1E6FD9]">28</span>
            ) : (
              <>
                main<span className="text-[#3b82f6]">ager</span>
              </>
            )}
          </span>
        </button>

        {isMobile ? (
          <button
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button
            onClick={() => setCollapsed(!collapsed)}
            aria-label="Collapse sidebar"
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      {/* Property Switcher + New Booking CTA */}
      {(!collapsed || isMobile) && (
        <div className="space-y-2.5 border-b border-gray-100 p-3.5">
          <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-[#F8FAFC] p-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              {hotelProfile.logoDataUrl ? (
                <img
                  src={hotelProfile.logoDataUrl}
                  alt={hotelProfile.name}
                  className="h-9 w-9 shrink-0 rounded-lg object-cover border border-gray-200"
                />
              ) : (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 font-bold text-amber-800">
                  {hotelProfile.name
                    .split(' ')
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-gray-900">
                  {hotelProfile.name}, {hotelProfile.city}
                </p>
                <button
                  onClick={() => handleNavClick('settings')}
                  className="text-[11px] font-semibold text-[#1E6FD9] hover:underline"
                >
                  {hotelProfile.logoDataUrl ? 'Edit branding' : 'Add logo'}
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={() => handleNavClick('bookings')}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#1E6FD9] py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#1558B0]"
          >
            New Booking <Plus className="h-4 w-4" />
          </button>

          <button
            onClick={() => setVideoOpen(true)}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50/60 py-2 text-xs font-bold text-red-600 transition hover:bg-red-100/70"
          >
            <Play className="h-3.5 w-3.5 fill-red-600" /> Training video
          </button>
        </div>
      )}

      {/* Scrollable Navigation Groups */}
      <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-3">
        {sections.map((sec) => (
          <div key={sec.title}>
            {(!collapsed || isMobile) && (
              <p className="mb-1.5 px-2 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                {sec.title}
              </p>
            )}
            <div className="space-y-0.5">
              {sec.items.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    title={item.label}
                    className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-sm transition ${
                      active
                        ? 'bg-[#1E6FD9] font-semibold text-white shadow-sm'
                        : 'text-blue-100 hover:bg-blue-500/20 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                          active ? 'bg-white/20 text-white' : 'bg-white/10 text-blue-300'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      {(!collapsed || isMobile) && (
                        <span className="truncate text-[13px]">
                          {lang === 'hi' ? item.hiLabel : item.label}
                        </span>
                      )}
                    </span>
                    {(!collapsed || isMobile) && item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                          active ? 'bg-white text-[#0F2E57]' : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Language Toggle & User Footer */}
      {(!collapsed || isMobile) && (
        <div className="border-t border-gray-100 p-3 space-y-2.5">
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">
              Dashboard language
            </p>
            <div className="grid grid-cols-2 rounded-xl bg-gray-100 p-1">
              <button
                onClick={() => onChangeLang('en')}
                className={`rounded-lg py-1 text-xs font-bold transition ${
                  lang === 'en' ? 'bg-[#1E6FD9] text-white shadow-xs' : 'text-blue-200'
                }`}
              >
                English
              </button>
              <button
                onClick={() => onChangeLang('hi')}
                className={`rounded-lg py-1 text-xs font-bold transition ${
                  lang === 'hi' ? 'bg-[#1E6FD9] text-white shadow-xs' : 'text-blue-200'
                }`}
              >
                हिंदी
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-[#F8FAFC] p-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0F2E57] text-xs font-bold text-white">
                OP
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-gray-900">Hotel Owner</p>
                <span className="inline-block rounded bg-blue-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#1E6FD9]">
                  {role.replace('_', ' ')}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={onResetDemo}
                title="Reset Demo Data"
                className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => handleNavClick('settings')}
                title="Change password"
                className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-200"
              >
                <KeyRound className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => {
                  if (supabase) {
                    void supabase.auth.signOut();
                  }
                  if (onSignOut) {
                    onSignOut();
                  } else {
                    handleNavClick('subscribe');
                  }
                }}
                title="Sign out"
                className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="hero-3d-shell min-h-screen">
      {/* Mobile Top Bar */}
      <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-2.5 md:hidden">
        <button
          onClick={() => handleNavClick('board')}
          className="font-display text-lg font-extrabold tracking-tight text-gray-900"
        >
          main<span className="text-[#3b82f6]">ager</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setVideoOpen(true)}
            className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600"
          >
            <Play className="h-3 w-3 fill-red-600" /> Training video
          </button>
          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="rounded-lg border border-gray-200 p-2 text-gray-700"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 h-full w-72 max-w-[85vw] shadow-xl">
            {sidebarContent(true)}
          </div>
        </div>
      )}

      {/* Desktop Fixed Sidebar */}
      <aside
        className={`no-print fixed left-0 top-0 z-30 hidden h-screen border-r border-gray-200 bg-white transition-all md:block ${
          collapsed ? 'w-20' : 'w-[17rem]'
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Main Content Canvas */}
      <main
        className={`min-w-0 p-4 pb-24 transition-all md:p-6 ${
          collapsed ? 'md:ml-20' : 'md:ml-[17rem]'
        }`}
      >
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>

      {/* Floating Sound Alerts Pill */}
      <button
        onClick={() => setSoundOn(!soundOn)}
        className={`no-print fixed bottom-4 right-4 z-40 inline-flex h-11 items-center gap-2 rounded-full px-4 text-xs font-bold text-white shadow-lg transition ${
          soundOn ? 'bg-emerald-600' : 'bg-[#0F2E57] animate-pulse'
        }`}
      >
        <Bell className="h-4 w-4" />
        {soundOn ? 'Sound alerts ON' : 'Turn on sound alerts'}
      </button>

      {/* Training Video Modal */}
      {videoOpen && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900">
                mainager Quick Walkthrough
              </h3>
              <button
                onClick={() => setVideoOpen(false)}
                className="rounded-lg p-1 text-gray-500 hover:bg-gray-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-xs text-gray-600">
              1 system, poora hotel aapke phone par — Booking se bill tak, 0% commission, 24×7
              online.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setVideoOpen(false)}
                className="rounded-xl bg-[#1E6FD9] px-4 py-2 text-xs font-bold text-white hover:bg-[#1558B0]"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

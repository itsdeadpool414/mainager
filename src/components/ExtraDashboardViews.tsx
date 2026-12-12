import React, { useEffect, useState } from 'react';
import {
  Building2,
  Camera,
  Check,
  CheckCircle2,
  CreditCard,
  Database,
  GitBranch,
  Link2,
  Plus,
  RefreshCw,
  Settings,
  Star,
  Users,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react';
import { HotelProfile } from '../types/pms';
import { isSupabaseConfigured } from '../lib/supabase';

function usePersistedState<T>(key: string, initial: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [val, setVal] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // ignore
    }
  }, [key, val]);
  return [val, setVal];
}

export const GroupBookingsView: React.FC = () => {
  const [groups, setGroups] = usePersistedState('pms_groups_v1', [
    {
      id: 'grp-1',
      title: 'Jaipur Textiles Corporate Meet',
      gstin: '08AAACJ1234F1Z5',
      rooms: '202, 204, 206',
      dates: '12 Dec – 14 Dec 2026',
      total: 14400,
    },
  ]);
  const [name, setName] = useState('');
  const [gstin, setGstin] = useState('');

  const addGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setGroups([
      {
        id: `grp-${Date.now()}`,
        title: name.trim(),
        gstin: gstin.trim() || 'Unregistered',
        rooms: '102, 106',
        dates: '15 Dec – 17 Dec 2026',
        total: 7200,
      },
      ...groups,
    ]);
    setName('');
    setGstin('');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Group bookings</h1>
        <p className="text-sm text-gray-500">
          Many rooms in one booking — weddings, tours, companies. One GST bill in the company&apos;s
          name.
        </p>
      </div>

      <form
        onSubmit={addGroup}
        className="flex flex-wrap gap-2.5 rounded-2xl border border-gray-200 bg-white p-4"
      >
        <input
          type="text"
          placeholder="Group / Company name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="min-w-[180px] flex-1 rounded-xl border border-gray-200 px-3 py-2 text-sm"
        />
        <input
          type="text"
          placeholder="Company GSTIN (optional)"
          value={gstin}
          onChange={(e) => setGstin(e.target.value)}
          className="w-48 rounded-xl border border-gray-200 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E6FD9] px-4 py-2 text-xs font-bold text-white hover:bg-[#1558B0]"
        >
          <Plus className="h-4 w-4" /> New group booking
        </button>
      </form>

      <div className="space-y-3">
        {groups.map((g) => (
          <div
            key={g.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-4"
          >
            <div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#1E6FD9]" />
                <h3 className="text-sm font-bold text-gray-900">{g.title}</h3>
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Rooms: {g.rooms} · {g.dates} · GSTIN: {g.gstin}
              </p>
            </div>
            <span className="rounded-xl bg-blue-50 px-3 py-1.5 text-sm font-extrabold text-[#0F2E57]">
              ₹{g.total.toLocaleString('en-IN')}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const CashDrawerView: React.FC = () => {
  const [openingCash, setOpeningCash] = usePersistedState('pms_cash_opening_v1', '5000');
  const [shiftActive, setShiftActive] = usePersistedState('pms_cash_active_v1', true);
  const [pastShifts, setPastShifts] = usePersistedState('pms_cash_shifts_v1', [
    { id: 'sh-1', staff: 'Sunita', date: '11 Dec 2026', opened: 5000, closed: 18400 },
  ]);

  const closeShift = () => {
    setPastShifts([
      {
        id: `sh-${Date.now()}`,
        staff: 'Current Shift',
        date: '12 Dec 2026',
        opened: Number(openingCash) || 0,
        closed: (Number(openingCash) || 0) + 12400,
      },
      ...pastShifts,
    ]);
    setShiftActive(false);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Cash drawer</h1>
        <p className="text-sm text-gray-500">Track shift-by-shift cash in the reception drawer.</p>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5">
        <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
          <Wallet className="h-4 w-4 text-[#1E6FD9]" />
          {shiftActive ? 'Active shift' : 'Start shift'}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <input
            type="number"
            value={openingCash}
            onChange={(e) => setOpeningCash(e.target.value)}
            placeholder="Cash in the drawer now (₹)"
            className="w-56 rounded-xl border border-gray-200 px-3 py-2 text-sm"
          />
          {shiftActive ? (
            <button
              onClick={closeShift}
              className="rounded-xl bg-[#0F2E57] px-4 py-2 text-xs font-bold text-white"
            >
              Close Shift & Reconcile
            </button>
          ) : (
            <button
              onClick={() => setShiftActive(true)}
              className="rounded-xl bg-[#1E6FD9] px-4 py-2 text-xs font-bold text-white"
            >
              Start shift
            </button>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5">
        <h3 className="text-sm font-bold text-gray-900">Past shifts</h3>
        <div className="mt-3 space-y-2">
          {pastShifts.map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between rounded-xl border border-gray-100 bg-[#F8FAFC] px-4 py-2.5 text-xs"
            >
              <span className="font-semibold text-gray-900">
                {s.staff} · {s.date}
              </span>
              <span className="text-gray-600">
                Opened ₹{s.opened} → Closed <strong>₹{s.closed}</strong>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const AllPropertiesView: React.FC<{
  occupiedCount: number;
  totalRooms: number;
  occupancyPct: number;
  todayIncome: number;
  monthIncome: number;
}> = ({ occupiedCount, totalRooms, occupancyPct, todayIncome, monthIncome }) => (
  <div className="space-y-5">
    <div>
      <h1 className="text-2xl font-bold text-gray-900">All properties</h1>
      <p className="text-sm text-gray-500">Multi-property live overview across your hotels.</p>
    </div>

    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="rounded-2xl border border-gray-200 bg-white p-4">
        <p className="text-xs text-gray-500">Rooms occupied</p>
        <p className="mt-1 text-2xl font-bold text-gray-900">
          {occupiedCount}/{totalRooms} · {occupancyPct}%
        </p>
      </div>
      <div className="rounded-2xl border border-gray-200 bg-white p-4">
        <p className="text-xs text-gray-500">Income today</p>
        <p className="mt-1 text-2xl font-bold text-gray-900">
          ₹{todayIncome.toLocaleString('en-IN')}
        </p>
      </div>
      <div className="rounded-2xl border border-gray-200 bg-white p-4">
        <p className="text-xs text-gray-500">Income this month</p>
        <p className="mt-1 text-2xl font-bold text-gray-900">
          ₹{(monthIncome / 100000).toFixed(2)}L
        </p>
      </div>
      <div className="rounded-2xl border border-gray-200 bg-white p-4">
        <p className="text-xs text-gray-500">Today</p>
        <p className="mt-1 text-2xl font-bold text-emerald-600">Active</p>
      </div>
    </div>

    <div className="rounded-2xl border border-gray-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Building2 className="h-5 w-5 text-[#1E6FD9]" />
          <div>
            <h3 className="text-base font-bold text-gray-900">Hotel Nexa, Jaipur (Main Property)</h3>
            <p className="text-xs text-gray-500">
              Occupied {occupiedCount}/{totalRooms} ({occupancyPct}%)
            </p>
          </div>
        </div>
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
          Open now
        </span>
      </div>
    </div>
  </div>
);

export const FeedbackView: React.FC = () => (
  <div className="space-y-5">
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Feedback</h1>
      <p className="text-sm text-gray-500">Guest ratings & automated Google review requests.</p>
    </div>

    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-2xl border border-gray-200 bg-white p-5">
        <p className="text-xs font-semibold text-gray-500">Average (90 days)</p>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-3xl font-extrabold text-gray-900">4.7</span>
          <span className="text-sm text-gray-500">/ 5 · 48 ratings</span>
        </div>
        <div className="mt-4 space-y-1.5 text-xs">
          {[
            { stars: 5, pct: 78 },
            { stars: 4, pct: 16 },
            { stars: 3, pct: 4 },
            { stars: 2, pct: 2 },
            { stars: 1, pct: 0 },
          ].map((row) => (
            <div key={row.stars} className="flex items-center gap-2">
              <span className="flex w-8 items-center gap-0.5 font-semibold">
                {row.stars} <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              </span>
              <div className="h-2 flex-1 rounded-full bg-gray-100">
                <div className="h-2 rounded-full bg-amber-400" style={{ width: `${row.pct}%` }} />
              </div>
              <span className="w-8 text-right text-gray-500">{row.pct}%</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 space-y-3">
        <h3 className="text-sm font-bold text-gray-900">Recent Guest Reviews</h3>
        <div className="rounded-xl bg-[#F8FAFC] p-3 text-xs">
          <p className="font-bold text-gray-900">Rahul Sharma · Room 101 · 5★</p>
          <p className="mt-1 text-gray-600">
            &ldquo;Super fast QR check-in and hot masala chai in 5 mins!&rdquo;
          </p>
        </div>
        <div className="rounded-xl bg-[#F8FAFC] p-3 text-xs">
          <p className="font-bold text-gray-900">Meena Verma · Room 104 · 5★</p>
          <p className="mt-1 text-gray-600">
            &ldquo;Clean rooms and instant WhatsApp GST bill at checkout.&rdquo;
          </p>
        </div>
      </div>
    </div>
  </div>
);

export const MenuView: React.FC = () => {
  const [categories, setCategories] = usePersistedState('pms_menu_v1', [
    { name: 'Beverages', items: ['Masala Chai — ₹60', 'Cold Coffee — ₹110', 'Mineral Water — ₹30'] },
    { name: 'Main Course', items: ['Veg Thali — ₹240', 'Paneer Butter Masala + 2 Naan — ₹320'] },
  ]);
  const [newCat, setNewCat] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCat.trim()) return;
    setCategories([...categories, { name: newCat.trim(), items: [] }]);
    setNewCat('');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Menu</h1>
        <p className="text-sm text-gray-500">
          In-room QR food & beverage menu synced directly to Room Service and Guest Bills.
        </p>
      </div>

      <form onSubmit={handleAdd} className="flex gap-2 rounded-2xl border border-gray-200 bg-white p-4">
        <input
          type="text"
          placeholder="Add Category (e.g. Starters, Drinks)"
          value={newCat}
          onChange={(e) => setNewCat(e.target.value)}
          className="flex-1 rounded-xl border border-gray-200 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-xl bg-[#1E6FD9] px-4 py-2 text-xs font-bold text-white"
        >
          + Add Category
        </button>
      </form>

      <div className="grid gap-4 md:grid-cols-2">
        {categories.map((cat) => (
          <div key={cat.name} className="rounded-2xl border border-gray-200 bg-white p-4">
            <div className="flex items-center gap-2 font-bold text-gray-900">
              <UtensilsCrossed className="h-4 w-4 text-[#1E6FD9]" /> {cat.name}
            </div>
            <ul className="mt-3 space-y-1.5 text-xs text-gray-600">
              {cat.items.length === 0 ? (
                <li className="text-gray-400">No items added yet.</li>
              ) : (
                cat.items.map((it) => (
                  <li key={it} className="rounded-lg bg-[#F8FAFC] px-3 py-2 font-medium text-gray-800">
                    {it}
                  </li>
                ))
              )}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};

export const OtaSyncView: React.FC = () => {
  const [syncedAt, setSyncedAt] = useState('Just now');
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">OTA sync (iCal 2-way)</h1>
          <p className="text-sm text-gray-500">
            Sync availability with Airbnb, Booking.com, Agoda, and MakeMyTrip / Goibibo.
          </p>
        </div>
        <button
          onClick={() => setSyncedAt(new Date().toLocaleTimeString())}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E6FD9] px-4 py-2 text-xs font-bold text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Sync all now
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {['Airbnb', 'Booking.com', 'Agoda', 'MakeMyTrip / Goibibo'].map((ota) => (
          <div
            key={ota}
            className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-4"
          >
            <div className="flex items-center gap-2.5">
              <Link2 className="h-4 w-4 text-[#1E6FD9]" />
              <div>
                <p className="text-sm font-bold text-gray-900">{ota}</p>
                <p className="text-xs text-gray-500">2-way iCal · Last synced: {syncedAt}</p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
              Connected
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const PaymentsConfigView: React.FC<{
  hotelProfile: HotelProfile;
  onUpdateProfile: (patch: Partial<HotelProfile>) => void;
}> = ({ hotelProfile, onUpdateProfile }) => {
  const [upiId, setUpiId] = useState(hotelProfile.upiId);
  const [upiName, setUpiName] = useState(hotelProfile.upiName);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    onUpdateProfile({ upiId: upiId.trim(), upiName: upiName.trim() });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Payments</h1>
        <p className="text-sm text-gray-500">
          0%-fee direct UPI QR &amp; deep links (`upi://pay`), plus Cash at reception.
        </p>
      </div>
      <div className="rounded-2xl border border-gray-200 bg-white p-5 space-y-4">
        <div className="flex items-center gap-2 font-bold text-gray-900">
          <CreditCard className="h-4 w-4 text-[#1E6FD9]" /> Direct UPI (0% Commission)
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-600">UPI ID</label>
            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="e.g. yourhotel@upi"
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-600">
              Name shown in UPI app
            </label>
            <input
              type="text"
              value={upiName}
              onChange={(e) => setUpiName(e.target.value)}
              placeholder="Hotel Name"
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
            />
          </div>
        </div>
        <button
          onClick={handleSave}
          className="rounded-xl bg-[#1E6FD9] px-5 py-2 text-xs font-bold text-white hover:bg-[#1558B0]"
        >
          {saved ? 'Saved!' : 'Save UPI Settings'}
        </button>
      </div>
    </div>
  );
};

export const BranchesView: React.FC = () => (
  <div className="space-y-5">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Branches</h1>
        <p className="text-sm text-gray-500">Manage multiple hotel properties under one account.</p>
      </div>
    </div>
    <div className="rounded-2xl border border-gray-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <GitBranch className="h-5 w-5 text-[#1E6FD9]" />
          <div>
            <p className="text-sm font-bold text-gray-900">Hotel Nexa, Jaipur</p>
            <p className="text-xs text-gray-500">Main · 20 Rooms · You are here</p>
          </div>
        </div>
        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-[#1E6FD9]">
          Active
        </span>
      </div>
    </div>
  </div>
);

export const SettingsView: React.FC<{
  hotelProfile: HotelProfile;
  onUpdateProfile: (patch: Partial<HotelProfile>) => void;
}> = ({ hotelProfile, onUpdateProfile }) => {
  const [form, setForm] = useState<HotelProfile>(hotelProfile);
  const [saved, setSaved] = useState(false);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, logoDataUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500">
          Customize your Hotel Name, Logo, GSTIN, UPI ID, timings &amp; Supabase sync.
        </p>
      </div>

      {/* Supabase Sync Status */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-white p-4">
        <div className="flex items-center gap-2.5">
          <Database className="h-5 w-5 text-[#1E6FD9]" />
          <div>
            <p className="text-sm font-bold text-gray-900">Supabase Cloud Sync</p>
            <p className="text-xs text-gray-500">
              {isSupabaseConfigured
                ? 'Connected to Supabase Postgres & Auth'
                : 'Add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY in .env and run supabase/schema.sql'}
            </p>
          </div>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            isSupabaseConfigured
              ? 'bg-emerald-100 text-emerald-700'
              : 'bg-amber-100 text-amber-800'
          }`}
        >
          {isSupabaseConfigured ? 'Connected' : 'Local Fallback Active'}
        </span>
      </div>

      <form onSubmit={handleSave} className="rounded-2xl border border-gray-200 bg-white p-5 space-y-5">
        <div className="flex items-center gap-2 font-bold text-gray-900">
          <Settings className="h-4 w-4 text-[#1E6FD9]" /> Hotel Branding, Logo &amp; GST
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {form.logoDataUrl ? (
            <img
              src={form.logoDataUrl}
              alt="Hotel logo"
              className="h-14 w-14 rounded-xl object-cover border border-gray-200"
            />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-amber-100 text-lg font-extrabold text-amber-800">
              {form.name.slice(0, 2).toUpperCase()}
            </div>
          )}
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-gray-200 px-3.5 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50">
            <Camera className="h-4 w-4 text-[#1E6FD9]" />
            Upload Hotel Logo
            <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-600">Hotel Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-600">City</label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-600">GSTIN</label>
            <input
              type="text"
              value={form.gstin}
              onChange={(e) => setForm({ ...form, gstin: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-600">WhatsApp / Phone</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-600">Direct UPI ID</label>
            <input
              type="text"
              value={form.upiId}
              onChange={(e) => setForm({ ...form, upiId: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-600">UPI Display Name</label>
            <input
              type="text"
              value={form.upiName}
              onChange={(e) => setForm({ ...form, upiName: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-600">Check-in Time</label>
            <input
              type="text"
              value={form.checkInTime}
              onChange={(e) => setForm({ ...form, checkInTime: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-600">Check-out Time</label>
            <input
              type="text"
              value={form.checkOutTime}
              onChange={(e) => setForm({ ...form, checkOutTime: e.target.value })}
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          className="rounded-xl bg-[#1E6FD9] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#1558B0]"
        >
          {saved ? 'All changes saved ✓' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
};

export const SubscriptionView: React.FC = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Subscription</h1>
      <p className="text-sm text-gray-500">
        Pehla mahina FREE — poora software, sab features, koi card nahi.
      </p>
    </div>

    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
      <div className="flex items-center gap-2.5">
        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
        <div>
          <p className="text-sm font-bold text-emerald-900">
            FREE TRIAL · All Features Unlocked
          </p>
          <p className="text-xs text-emerald-700">No card required · 30 days free</p>
        </div>
      </div>
      <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-emerald-700">
        WhatsApp: 90577 03502
      </span>
    </div>

    <div className="grid gap-5 md:grid-cols-2">
      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <h3 className="text-lg font-bold text-gray-900">Monthly Plan</h3>
        <p className="mt-2 text-3xl font-extrabold text-gray-900">
          ₹999 <span className="text-sm font-normal text-gray-500">/ month</span>
        </p>
        <ul className="mt-4 space-y-2 text-xs text-gray-600">
          <li className="flex items-center gap-2">
            <Check className="h-4 w-4 text-emerald-600" /> All 26 PMS modules included
          </li>
          <li className="flex items-center gap-2">
            <Check className="h-4 w-4 text-emerald-600" /> 0% commission on direct QR bookings
          </li>
        </ul>
        <button className="mt-5 w-full rounded-xl bg-[#1E6FD9] py-2.5 text-xs font-bold text-white hover:bg-[#1558B0]">
          Get started with Monthly Plan
        </button>
      </div>

      <div className="rounded-2xl bg-[#0F2E57] p-6 text-white">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">Yearly Plan</h3>
          <span className="rounded-full bg-emerald-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
            Save 33%
          </span>
        </div>
        <p className="mt-2 text-3xl font-extrabold">
          ₹7,999 <span className="text-sm font-normal text-blue-200">/ year</span>
        </p>
        <ul className="mt-4 space-y-2 text-xs text-blue-100">
          <li className="flex items-center gap-2">
            <Check className="h-4 w-4 text-emerald-400" /> All features + multi-property support
          </li>
          <li className="flex items-center gap-2">
            <Check className="h-4 w-4 text-emerald-400" /> Inclusive of taxes, no setup fee
          </li>
        </ul>
        <button className="mt-5 w-full rounded-xl bg-white py-2.5 text-xs font-bold text-[#0F2E57] hover:bg-blue-50">
          Get started with Yearly Plan
        </button>
      </div>
    </div>
  </div>
);

import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BellRing,
  CheckCircle2,
  ChefHat,
  CreditCard,
  MessageCircle,
  Plus,
  QrCode,
  ReceiptIndianRupee,
  UtensilsCrossed,
} from 'lucide-react';

type TableStatus = 'free' | 'running' | 'ready';
type KotStatus = 'new' | 'cooking' | 'ready';

interface RestroTable {
  id: string;
  name: string;
  seats: number;
  status: TableStatus;
  items: { name: string; price: number; qty: number }[];
}

interface KotTicket {
  id: string;
  tableName: string;
  itemsLabel: string;
  note: string;
  status: KotStatus;
  time: string;
}

const MENU = [
  { name: 'Paneer Tikka', price: 280, tag: 'Veg' },
  { name: 'Butter Naan', price: 50, tag: 'Veg' },
  { name: 'Dal Makhani', price: 290, tag: 'Chef Special' },
  { name: 'Masala Dosa', price: 160, tag: 'Veg' },
  { name: 'Cold Coffee', price: 110, tag: 'Drink' },
  { name: 'Veg Biryani', price: 260, tag: 'Veg' },
];

const INITIAL_TABLES: RestroTable[] = [
  { id: 't1', name: 'Table 1', seats: 4, status: 'running', items: [{ name: 'Paneer Tikka', price: 280, qty: 2 }, { name: 'Butter Naan', price: 50, qty: 3 }] },
  { id: 't2', name: 'Table 2', seats: 2, status: 'free', items: [] },
  { id: 't3', name: 'Table 3', seats: 4, status: 'ready', items: [{ name: 'Masala Dosa', price: 160, qty: 2 }] },
  { id: 't4', name: 'Table 4', seats: 6, status: 'running', items: [{ name: 'Dal Makhani', price: 290, qty: 1 }, { name: 'Cold Coffee', price: 110, qty: 3 }] },
  { id: 't5', name: 'Table 5', seats: 4, status: 'free', items: [] },
  { id: 't6', name: 'Parcel', seats: 1, status: 'running', items: [{ name: 'Veg Biryani', price: 260, qty: 2 }] },
];

const INITIAL_KOTS: KotTicket[] = [
  { id: 'KOT-047', tableName: 'Table 1', itemsLabel: 'Paneer Tikka ×2, Butter Naan ×3', note: 'Less spicy', status: 'cooking', time: '4m ago' },
  { id: 'KOT-048', tableName: 'Table 3', itemsLabel: 'Masala Dosa ×2', note: '', status: 'ready', time: '8m ago' },
  { id: 'KOT-049', tableName: 'Table 4', itemsLabel: 'Cold Coffee ×3', note: 'Extra ice', status: 'new', time: '1m ago' },
];

export const RestaurantDashboard: React.FC<{ onGoHome: () => void; onSwitchVertical: (v: 'hotel' | 'billiard' | 'gym') => void }> = ({
  onGoHome,
  onSwitchVertical,
}) => {
  const [tab, setTab] = useState<'tables' | 'kot' | 'qr_menu'>('tables');
  const [tables, setTables] = useState<RestroTable[]>(() => {
    try {
      const raw = localStorage.getItem('aadant_restro_tables_v1');
      return raw ? (JSON.parse(raw) as RestroTable[]) : INITIAL_TABLES;
    } catch {
      return INITIAL_TABLES;
    }
  });
  const [kots, setKots] = useState<KotTicket[]>(() => {
    try {
      const raw = localStorage.getItem('aadant_restro_kots_v1');
      return raw ? (JSON.parse(raw) as KotTicket[]) : INITIAL_KOTS;
    } catch {
      return INITIAL_KOTS;
    }
  });
  const [todaySales, setTodaySales] = useState<number>(() => {
    const raw = localStorage.getItem('aadant_restro_sales_v1');
    return raw ? Number(raw) : 18450;
  });
  const [selectedTableId, setSelectedTableId] = useState('t2');
  const [happyHour, setHappyHour] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    localStorage.setItem('aadant_restro_tables_v1', JSON.stringify(tables));
  }, [tables]);
  useEffect(() => {
    localStorage.setItem('aadant_restro_kots_v1', JSON.stringify(kots));
  }, [kots]);
  useEffect(() => {
    localStorage.setItem('aadant_restro_sales_v1', String(todaySales));
  }, [todaySales]);

  const tableSubtotal = (t: RestroTable) =>
    t.items.reduce((sum, i) => sum + i.price * i.qty, 0);

  const addDishToTable = (tableId: string, dish: { name: string; price: number }) => {
    const table = tables.find((t) => t.id === tableId);
    if (!table) return;
    setTables((prev) =>
      prev.map((t) => {
        if (t.id !== tableId) return t;
        const existing = t.items.find((i) => i.name === dish.name);
        const nextItems = existing
          ? t.items.map((i) => (i.name === dish.name ? { ...i, qty: i.qty + 1 } : i))
          : [...t.items, { name: dish.name, price: dish.price, qty: 1 }];
        return { ...t, status: 'running', items: nextItems };
      })
    );
    setKots((prev) => [
      {
        id: `KOT-${Math.floor(100 + Math.random() * 900)}`,
        tableName: table.name,
        itemsLabel: `${dish.name} ×1`,
        note: 'QR Order',
        status: 'new',
        time: 'Just now',
      },
      ...prev,
    ]);
    setToast(`Added ${dish.name} to ${table.name} & sent KOT to Kitchen!`);
    setTimeout(() => setToast(''), 2500);
  };

  const settleTable = (tableId: string) => {
    const t = tables.find((x) => x.id === tableId);
    if (!t) return;
    const sub = tableSubtotal(t);
    const discounted = happyHour ? Math.round(sub * 0.9) : sub;
    const total = Math.round(discounted * 1.05);
    setTodaySales((s) => s + total);
    setTables((prev) =>
      prev.map((x) => (x.id === tableId ? { ...x, status: 'free', items: [] } : x))
    );
    setToast(`Settled ${t.name} (₹${total} incl. 5% GST)`);
    setTimeout(() => setToast(''), 2500);
  };

  const advanceKot = (kotId: string, next: KotStatus) => {
    setKots((prev) => prev.map((k) => (k.id === kotId ? { ...k, status: next } : k)));
  };

  const busyCount = tables.filter((t) => t.status !== 'free').length;
  const cookingCount = kots.filter((k) => k.status !== 'ready').length;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-gray-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white px-4 py-3">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={onGoHome}
              className="inline-flex items-center gap-1 rounded-xl border border-gray-200 px-2.5 py-1.5 text-xs font-bold text-gray-700 hover:bg-gray-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Home
            </button>
            <div>
              <h1 className="font-display text-lg font-extrabold text-gray-900">
                AADANT<span className="text-[#1E6FD9]">28</span> · Restaurant POS &amp; KOT
              </h1>
              <p className="text-xs text-gray-500">Spice Garden · QR Menu + Kitchen Display</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onSwitchVertical('hotel')}
              className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-200"
            >
              Hotel
            </button>
            <button
              onClick={() => onSwitchVertical('billiard')}
              className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-200"
            >
              Billiard
            </button>
            <button
              onClick={() => onSwitchVertical('gym')}
              className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-200"
            >
              Gym
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
        {/* KPI Strip */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-4">
            <p className="text-xs font-semibold text-gray-500">Today Sales (incl. GST)</p>
            <p className="mt-1 text-2xl font-extrabold text-[#0F2E57]">
              ₹{todaySales.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-4">
            <p className="text-xs font-semibold text-gray-500">Tables Busy</p>
            <p className="mt-1 text-2xl font-extrabold text-[#1E6FD9]">
              {busyCount} / {tables.length}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-4">
            <p className="text-xs font-semibold text-gray-500">Kitchen KOT Active</p>
            <p className="mt-1 text-2xl font-extrabold text-amber-600">{cookingCount} cooking</p>
          </div>
        </div>

        {/* Sub-nav + Happy Hour */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            {[
              { id: 'tables', label: 'Tables & Billing', icon: UtensilsCrossed },
              { id: 'kot', label: `Kitchen KOT (${cookingCount})`, icon: ChefHat },
              { id: 'qr_menu', label: 'Guest QR Menu', icon: QrCode },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id as typeof tab)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
                    tab === item.id
                      ? 'bg-[#0F2E57] text-white'
                      : 'border border-gray-200 bg-white text-gray-700'
                  }`}
                >
                  <Icon className="h-4 w-4" /> {item.label}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setHappyHour(!happyHour)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
              happyHour ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-700'
            }`}
          >
            {happyHour ? 'Happy Hour 10% OFF ON' : 'Happy Hour OFF'}
          </button>
        </div>

        {toast && (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-bold text-emerald-800">
            <CheckCircle2 className="h-4 w-4" /> {toast}
          </div>
        )}

        {/* TABLES & BILLING */}
        {tab === 'tables' && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tables.map((t) => {
              const sub = tableSubtotal(t);
              const disc = happyHour ? Math.round(sub * 0.9) : sub;
              const gst = Math.round(disc * 0.05);
              const total = disc + gst;
              const waText = `Spice Garden Bill (${t.name})\nSubtotal: ₹${sub}\nCGST+SGST (5%): ₹${gst}\nTotal: ₹${total}`;

              return (
                <div
                  key={t.id}
                  className={`flex flex-col justify-between rounded-2xl border p-4 ${
                    t.status === 'free'
                      ? 'border-emerald-200 bg-white'
                      : t.status === 'ready'
                      ? 'border-amber-300 bg-amber-50/40'
                      : 'border-blue-300 bg-blue-50/30'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-gray-900">{t.name}</h3>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase text-gray-700 border border-gray-200">
                        {t.status}
                      </span>
                    </div>

                    {t.items.length === 0 ? (
                      <p className="mt-3 text-xs text-gray-400">Free · Ready to seat</p>
                    ) : (
                      <ul className="mt-3 space-y-1 text-xs text-gray-700">
                        {t.items.map((i) => (
                          <li key={i.name} className="flex justify-between">
                            <span>
                              {i.name} × {i.qty}
                            </span>
                            <span className="font-semibold">₹{i.price * i.qty}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="mt-4 space-y-2 border-t border-gray-100 pt-3">
                    {t.items.length > 0 && (
                      <div className="flex justify-between text-xs font-bold text-[#0F2E57]">
                        <span>Total (incl. 5% GST)</span>
                        <span>₹{total}</span>
                      </div>
                    )}
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setSelectedTableId(t.id);
                          setTab('qr_menu');
                        }}
                        className="flex-1 rounded-xl border border-gray-200 bg-white py-1.5 text-xs font-bold text-gray-800 hover:bg-gray-50"
                      >
                        <Plus className="mr-1 inline h-3.5 w-3.5" /> Add Dish
                      </button>
                      {t.items.length > 0 && (
                        <button
                          onClick={() => settleTable(t.id)}
                          className="flex-1 rounded-xl bg-[#1E6FD9] py-1.5 text-xs font-bold text-white hover:bg-[#1558B0]"
                        >
                          <CreditCard className="mr-1 inline h-3.5 w-3.5" /> Settle
                        </button>
                      )}
                    </div>
                    {t.items.length > 0 && (
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(waText)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex w-full items-center justify-center gap-1 rounded-xl bg-emerald-600 py-1.5 text-[11px] font-bold text-white"
                      >
                        <MessageCircle className="h-3.5 w-3.5" /> WhatsApp Bill
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* KITCHEN KOT */}
        {tab === 'kot' && (
          <div className="grid gap-4 md:grid-cols-3">
            {(['new', 'cooking', 'ready'] as KotStatus[]).map((col) => {
              const list = kots.filter((k) => k.status === col);
              return (
                <div key={col} className="rounded-2xl border border-gray-200 bg-white p-4">
                  <h3 className="mb-3 text-xs font-bold uppercase text-gray-500">
                    {col === 'new' ? '1. New KOT' : col === 'cooking' ? '2. Cooking' : '3. Ready'} ({list.length})
                  </h3>
                  <div className="space-y-2.5">
                    {list.map((k) => (
                      <div key={k.id} className="rounded-xl border border-gray-200 bg-[#F8FAFC] p-3">
                        <div className="flex justify-between text-xs font-bold text-[#1E6FD9]">
                          <span>
                            {k.id} · {k.tableName}
                          </span>
                          <span className="text-gray-400">{k.time}</span>
                        </div>
                        <p className="mt-1 text-sm font-bold text-gray-900">{k.itemsLabel}</p>
                        {k.note && (
                          <span className="mt-1 inline-block rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                            {k.note}
                          </span>
                        )}
                        <div className="mt-2.5">
                          {col === 'new' && (
                            <button
                              onClick={() => advanceKot(k.id, 'cooking')}
                              className="w-full rounded-lg bg-amber-500 py-1.5 text-xs font-bold text-white"
                            >
                              Start Cooking
                            </button>
                          )}
                          {col === 'cooking' && (
                            <button
                              onClick={() => advanceKot(k.id, 'ready')}
                              className="w-full rounded-lg bg-emerald-600 py-1.5 text-xs font-bold text-white"
                            >
                              Mark Ready
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* GUEST QR MENU */}
        {tab === 'qr_menu' && (
          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Guest QR Menu Ordering</h2>
                <p className="text-xs text-gray-500">
                  1-tap order sends KOT to kitchen and adds to the table&apos;s running bill.
                </p>
              </div>
              <select
                value={selectedTableId}
                onChange={(e) => setSelectedTableId(e.target.value)}
                className="rounded-xl border border-gray-200 px-3 py-2 text-xs font-bold"
              >
                {tables.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {MENU.map((dish) => (
                <div
                  key={dish.name}
                  className="flex items-center justify-between rounded-xl border border-gray-200 p-3.5"
                >
                  <div>
                    <p className="text-sm font-bold text-gray-900">{dish.name}</p>
                    <p className="text-xs text-gray-500">
                      ₹{dish.price} · {dish.tag}
                    </p>
                  </div>
                  <button
                    onClick={() => addDishToTable(selectedTableId, dish)}
                    className="rounded-xl bg-[#1E6FD9] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1558B0]"
                  >
                    + Order
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

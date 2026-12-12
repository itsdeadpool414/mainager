import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  CircleDot,
  Coffee,
  Play,
  Plus,
  Square,
  Users,
} from 'lucide-react';

interface BilliardPlayer {
  name: string;
  joinedAtMs: number;
  paid: boolean;
}

interface BilliardTable {
  id: string;
  name: string;
  ratePerHr: number;
  status: 'free' | 'playing';
  startedAtMs?: number;
  players: BilliardPlayer[];
  cafeTotal: number;
}

interface PendingPayment {
  id: string;
  table: string;
  amount: number;
  mode: 'UPI' | 'Cash';
  playersLabel: string;
}

const now = Date.now();
const INITIAL_TABLES: BilliardTable[] = [
  {
    id: 'b1',
    name: 'Snooker 1',
    ratePerHr: 350,
    status: 'playing',
    startedAtMs: now - 72 * 60 * 1000,
    players: [
      { name: 'Rahul', joinedAtMs: now - 72 * 60 * 1000, paid: false },
      { name: 'Aman', joinedAtMs: now - 72 * 60 * 1000, paid: false },
      { name: 'Vikas', joinedAtMs: now - 30 * 60 * 1000, paid: false },
    ],
    cafeTotal: 120,
  },
  {
    id: 'b2',
    name: 'Snooker 2',
    ratePerHr: 300,
    status: 'playing',
    startedAtMs: now - 24 * 60 * 1000,
    players: [
      { name: 'Kabir', joinedAtMs: now - 24 * 60 * 1000, paid: false },
      { name: 'Rohan', joinedAtMs: now - 24 * 60 * 1000, paid: false },
    ],
    cafeTotal: 0,
  },
  { id: 'b3', name: 'Pool 1', ratePerHr: 200, status: 'free', players: [], cafeTotal: 0 },
  { id: 'b4', name: 'Pool 2', ratePerHr: 200, status: 'free', players: [], cafeTotal: 0 },
];

const INITIAL_CONFIRM: PendingPayment[] = [
  { id: 'cp1', table: 'Pool 1 · #11', amount: 180, mode: 'Cash', playersLabel: 'Raj' },
];

function formatDuration(ms: number) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export const BilliardDashboard: React.FC<{
  onGoHome: () => void;
  onSwitchVertical: (v: 'restaurant' | 'hotel' | 'gym') => void;
}> = ({ onGoHome, onSwitchVertical }) => {
  const [tables, setTables] = useState<BilliardTable[]>(() => {
    try {
      const raw = localStorage.getItem('aadant_billiard_tables_v1');
      return raw ? (JSON.parse(raw) as BilliardTable[]) : INITIAL_TABLES;
    } catch {
      return INITIAL_TABLES;
    }
  });
  const [confirmQueue, setConfirmQueue] = useState<PendingPayment[]>(INITIAL_CONFIRM);
  const [todayTotal, setTodayTotal] = useState(6840);
  const [tick, setTick] = useState(Date.now());
  const [newPlayerName, setNewPlayerName] = useState('');

  useEffect(() => {
    const id = setInterval(() => setTick(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    localStorage.setItem('aadant_billiard_tables_v1', JSON.stringify(tables));
  }, [tables]);

  const startTable = (id: string) => {
    const tNow = Date.now();
    setTables((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              status: 'playing',
              startedAtMs: tNow,
              players: [
                { name: 'Player 1', joinedAtMs: tNow, paid: false },
                { name: 'Player 2', joinedAtMs: tNow, paid: false },
              ],
              cafeTotal: 0,
            }
          : t
      )
    );
  };

  const addPlayer = (id: string) => {
    const name = newPlayerName.trim() || `Player ${Math.floor(Math.random() * 9 + 3)}`;
    setTables((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, players: [...t.players, { name, joinedAtMs: Date.now(), paid: false }] }
          : t
      )
    );
    setNewPlayerName('');
  };

  const addSnack = (id: string, price: number) => {
    setTables((prev) =>
      prev.map((t) => (t.id === id ? { ...t, cafeTotal: t.cafeTotal + price } : t))
    );
  };

  const stopAndCollect = (table: BilliardTable, mode: 'UPI' | 'Cash') => {
    const elapsedHr = Math.max(0.25, (tick - (table.startedAtMs || tick)) / 3600000);
    const gameAmt = Math.round(elapsedHr * table.ratePerHr);
    const total = Math.round((gameAmt + table.cafeTotal) * 1.18);
    setConfirmQueue((q) => [
      {
        id: `cp-${Date.now()}`,
        table: table.name,
        amount: total,
        mode,
        playersLabel: `${table.players.length} players`,
      },
      ...q,
    ]);
    setTables((prev) =>
      prev.map((t) =>
        t.id === table.id ? { ...t, status: 'free', startedAtMs: undefined, players: [], cafeTotal: 0 } : t
      )
    );
  };

  const confirmPayment = (item: PendingPayment) => {
    setTodayTotal((v) => v + item.amount);
    setConfirmQueue((q) => q.filter((x) => x.id !== item.id));
  };

  const playingCount = tables.filter((t) => t.status === 'playing').length;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-gray-900">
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
                AADANT<span className="text-[#1E6FD9]">28</span> · Billiard &amp; Snooker Club
              </h1>
              <p className="text-xs text-gray-500">Live Timers · Fair Split-Bill · Cafe Tab</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onSwitchVertical('restaurant')}
              className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700"
            >
              Restaurant
            </button>
            <button
              onClick={() => onSwitchVertical('hotel')}
              className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700"
            >
              Hotel
            </button>
            <button
              onClick={() => onSwitchVertical('gym')}
              className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700"
            >
              Gym
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-4">
            <p className="text-xs font-semibold text-gray-500">Today Collection</p>
            <p className="mt-1 text-2xl font-extrabold text-[#0F2E57]">
              ₹{todayTotal.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-4">
            <p className="text-xs font-semibold text-gray-500">Game Tables</p>
            <p className="mt-1 text-2xl font-extrabold text-[#1E6FD9]">
              {playingCount} playing · {tables.length - playingCount} free
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-4">
            <p className="text-xs font-semibold text-gray-500">Payments to Confirm</p>
            <p className="mt-1 text-2xl font-extrabold text-amber-600">{confirmQueue.length}</p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
            {tables.map((t) => {
              const elapsedMs = t.status === 'playing' && t.startedAtMs ? tick - t.startedAtMs : 0;
              const gameAmt = Math.round((elapsedMs / 3600000) * t.ratePerHr);
              const perPlayer = t.players.length > 0 ? Math.round((gameAmt + t.cafeTotal) / t.players.length) : 0;

              return (
                <div
                  key={t.id}
                  className={`rounded-2xl border p-4 ${
                    t.status === 'playing'
                      ? 'border-blue-300 bg-white shadow-sm'
                      : 'border-emerald-200 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CircleDot className="h-4 w-4 text-[#1E6FD9]" />
                      <h3 className="text-base font-bold text-gray-900">{t.name}</h3>
                    </div>
                    <span className="font-mono text-xs font-bold text-gray-500">
                      ₹{t.ratePerHr}/hr
                    </span>
                  </div>

                  {t.status === 'free' ? (
                    <div className="mt-4 space-y-3">
                      <p className="text-xs font-semibold text-emerald-700">Free · Ready to play</p>
                      <button
                        onClick={() => startTable(t.id)}
                        className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#1E6FD9] py-2.5 text-xs font-bold text-white hover:bg-[#1558B0]"
                      >
                        <Play className="h-3.5 w-3.5 fill-white" /> Start Game
                      </button>
                    </div>
                  ) : (
                    <div className="mt-3 space-y-3">
                      <div className="flex items-baseline justify-between rounded-xl bg-[#0F2E57] px-3 py-2 text-white">
                        <span className="font-mono text-lg font-extrabold">
                          {formatDuration(elapsedMs)}
                        </span>
                        <span className="text-sm font-bold">₹{gameAmt + t.cafeTotal}</span>
                      </div>

                      <div className="space-y-1 text-xs">
                        <div className="flex items-center justify-between font-semibold text-gray-600">
                          <span className="flex items-center gap-1">
                            <Users className="h-3.5 w-3.5" /> {t.players.length} players (₹{perPlayer}/each)
                          </span>
                          <span>Cafe: ₹{t.cafeTotal}</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {t.players.map((p, idx) => (
                            <span
                              key={`${p.name}-${idx}`}
                              className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-800"
                            >
                              {p.name}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          placeholder="Add player"
                          value={newPlayerName}
                          onChange={(e) => setNewPlayerName(e.target.value)}
                          className="min-w-0 flex-1 rounded-lg border border-gray-200 px-2 py-1 text-xs"
                        />
                        <button
                          onClick={() => addPlayer(t.id)}
                          className="rounded-lg border border-gray-200 px-2 py-1 text-xs font-bold hover:bg-gray-50"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => addSnack(t.id, 60)}
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-bold text-amber-800"
                        >
                          <Coffee className="h-3 w-3" /> +₹60
                        </button>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => stopAndCollect(t, 'UPI')}
                          className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white"
                        >
                          <Square className="h-3 w-3 fill-white" /> Stop (UPI)
                        </button>
                        <button
                          onClick={() => stopAndCollect(t, 'Cash')}
                          className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-gray-800 py-2 text-xs font-bold text-white"
                        >
                          Stop (Cash)
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Owner Payments to Confirm */}
          <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:col-span-4">
            <h3 className="text-sm font-bold text-gray-900">PAYMENTS TO CONFIRM</h3>
            <p className="text-xs text-gray-500">Verify UPI / Cash received at counter.</p>

            <div className="mt-4 space-y-2.5">
              {confirmQueue.length === 0 ? (
                <p className="rounded-xl bg-emerald-50 p-4 text-center text-xs font-semibold text-emerald-700">
                  All payments confirmed!
                </p>
              ) : (
                confirmQueue.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/40 p-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-gray-900">
                        ₹{item.amount} · {item.mode}
                      </p>
                      <p className="text-xs text-gray-500">
                        {item.table} · {item.playersLabel}
                      </p>
                    </div>
                    <button
                      onClick={() => confirmPayment(item)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Received
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

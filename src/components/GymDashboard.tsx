import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Dumbbell,
  MessageCircle,
  PauseCircle,
  PlayCircle,
  Plus,
  QrCode,
  UserCheck,
  AlertTriangle,
} from 'lucide-react';

interface GymMember {
  id: string;
  name: string;
  phone: string;
  plan: 'Monthly' | 'Quarterly' | 'Yearly' | 'PT Plan';
  fee: number;
  daysLeft: number;
  frozen: boolean;
  daysAbsent: number;
  checkedInToday: boolean;
}

const INITIAL_MEMBERS: GymMember[] = [
  { id: 'gm1', name: 'Rohan Sharma', phone: '9876543210', plan: 'Yearly', fee: 9999, daysLeft: 184, frozen: false, daysAbsent: 0, checkedInToday: true },
  { id: 'gm2', name: 'Neha Verma', phone: '9829011223', plan: 'Quarterly', fee: 3200, daysLeft: 3, frozen: false, daysAbsent: 1, checkedInToday: false },
  { id: 'gm3', name: 'Vikram Singh', phone: '9988776655', plan: 'PT Plan', fee: 4500, daysLeft: 22, frozen: false, daysAbsent: 8, checkedInToday: false },
  { id: 'gm4', name: 'Karan Malhotra', phone: '9811122233', plan: 'Monthly', fee: 1200, daysLeft: 0, frozen: false, daysAbsent: 12, checkedInToday: false },
];

export const GymDashboard: React.FC<{
  onGoHome: () => void;
  onSwitchVertical: (v: 'restaurant' | 'hotel' | 'billiard') => void;
}> = ({ onGoHome, onSwitchVertical }) => {
  const [tab, setTab] = useState<'members' | 'gate' | 'retention' | 'classes'>('members');
  const [members, setMembers] = useState<GymMember[]>(() => {
    try {
      const raw = localStorage.getItem('aadant_gym_members_v1');
      return raw ? (JSON.parse(raw) as GymMember[]) : INITIAL_MEMBERS;
    } catch {
      return INITIAL_MEMBERS;
    }
  });
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [plan, setPlan] = useState<GymMember['plan']>('Monthly');
  const [gatePhone, setGatePhone] = useState('9829011223');
  const [gateResult, setGateResult] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    localStorage.setItem('aadant_gym_members_v1', JSON.stringify(members));
  }, [members]);

  const planRates: Record<GymMember['plan'], { fee: number; days: number }> = {
    Monthly: { fee: 1200, days: 30 },
    Quarterly: { fee: 3200, days: 90 },
    Yearly: { fee: 9999, days: 365 },
    'PT Plan': { fee: 4500, days: 30 },
  };

  const addMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    const p = planRates[plan];
    setMembers((prev) => [
      {
        id: `gm-${Date.now()}`,
        name: name.trim(),
        phone: phone.trim(),
        plan,
        fee: p.fee,
        daysLeft: p.days,
        frozen: false,
        daysAbsent: 0,
        checkedInToday: false,
      },
      ...prev,
    ]);
    setName('');
    setPhone('');
  };

  const toggleFreeze = (id: string) => {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, frozen: !m.frozen } : m)));
  };

  const renewMember = (id: string) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, daysLeft: m.daysLeft + planRates[m.plan].days, daysAbsent: 0 } : m
      )
    );
  };

  const handleGateCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    const m = members.find((x) => x.phone === gatePhone.trim());
    if (!m) {
      setGateResult({ ok: false, msg: 'Member not found. Register at reception.' });
      return;
    }
    if (m.daysLeft <= 0 || m.frozen) {
      setGateResult({
        ok: false,
        msg: `${m.name} — Plan ${m.frozen ? 'Frozen' : 'Expired'}! Please renew at counter.`,
      });
      return;
    }
    setMembers((prev) =>
      prev.map((x) => (x.id === m.id ? { ...x, checkedInToday: true, daysAbsent: 0 } : x))
    );
    setGateResult({
      ok: true,
      msg: `Welcome ${m.name} ✓ (${m.plan} · ${m.daysLeft} days left)`,
    });
  };

  const activeCount = members.filter((m) => m.daysLeft > 0 && !m.frozen).length;
  const atRisk = members.filter((m) => m.daysAbsent >= 7 || m.daysLeft <= 3);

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
                AADANT<span className="text-[#1E6FD9]">28</span> · Gym &amp; Fitness
              </h1>
              <p className="text-xs text-gray-500">QR Gate Attendance · Plans · Retention Alerts</p>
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
              onClick={() => onSwitchVertical('billiard')}
              className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700"
            >
              Billiard
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-4">
            <p className="text-xs font-semibold text-gray-500">Active Members</p>
            <p className="mt-1 text-2xl font-extrabold text-[#0F2E57]">
              {activeCount} / {members.length}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-4">
            <p className="text-xs font-semibold text-gray-500">Checked In Today</p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-600">
              {members.filter((m) => m.checkedInToday).length}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-4">
            <p className="text-xs font-semibold text-gray-500">At Risk / Expiring</p>
            <p className="mt-1 text-2xl font-extrabold text-rose-600">{atRisk.length}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'members', label: 'Members & Plans', icon: Dumbbell },
            { id: 'gate', label: 'Gate QR Check-in', icon: QrCode },
            { id: 'retention', label: `Retention (${atRisk.length})`, icon: AlertTriangle },
            { id: 'classes', label: 'Batches & Leads', icon: UserCheck },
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

        {/* MEMBERS & PLANS */}
        {tab === 'members' && (
          <div className="space-y-4">
            <form
              onSubmit={addMember}
              className="flex flex-wrap gap-2.5 rounded-2xl border border-gray-200 bg-white p-4"
            >
              <input
                type="text"
                placeholder="Member Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="min-w-[160px] flex-1 rounded-xl border border-gray-200 px-3 py-2 text-sm"
              />
              <input
                type="tel"
                placeholder="10-digit WhatsApp"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-40 rounded-xl border border-gray-200 px-3 py-2 text-sm"
              />
              <select
                value={plan}
                onChange={(e) => setPlan(e.target.value as GymMember['plan'])}
                className="rounded-xl border border-gray-200 px-3 py-2 text-sm font-semibold"
              >
                <option value="Monthly">Monthly (₹1,200)</option>
                <option value="Quarterly">Quarterly (₹3,200)</option>
                <option value="Yearly">Yearly (₹9,999)</option>
                <option value="PT Plan">PT Plan (₹4,500)</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-[#1E6FD9] px-4 py-2 text-xs font-bold text-white"
              >
                <Plus className="h-4 w-4" /> Add Member
              </button>
            </form>

            <div className="grid gap-3 md:grid-cols-2">
              {members.map((m) => (
                <div
                  key={m.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-gray-900">{m.name}</h3>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          m.frozen
                            ? 'bg-blue-100 text-blue-700'
                            : m.daysLeft <= 0
                            ? 'bg-rose-100 text-rose-700'
                            : m.daysLeft <= 5
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {m.frozen ? 'Frozen' : m.daysLeft <= 0 ? 'Expired' : `${m.daysLeft}d left`}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {m.plan} (₹{m.fee}) · {m.phone}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => toggleFreeze(m.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-bold text-gray-700"
                    >
                      {m.frozen ? <PlayCircle className="h-3.5 w-3.5" /> : <PauseCircle className="h-3.5 w-3.5" />}
                      {m.frozen ? 'Unfreeze' : 'Freeze'}
                    </button>
                    <button
                      onClick={() => renewMember(m.id)}
                      className="rounded-lg bg-[#1E6FD9] px-3 py-1.5 text-xs font-bold text-white"
                    >
                      Renew
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* GATE QR CHECK-IN */}
        {tab === 'gate' && (
          <div className="max-w-lg rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="text-lg font-bold text-gray-900">Gate QR Check-in (No Hardware)</h2>
            <p className="text-xs text-gray-500">
              Try <code className="font-mono">9829011223</code> (Active) or{' '}
              <code className="font-mono">9811122233</code> (Expired).
            </p>
            <form onSubmit={handleGateCheckIn} className="mt-4 flex gap-2">
              <input
                type="tel"
                value={gatePhone}
                onChange={(e) => setGatePhone(e.target.value)}
                placeholder="Member mobile number"
                className="flex-1 rounded-xl border border-gray-200 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#0F2E57] px-4 py-2 text-xs font-bold text-white"
              >
                Check In
              </button>
            </form>

            {gateResult && (
              <div
                className={`mt-4 flex items-center gap-2 rounded-xl p-3 text-xs font-bold ${
                  gateResult.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-700'
                }`}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {gateResult.msg}
              </div>
            )}
          </div>
        )}

        {/* RETENTION & WHATSAPP */}
        {tab === 'retention' && (
          <div className="space-y-3">
            {atRisk.map((m) => {
              const msg =
                m.daysLeft <= 0
                  ? `Hi ${m.name}, your ${m.plan} gym membership expired! Renew today to keep your streak going.`
                  : `Hi ${m.name}, sab theek? Kal milte hain 💪 (${m.daysLeft} days left on your ${m.plan} plan)`;
              return (
                <div
                  key={m.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-white p-4"
                >
                  <div>
                    <p className="text-sm font-bold text-gray-900">{m.name}</p>
                    <p className="text-xs text-gray-500">
                      Absent: {m.daysAbsent} days · Plan left: {m.daysLeft} days
                    </p>
                  </div>
                  <a
                    href={`https://wa.me/91${m.phone}?text=${encodeURIComponent(msg)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white"
                  >
                    <MessageCircle className="h-4 w-4" /> Send WhatsApp Reminder
                  </a>
                </div>
              );
            })}
          </div>
        )}

        {/* CLASSES & INQUIRIES */}
        {tab === 'classes' && (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 space-y-2.5">
              <h3 className="text-sm font-bold text-gray-900">Group Batches</h3>
              {[
                { name: 'Morning Yoga', time: '6:30 AM', seats: '14 / 20 booked' },
                { name: 'Evening Zumba', time: '6:00 PM', seats: '18 / 20 booked' },
                { name: 'CrossFit HIIT', time: '7:30 PM', seats: '9 / 15 booked' },
              ].map((b) => (
                <div
                  key={b.name}
                  className="flex items-center justify-between rounded-xl bg-[#F8FAFC] px-3.5 py-2.5 text-xs"
                >
                  <span className="font-bold text-gray-900">
                    {b.name} · {b.time}
                  </span>
                  <span className="font-semibold text-[#1E6FD9]">{b.seats}</span>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 space-y-2.5">
              <h3 className="text-sm font-bold text-gray-900">Inquiries &amp; Trials</h3>
              {[
                { name: 'Amit Jain', status: 'Hot', note: 'Wants Yearly plan · Follow up today' },
                { name: 'Priya S.', status: 'Warm', note: 'Trial booked for tomorrow 7 AM' },
              ].map((l) => (
                <div
                  key={l.name}
                  className="flex items-center justify-between rounded-xl bg-[#F8FAFC] px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-bold text-gray-900">{l.name}</p>
                    <p className="text-gray-500">{l.note}</p>
                  </div>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                    {l.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

import React, { useState } from 'react';
import { Calendar, CheckCircle2, Sparkles, TrendingUp, Wrench, BedDouble, Plus } from 'lucide-react';
import { Booking, RateOverride, Room, RoomCategory, RoomStatus } from '../types/pms';

interface RoomsBoardModuleProps {
  rooms: Room[];
  bookings: Booking[];
  occupancyPct: number;
  occupiedCount: number;
  smartPricingEnabled: boolean;
  rateOverrides: RateOverride[];
  getEffectiveRate: (cat: RoomCategory, base: number) => number;
  onToggleSmartPricing: () => void;
  onToggleRateOverride: (id: string) => void;
  onAddRateOverride: (o: Omit<RateOverride, 'id'>) => void;
  onSetRoomStatus: (roomId: string, status: RoomStatus) => void;
  onQuickCheckIn: (roomId: string) => void;
  onOpenBilling: (bookingId: string) => void;
}

const STATUS_STYLES: Record<RoomStatus, { badge: string; card: string; label: string }> = {
  available: {
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    card: 'border-emerald-200 bg-white hover:border-emerald-400',
    label: 'Available',
  },
  occupied: {
    badge: 'bg-blue-100 text-blue-800 border-blue-200',
    card: 'border-blue-300 bg-blue-50/40 hover:border-blue-500',
    label: 'Occupied',
  },
  cleaning: {
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    card: 'border-amber-200 bg-amber-50/40 hover:border-amber-400',
    label: 'Cleaning',
  },
  maintenance: {
    badge: 'bg-rose-100 text-rose-800 border-rose-200',
    card: 'border-rose-200 bg-rose-50/40 hover:border-rose-400',
    label: 'Maintenance',
  },
};

export const RoomsBoardModule: React.FC<RoomsBoardModuleProps> = ({
  rooms,
  bookings,
  occupancyPct,
  occupiedCount,
  smartPricingEnabled,
  rateOverrides,
  getEffectiveRate,
  onToggleSmartPricing,
  onToggleRateOverride,
  onAddRateOverride,
  onSetRoomStatus,
  onQuickCheckIn,
  onOpenBilling,
}) => {
  const [filter, setFilter] = useState<'all' | RoomStatus>('all');
  const [is3dView, setIs3dView] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newRange, setNewRange] = useState('Sat – Sun');
  const [newCat, setNewCat] = useState<RoomCategory>('Deluxe');
  const [newRate, setNewRate] = useState('3200');

  const filteredRooms = filter === 'all' ? rooms : rooms.filter((r) => r.status === filter);
  const counts = {
    available: rooms.filter((r) => r.status === 'available').length,
    occupied: occupiedCount,
    cleaning: rooms.filter((r) => r.status === 'cleaning').length,
    maintenance: rooms.filter((r) => r.status === 'maintenance').length,
  };

  const handleAddOverride = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim() || !Number(newRate)) return;
    onAddRateOverride({
      label: newLabel.trim(),
      dateRange: newRange.trim() || 'Custom',
      category: newCat,
      rate: Number(newRate),
      active: true,
    });
    setNewLabel('');
  };

  return (
    <div className="space-y-6">
      {/* Live Room Board Header */}
      <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-600">
                ROOM BOARD · LIVE
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                {occupiedCount}/{rooms.length} Occupied ({occupancyPct}%)
              </span>
            </div>
            <h2 className="mt-1 text-xl font-bold text-[#0b2243]">
              Ek Nazar Mein Poora Hotel — Double Booking Block Active
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setIs3dView(!is3dView)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                is3dView
                  ? 'bg-[#1E6FD9] text-white shadow-sm'
                  : 'border border-blue-200 bg-blue-50 text-[#1E6FD9] hover:bg-blue-100'
              }`}
            >
              {is3dView ? '3D Isometric ON' : '3D Floor View'}
            </button>
            {(['all', 'available', 'occupied', 'cleaning', 'maintenance'] as const).map((key) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  filter === key
                    ? 'bg-[#0b2243] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {key === 'all'
                  ? `All (${rooms.length})`
                  : `${STATUS_STYLES[key].label} (${counts[key]})`}
              </button>
            ))}
          </div>
        </div>

        {/* Room Grid (supports 3D Isometric Floor View) */}
        <div className="perspective-1200">
          <div
            className={`mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5 ${
              is3dView ? 'iso-board-3d rounded-2xl bg-[#f0f7ff]/70 p-4' : ''
            }`}
          >
            {filteredRooms.map((room) => {
              const style = STATUS_STYLES[room.status];
              const activeBooking = room.currentBookingId
                ? bookings.find((b) => b.id === room.currentBookingId)
                : undefined;
              const effectiveRate = getEffectiveRate(room.category, room.baseRate);

              return (
                <div
                  key={room.id}
                  className={`card-3d-depth flex flex-col justify-between rounded-xl border p-3.5 transition ${style.card}`}
                >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-base font-bold text-[#0b2243]">
                      {room.number}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${style.badge}`}
                    >
                      {style.label}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                    <span>{room.category}</span>
                    <span className="font-semibold text-[#0b2243]">₹{effectiveRate}</span>
                  </div>

                  {activeBooking && (
                    <div className="mt-2.5 rounded-lg bg-white/90 p-2 text-xs shadow-xs">
                      <p className="truncate font-semibold text-[#0b2243]">
                        {activeBooking.guestName}
                      </p>
                      <p className="text-[11px] text-slate-500">Out: {activeBooking.checkOutDate}</p>
                    </div>
                  )}

                  {room.status === 'maintenance' && room.notes && (
                    <p className="mt-2 text-[11px] font-medium text-rose-700">{room.notes}</p>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {room.status === 'available' && (
                    <button
                      onClick={() => onQuickCheckIn(room.id)}
                      className="w-full rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      3-Step Check-in
                    </button>
                  )}
                  {room.status === 'occupied' && activeBooking && (
                    <button
                      onClick={() => onOpenBilling(activeBooking.id)}
                      className="w-full rounded-lg bg-[#0b2243] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      View Bill / Out
                    </button>
                  )}
                  {room.status === 'cleaning' && (
                    <button
                      onClick={() => onSetRoomStatus(room.id, 'available')}
                      className="flex w-full items-center justify-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Cleaned → Ready
                    </button>
                  )}
                  {room.status === 'maintenance' && (
                    <button
                      onClick={() => onSetRoomStatus(room.id, 'available')}
                      className="flex w-full items-center justify-center gap-1 rounded-lg bg-slate-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      <Wrench className="h-3.5 w-3.5" /> Mark Fixed
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          </div>
        </div>
      </div>

      {/* Rate Calendar & Smart Pricing */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-blue-600">
                <TrendingUp className="h-4 w-4" />
                <span className="font-mono text-xs font-semibold uppercase">Smart Pricing</span>
              </div>
              <h3 className="mt-1 text-lg font-bold text-[#0b2243]">
                Live Room Rates & Occupancy Surge
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Automatically adds +15% when hotel occupancy reaches 70%+ (Currently {occupancyPct}%).
              </p>
            </div>
            <button
              onClick={onToggleSmartPricing}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                smartPricingEnabled
                  ? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {smartPricingEnabled ? '+15% Smart ON' : 'Smart OFF'}
            </button>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3">
            {(
              [
                { cat: 'Standard' as RoomCategory, base: 1800 },
                { cat: 'Deluxe' as RoomCategory, base: 2400 },
                { cat: 'Suite' as RoomCategory, base: 3600 },
              ] as const
            ).map(({ cat, base }) => {
              const live = getEffectiveRate(cat, base);
              return (
                <div key={cat} className="rounded-xl border border-slate-200 bg-[#f8faff] p-3">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                    <BedDouble className="h-3.5 w-3.5 text-blue-600" />
                    {cat}
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-lg font-extrabold text-[#0b2243]">₹{live}</span>
                    {live !== base && (
                      <span className="text-xs text-slate-400 line-through">₹{base}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Rate Calendar Overrides */}
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-blue-600">
            <Calendar className="h-4 w-4" />
            <span className="font-mono text-xs font-semibold uppercase">Rate Calendar</span>
          </div>
          <h3 className="mt-1 text-lg font-bold text-[#0b2243]">
            Festival & Weekend Rate Rules
          </h3>

          <div className="mt-3 space-y-2">
            {rateOverrides.map((rule) => (
              <div
                key={rule.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                    <span className="text-sm font-semibold text-[#0b2243]">{rule.label}</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {rule.category} · {rule.dateRange} →{' '}
                    <span className="font-bold text-blue-700">₹{rule.rate}</span>
                  </p>
                </div>
                <button
                  onClick={() => onToggleRateOverride(rule.id)}
                  className={`rounded-lg px-3 py-1 text-xs font-bold ${
                    rule.active
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {rule.active ? 'Active' : 'Paused'}
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddOverride} className="mt-3 flex flex-wrap gap-2">
            <input
              type="text"
              placeholder="Event (e.g. Holi Weekend)"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              className="min-w-[140px] flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
            />
            <input
              type="text"
              placeholder="Dates"
              value={newRange}
              onChange={(e) => setNewRange(e.target.value)}
              className="w-24 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
            />
            <select
              value={newCat}
              onChange={(e) => setNewCat(e.target.value as RoomCategory)}
              className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
            >
              <option value="Standard">Standard</option>
              <option value="Deluxe">Deluxe</option>
              <option value="Suite">Suite</option>
            </select>
            <input
              type="number"
              value={newRate}
              onChange={(e) => setNewRate(e.target.value)}
              className="w-20 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-[#0b2243] px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { BedDouble, Plus, Trash2 } from 'lucide-react';
import { Room, RoomCategory } from '../types/pms';

interface RoomsSetupModuleProps {
  rooms: Room[];
  onAddRoomRange: (category: RoomCategory, baseRate: number, startNum: number, endNum: number, floor: number) => void;
  onDeleteRoom: (roomId: string) => void;
}

export const RoomsSetupModule: React.FC<RoomsSetupModuleProps> = ({
  rooms,
  onAddRoomRange,
  onDeleteRoom,
}) => {
  const [category, setCategory] = useState<RoomCategory>('Deluxe');
  const [rate, setRate] = useState('2400');
  const [startNum, setStartNum] = useState('301');
  const [endNum, setEndNum] = useState('305');
  const [floor, setFloor] = useState('3');
  const [toast, setToast] = useState('');

  const categories: { name: RoomCategory; count: number; baseRate: number }[] = (
    ['Standard', 'Deluxe', 'Suite'] as RoomCategory[]
  ).map((cat) => {
    const matching = rooms.filter((r) => r.category === cat);
    return {
      name: cat,
      count: matching.length,
      baseRate: matching[0]?.baseRate || (cat === 'Standard' ? 1800 : cat === 'Deluxe' ? 2400 : 3600),
    };
  });

  const handleAddRange = (e: React.FormEvent) => {
    e.preventDefault();
    const s = Number(startNum);
    const end = Number(endNum);
    const r = Number(rate) || 2400;
    const f = Number(floor) || 1;
    if (!s || !end || end < s || end - s > 30) return;
    onAddRoomRange(category, r, s, end, f);
    setToast(`Added ${end - s + 1} ${category} rooms (${s}–${end})!`);
    setTimeout(() => setToast(''), 2500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Rooms &amp; rates</h1>
        <p className="text-sm text-gray-500">
          Set up your room types and add rooms in bulk (e.g. 101–120).
        </p>
      </div>

      {/* Step 1: Room types */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-gray-900">1. Room types</h2>
            <p className="text-xs text-gray-500">
              Standard ₹1,800, Deluxe ₹2,400, Suite ₹3,600.
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {categories.map((c) => (
            <div
              key={c.name}
              className="rounded-xl border border-gray-200 bg-[#F8FAFC] p-3.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-gray-900">{c.name}</span>
                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-[#1E6FD9]">
                  {c.count} rooms
                </span>
              </div>
              <p className="mt-1 text-lg font-extrabold text-[#0F2E57]">₹{c.baseRate} / night</p>
            </div>
          ))}
        </div>
      </div>

      {/* Step 2: Add rooms in bulk */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5">
        <h2 className="text-base font-bold text-gray-900">2. Rooms ({rooms.length} total)</h2>
        <p className="text-xs text-gray-500">
          Quickly add a range of rooms (e.g., 301 to 305) or manage existing rooms.
        </p>

        <form onSubmit={handleAddRange} className="mt-4 flex flex-wrap items-end gap-3 rounded-xl bg-[#F8FAFC] p-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-600">Room Type</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as RoomCategory)}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold"
            >
              <option value="Standard">Standard</option>
              <option value="Deluxe">Deluxe</option>
              <option value="Suite">Suite</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-600">Rate (₹)</label>
            <input
              type="number"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              className="w-24 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-600">From Room</label>
            <input
              type="number"
              value={startNum}
              onChange={(e) => setStartNum(e.target.value)}
              className="w-24 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-600">To Room</label>
            <input
              type="number"
              value={endNum}
              onChange={(e) => setEndNum(e.target.value)}
              className="w-24 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-600">Floor</label>
            <input
              type="number"
              value={floor}
              onChange={(e) => setFloor(e.target.value)}
              className="w-16 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-xl bg-[#1E6FD9] px-4 py-2 text-xs font-bold text-white hover:bg-[#1558B0]"
          >
            <Plus className="h-4 w-4" /> Add rooms
          </button>
        </form>

        {toast && (
          <p className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
            {toast}
          </p>
        )}

        <div className="mt-4 grid gap-2.5 sm:grid-cols-4 md:grid-cols-5">
          {rooms.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between rounded-xl border border-gray-200 px-3 py-2 text-xs"
            >
              <div className="flex items-center gap-2">
                <BedDouble className="h-3.5 w-3.5 text-[#1E6FD9]" />
                <div>
                  <p className="font-bold text-gray-900">Room {r.number}</p>
                  <p className="text-[10px] text-gray-500">
                    {r.category} · ₹{r.baseRate}
                  </p>
                </div>
              </div>
              {r.status === 'available' && (
                <button
                  onClick={() => onDeleteRoom(r.id)}
                  title="Remove room"
                  className="rounded p-1 text-gray-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

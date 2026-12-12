import React, { useState } from 'react';
import { CheckCircle2, Package, SearchCheck, Sparkles, Wrench, Plus, Minus } from 'lucide-react';
import {
  LostFoundItem,
  MaintenanceTicket,
  Room,
  RoomStatus,
  StockItem,
} from '../types/pms';

interface HousekeepingModuleProps {
  rooms: Room[];
  maintenance: MaintenanceTicket[];
  stock: StockItem[];
  lostFound: LostFoundItem[];
  onSetRoomStatus: (roomId: string, status: RoomStatus) => void;
  onAdjustStock: (stockId: string, delta: number) => void;
  onAddMaintenance: (
    roomNumber: string,
    issue: string,
    priority: MaintenanceTicket['priority'],
    cost: number
  ) => void;
  onResolveMaintenance: (ticketId: string) => void;
  onAddLostFound: (roomNumber: string, item: string, foundBy: string) => void;
  onToggleLostFound: (id: string) => void;
}

export const HousekeepingModule: React.FC<HousekeepingModuleProps> = ({
  rooms,
  maintenance,
  stock,
  lostFound,
  onSetRoomStatus,
  onAdjustStock,
  onAddMaintenance,
  onResolveMaintenance,
  onAddLostFound,
  onToggleLostFound,
}) => {
  const cleaningRooms = rooms.filter((r) => r.status === 'cleaning');
  const [mtRoom, setMtRoom] = useState('102');
  const [mtIssue, setMtIssue] = useState('');
  const [mtPriority, setMtPriority] = useState<MaintenanceTicket['priority']>('Medium');
  const [lfRoom, setLfRoom] = useState('103');
  const [lfItem, setLfItem] = useState('');

  const handleAddMt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mtIssue.trim()) return;
    onAddMaintenance(mtRoom, mtIssue.trim(), mtPriority, 500);
    setMtIssue('');
  };

  const handleAddLf = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lfItem.trim()) return;
    onAddLostFound(lfRoom, lfItem.trim(), 'Housekeeping Staff');
    setLfItem('');
  };

  return (
    <div className="space-y-6">
      {/* Cleaning Queue & Stock */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-amber-600">
            <Sparkles className="h-4 w-4" />
            <span className="font-mono text-xs font-semibold uppercase">
              Safai List (Auto on Check-out)
            </span>
          </div>
          <h3 className="mt-1 text-lg font-bold text-[#0b2243]">
            Rooms Waiting for Cleaning ({cleaningRooms.length})
          </h3>

          <div className="mt-4 space-y-2.5">
            {cleaningRooms.length === 0 ? (
              <p className="rounded-xl bg-emerald-50 p-4 text-center text-xs font-semibold text-emerald-700">
                All rooms are clean and ready!
              </p>
            ) : (
              cleaningRooms.map((room) => (
                <div
                  key={room.id}
                  className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/50 p-3.5"
                >
                  <div>
                    <p className="text-sm font-bold text-[#0b2243]">
                      Room {room.number} · {room.category}
                    </p>
                    <p className="text-xs text-slate-500">Floor {room.floor} · Needs turnover</p>
                  </div>
                  <button
                    onClick={() => onSetRoomStatus(room.id, 'available')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-4 w-4" /> Cleaned → Ready
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Stock Tracker */}
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-blue-600">
            <Package className="h-4 w-4" />
            <span className="font-mono text-xs font-semibold uppercase">Amenity Stock</span>
          </div>
          <h3 className="mt-1 text-lg font-bold text-[#0b2243]">Towel, Sabun & Room Supplies</h3>

          <div className="mt-4 space-y-2.5">
            {stock.map((item) => {
              const low = item.quantity <= item.minThreshold;
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 p-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#0b2243]">{item.name}</span>
                      {low && (
                        <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                          Low Stock
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      Available: <strong className="text-[#0b2243]">{item.quantity}</strong>{' '}
                      {item.unit}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onAdjustStock(item.id, -1)}
                      className="rounded-lg border border-slate-200 p-1.5 hover:bg-slate-100"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => onAdjustStock(item.id, 1)}
                      className="rounded-lg border border-slate-200 p-1.5 hover:bg-slate-100"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Maintenance & Lost & Found */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-rose-600">
            <Wrench className="h-4 w-4" />
            <span className="font-mono text-xs font-semibold uppercase">Maintenance Tickets</span>
          </div>
          <h3 className="mt-1 text-lg font-bold text-[#0b2243]">Repairs & Room Blocks</h3>

          <form onSubmit={handleAddMt} className="mt-3 flex flex-wrap gap-2">
            <select
              value={mtRoom}
              onChange={(e) => setMtRoom(e.target.value)}
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
            >
              {rooms.map((r) => (
                <option key={r.id} value={r.number}>
                  Room {r.number}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Issue (e.g. Tap leaking)"
              value={mtIssue}
              onChange={(e) => setMtIssue(e.target.value)}
              className="min-w-[140px] flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
            />
            <select
              value={mtPriority}
              onChange={(e) => setMtPriority(e.target.value as MaintenanceTicket['priority'])}
              className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
            <button
              type="submit"
              className="rounded-lg bg-[#0b2243] px-3 py-1.5 text-xs font-bold text-white"
            >
              Log Ticket
            </button>
          </form>

          <div className="mt-4 space-y-2">
            {maintenance.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 p-3"
              >
                <div>
                  <p className="text-sm font-bold text-[#0b2243]">
                    Room {t.roomNumber} · {t.issue}
                  </p>
                  <p className="text-xs text-slate-500">
                    {t.priority} Priority · Est. ₹{t.cost} · {t.createdAt}
                  </p>
                </div>
                {t.status === 'open' ? (
                  <button
                    onClick={() => onResolveMaintenance(t.id)}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    Mark Fixed
                  </button>
                ) : (
                  <span className="text-xs font-bold text-emerald-700">Resolved</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Lost & Found */}
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-blue-600">
            <SearchCheck className="h-4 w-4" />
            <span className="font-mono text-xs font-semibold uppercase">Lost & Found</span>
          </div>
          <h3 className="mt-1 text-lg font-bold text-[#0b2243]">Guest Items Register</h3>

          <form onSubmit={handleAddLf} className="mt-3 flex gap-2">
            <select
              value={lfRoom}
              onChange={(e) => setLfRoom(e.target.value)}
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
            >
              {rooms.map((r) => (
                <option key={r.id} value={r.number}>
                  Room {r.number}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Item found (e.g. Watch, Charger)"
              value={lfItem}
              onChange={(e) => setLfItem(e.target.value)}
              className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#0b2243] px-3 py-1.5 text-xs font-bold text-white"
            >
              Add
            </button>
          </form>

          <div className="mt-4 space-y-2">
            {lostFound.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 p-3"
              >
                <div>
                  <p className="text-sm font-bold text-[#0b2243]">
                    Room {item.roomNumber} · {item.item}
                  </p>
                  <p className="text-xs text-slate-500">
                    Found by {item.foundBy} · {item.date}
                  </p>
                </div>
                <button
                  onClick={() => onToggleLostFound(item.id)}
                  className={`rounded-lg px-3 py-1 text-xs font-bold ${
                    item.claimed
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {item.claimed ? 'Claimed' : 'Unclaimed'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

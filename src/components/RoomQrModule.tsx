import React, { useState } from 'react';
import { Clock, Coffee, Info, QrCode, Utensils, Wifi, CheckCircle2 } from 'lucide-react';
import { Booking, Room } from '../types/pms';

interface RoomQrModuleProps {
  rooms: Room[];
  bookings: Booking[];
  onOrderService: (roomId: string, item: string, price: number, quantity: number) => void;
}

const MENU_ITEMS = [
  { id: 'm1', name: 'Masala Chai', price: 60, category: 'Beverages' },
  { id: 'm2', name: 'Extra Bath Towel', price: 0, category: 'Amenities' },
  { id: 'm3', name: 'Mineral Water 1L', price: 30, category: 'Beverages' },
  { id: 'm4', name: 'Veg Thali (Jaipur Special)', price: 240, category: 'Food' },
  { id: 'm5', name: 'Paneer Butter Masala + 2 Naan', price: 320, category: 'Food' },
  { id: 'm6', name: 'Room Cleaning Request', price: 0, category: 'Service' },
];

export const RoomQrModule: React.FC<RoomQrModuleProps> = ({
  rooms,
  bookings,
  onOrderService,
}) => {
  const occupiedRooms = rooms.filter((r) => r.status === 'occupied');
  const [selectedRoomId, setSelectedRoomId] = useState(occupiedRooms[0]?.id || rooms[0]?.id);
  const [orderedToast, setOrderedToast] = useState('');

  const room = rooms.find((r) => r.id === selectedRoomId) || rooms[0];
  const booking = room?.currentBookingId
    ? bookings.find((b) => b.id === room.currentBookingId)
    : undefined;

  const runningTotal = booking
    ? booking.folio.reduce((sum, item) => sum + item.amount, 0)
    : 0;

  const handleTapOrder = (item: string, price: number) => {
    if (!room) return;
    onOrderService(room.id, item, price, 1);
    setOrderedToast(`"${item}" sent to Room Service for Room ${room.number}!`);
    setTimeout(() => setOrderedToast(''), 2500);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Room QR Selector & Sticker Preview */}
      <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm lg:col-span-5">
        <span className="font-mono text-xs font-semibold uppercase text-blue-600">
          MODULE 3 · HAR KAMRE ME QR
        </span>
        <h2 className="mt-1 text-xl font-bold text-[#0b2243]">
          In-Room QR Guest Portal (No App / No Login)
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Select any room to preview what the guest sees when scanning the bedside QR sticker.
        </p>

        <div className="mt-4">
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Preview Room QR
          </label>
          <select
            value={selectedRoomId}
            onChange={(e) => setSelectedRoomId(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
          >
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>
                Room {r.number} ({r.category}) — {r.status.toUpperCase()}
              </option>
            ))}
          </select>
        </div>

        {/* Printable Room QR Card */}
        <div className="mt-5 rounded-2xl bg-[#0b2243] p-5 text-center text-white">
          <p className="font-mono text-xs uppercase tracking-widest text-blue-300">
            HOTEL NEXA · JAIPUR
          </p>
          <h3 className="mt-1 text-2xl font-extrabold">ROOM {room?.number}</h3>
          <div className="mx-auto my-4 flex h-32 w-32 items-center justify-center rounded-2xl bg-white text-[#0b2243]">
            <QrCode className="h-24 w-24" />
          </div>
          <p className="text-xs text-blue-200">
            Scan for Wi-Fi, Food Menu, Towels & Live Bill — No App Download!
          </p>
        </div>
      </div>

      {/* Simulated Mobile Guest View */}
      <div className="rounded-2xl border-2 border-[#0b2243] bg-white p-5 shadow-md lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-800">
              GUEST PHONE VIEW · ROOM {room?.number}
            </span>
            <h3 className="mt-1 text-lg font-bold text-[#0b2243]">
              Welcome{booking ? `, ${booking.guestName}` : ' to Hotel Nexa'}!
            </h3>
          </div>
          {booking && (
            <div className="rounded-xl bg-[#f0f7ff] px-3 py-2 text-right">
              <p className="text-[11px] font-semibold text-slate-500">Running Bill</p>
              <p className="text-base font-extrabold text-[#0b2243]">₹{runningTotal}</p>
            </div>
          )}
        </div>

        {/* Quick Info Cards */}
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-[#f8faff] p-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-700">
              <Wifi className="h-4 w-4" /> Room Wi-Fi
            </div>
            <p className="mt-1 font-mono text-xs font-bold text-[#0b2243]">HotelNexa_5G</p>
            <p className="font-mono text-xs text-slate-600">Pass: {room?.wifiPassword}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#f8faff] p-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-700">
              <Clock className="h-4 w-4" /> Check-out Time
            </div>
            <p className="mt-1 text-sm font-bold text-[#0b2243]">11:00 AM</p>
            <p className="text-[11px] text-slate-500">Breakfast: 7:30–10 AM</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#f8faff] p-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-700">
              <Info className="h-4 w-4" /> Front Desk
            </div>
            <p className="mt-1 text-sm font-bold text-[#0b2243]">Dial 9 or Tap Below</p>
            <p className="text-[11px] text-slate-500">24×7 Support</p>
          </div>
        </div>

        {orderedToast && (
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-bold text-emerald-800">
            <CheckCircle2 className="h-4 w-4" /> {orderedToast}
          </div>
        )}

        {/* 1-Tap Room Service Menu */}
        <div className="mt-5">
          <div className="flex items-center gap-2">
            <Utensils className="h-4 w-4 text-blue-600" />
            <h4 className="text-sm font-bold text-[#0b2243]">
              1-Tap Order & Service (No Reception Call Needed)
            </h4>
          </div>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {MENU_ITEMS.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 p-3 hover:border-blue-300"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <Coffee className="h-3.5 w-3.5 text-amber-600" />
                    <span className="text-sm font-semibold text-[#0b2243]">{item.name}</span>
                  </div>
                  <span className="text-xs text-slate-500">
                    {item.price > 0 ? `₹${item.price}` : 'Complimentary'}
                  </span>
                </div>
                <button
                  onClick={() => handleTapOrder(item.name, item.price)}
                  className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
                >
                  1-Tap Order
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

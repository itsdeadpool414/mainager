import React, { useState } from 'react';
import { CheckCircle2, Copy, MessageCircle, QrCode, ShieldCheck, AlertTriangle } from 'lucide-react';
import { Booking, HotelProfile, Room, RoomCategory } from '../types/pms';

interface BookingModuleProps {
  rooms: Room[];
  hotelProfile: HotelProfile;
  getEffectiveRate: (cat: RoomCategory, base: number) => number;
  hasBookingClash: (roomId: string, checkIn: string, checkOut: string) => boolean;
  onCreateBooking: (payload: {
    roomId: string;
    guestName: string;
    guestPhone: string;
    idType: 'Aadhaar' | 'Passport' | 'Driving Licence' | 'Voter ID';
    idNumber: string;
    idPhotoUploaded: boolean;
    checkInDate: string;
    checkOutDate: string;
    nights: number;
    advancePaid: number;
    source: Booking['source'];
    immediateCheckIn: boolean;
  }) => { ok: boolean; error?: string; booking?: Booking };
}

export const BookingModule: React.FC<BookingModuleProps> = ({
  rooms,
  hotelProfile,
  getEffectiveRate,
  hasBookingClash,
  onCreateBooking,
}) => {
  const [selectedCat, setSelectedCat] = useState<RoomCategory>('Deluxe');
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [checkInDate, setCheckInDate] = useState('2026-12-12');
  const [checkOutDate, setCheckOutDate] = useState('2026-12-13');
  const [advancePaid, setAdvancePaid] = useState(1000);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<Booking | null>(null);
  const [copied, setCopied] = useState(false);

  const categoryRooms = rooms.filter((r) => r.category === selectedCat);
  const availableRoom = categoryRooms.find(
    (r) => !hasBookingClash(r.id, checkInDate, checkOutDate)
  );

  const baseRates: Record<RoomCategory, number> = {
    Standard: 1800,
    Deluxe: 2400,
    Suite: 3600,
  };

  const nights = Math.max(
    1,
    Math.round(
      (new Date(checkOutDate).getTime() - new Date(checkInDate).getTime()) / (1000 * 60 * 60 * 24)
    ) || 1
  );

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!guestName.trim() || !guestPhone.trim()) {
      setError('Please enter guest name and WhatsApp/phone number.');
      return;
    }
    if (!availableRoom) {
      setError(`All ${selectedCat} rooms are booked or blocked for these dates (Double-booking prevented).`);
      return;
    }

    const res = onCreateBooking({
      roomId: availableRoom.id,
      guestName,
      guestPhone,
      idType: 'Aadhaar',
      idNumber: 'Pre-Booking',
      idPhotoUploaded: false,
      checkInDate,
      checkOutDate,
      nights,
      advancePaid,
      source: 'qr_link',
      immediateCheckIn: false,
    });

    if (!res.ok) {
      setError(res.error || 'Could not confirm booking.');
      return;
    }
    setConfirmed(res.booking || null);
    setGuestName('');
    setGuestPhone('');
  };

  const upiPayUri = `upi://pay?pa=${encodeURIComponent(hotelProfile.upiId)}&pn=${encodeURIComponent(
    hotelProfile.upiName
  )}&am=${advancePaid}&cu=INR`;

  const whatsappText = confirmed
    ? `Namaste ${confirmed.guestName} ji! 🙏\nYour booking at *${hotelProfile.name}, ${hotelProfile.city}* is CONFIRMED.\nRoom: *${confirmed.roomNumber} (${confirmed.roomCategory})*\nCheck-in: ${confirmed.checkInDate} | Check-out: ${confirmed.checkOutDate}\nUPI Advance Paid: ₹${confirmed.advancePaid} to ${hotelProfile.upiId} (0% Commission)\nPre check-in link: ${window.location.origin}/?checkin=${confirmed.id}`
    : '';

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Guest QR / Link Booking Form */}
      <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-xs font-semibold uppercase text-blue-600">
              MODULE 1 · DIRECT QR / LINK BOOKING
            </span>
            <h2 className="mt-1 text-xl font-bold text-[#0b2243]">
              {hotelProfile.name} — 0% Commission Booking
            </h2>
            <p className="text-xs text-slate-500">
              No app download needed. UPI advance goes directly to hotel bank account.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" /> 0% Commission
          </span>
        </div>

        {/* Room Category Picker */}
        <div className="mt-5 grid grid-cols-3 gap-3">
          {(['Standard', 'Deluxe', 'Suite'] as RoomCategory[]).map((cat) => {
            const rate = getEffectiveRate(cat, baseRates[cat]);
            const freeCount = rooms.filter(
              (r) => r.category === cat && !hasBookingClash(r.id, checkInDate, checkOutDate)
            ).length;
            const active = selectedCat === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`rounded-xl border p-3 text-left transition ${
                  active
                    ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-200'
                    : 'border-slate-200 bg-white hover:border-blue-300'
                }`}
              >
                <div className="text-xs font-semibold text-slate-600">{cat}</div>
                <div className="mt-1 text-lg font-extrabold text-[#0b2243]">₹{rate}</div>
                <div className="mt-1 text-[11px] font-medium text-emerald-700">
                  {freeCount} available
                </div>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleConfirm} className="mt-5 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Check-in</label>
              <input
                type="date"
                value={checkInDate}
                onChange={(e) => setCheckInDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Check-out</label>
              <input
                type="date"
                value={checkOutDate}
                onChange={(e) => setCheckOutDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Guest Name</label>
              <input
                type="text"
                placeholder="e.g. Suresh Verma"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                WhatsApp Number
              </label>
              <input
                type="tel"
                placeholder="10-digit mobile"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f0f7ff] p-3.5">
            <div>
              <p className="text-xs font-semibold text-slate-600">
                UPI Advance (Direct to Hotel Account)
              </p>
              <p className="text-sm font-bold text-[#0b2243]">
                {nights} Night{nights > 1 ? 's' : ''} · Room{' '}
                {availableRoom ? `#${availableRoom.number}` : 'None free'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {[500, 1000, 1500].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setAdvancePaid(amt)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                    advancePaid === amt
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-slate-700 border border-slate-200'
                  }`}
                >
                  ₹{amt}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
          >
            1-Tap Confirm Booking & Pay ₹{advancePaid} UPI Advance
          </button>
        </form>
      </div>

      {/* QR Card & WhatsApp Confirmation Preview */}
      <div className="space-y-6 lg:col-span-5">
        <div className="rounded-2xl border border-blue-100 bg-[#0b2243] p-5 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase text-blue-300">Shareable Booking QR</span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(`${window.location.origin}/?book=direct`);
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-semibold hover:bg-white/20"
            >
              <Copy className="h-3.5 w-3.5" /> {copied ? 'Copied!' : 'Copy Link'}
            </button>
          </div>
          <div className="mt-4 flex items-center gap-4">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-white text-[#0b2243]">
              <QrCode className="h-16 w-16" />
            </div>
            <div>
              <h3 className="text-base font-bold">
                {hotelProfile.name}, {hotelProfile.city}
              </h3>
              <p className="mt-1 text-xs text-blue-200">
                Direct UPI: <span className="font-mono text-white">{hotelProfile.upiId}</span> · 0%
                OTA commission.
              </p>
              <a
                href={upiPayUri}
                className="mt-2 inline-block rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-blue-500"
              >
                Open UPI Pay (₹{advancePaid})
              </a>
            </div>
          </div>
        </div>

        {confirmed && (
          <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" />
              <h3 className="text-sm font-bold">WhatsApp Confirmation Ready</h3>
            </div>
            <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-emerald-50 p-3 font-sans text-xs text-slate-800">
              {whatsappText}
            </pre>
            <a
              href={`https://wa.me/91${confirmed.guestPhone}?text=${encodeURIComponent(whatsappText)}`}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" /> Send on WhatsApp
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

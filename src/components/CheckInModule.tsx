import React, { useState } from 'react';
import { Camera, CheckCircle2, Search, UserCheck, Zap } from 'lucide-react';
import { Booking, GuestProfile, Room } from '../types/pms';

interface CheckInModuleProps {
  rooms: Room[];
  guests: GuestProfile[];
  bookings: Booking[];
  initialRoomId?: string;
  onCreateBooking: (payload: {
    roomId: string;
    guestName: string;
    guestPhone: string;
    idType: GuestProfile['idType'];
    idNumber: string;
    idPhotoUploaded: boolean;
    checkInDate: string;
    checkOutDate: string;
    nights: number;
    advancePaid: number;
    source: Booking['source'];
    immediateCheckIn: boolean;
  }) => { ok: boolean; error?: string; booking?: Booking };
  onCheckInConfirmed: (bookingId: string) => void;
}

export const CheckInModule: React.FC<CheckInModuleProps> = ({
  rooms,
  guests,
  bookings,
  initialRoomId,
  onCreateBooking,
  onCheckInConfirmed,
}) => {
  const availableRooms = rooms.filter((r) => r.status === 'available');
  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');

  const [mode, setMode] = useState<'walk_in' | 'pre_checkin'>('walk_in');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [idType, setIdType] = useState<GuestProfile['idType']>('Aadhaar');
  const [idNumber, setIdNumber] = useState('');
  const [idPhotoName, setIdPhotoName] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState(
    initialRoomId || availableRooms[0]?.id || ''
  );
  const [nights, setNights] = useState(1);
  const [advance, setAdvance] = useState(1000);
  const [autoFilledGuest, setAutoFilledGuest] = useState<GuestProfile | null>(null);
  const [message, setMessage] = useState('');

  const handlePhoneChange = (val: string) => {
    setPhone(val);
    const match = guests.find((g) => g.phone === val.trim());
    if (match) {
      setAutoFilledGuest(match);
      setName(match.name);
      setIdType(match.idType);
      setIdNumber(match.idNumber);
    } else {
      setAutoFilledGuest(null);
    }
  };

  const handleCheckInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !selectedRoomId) return;

    const today = '2026-12-12';
    const outDate = new Date('2026-12-12');
    outDate.setDate(outDate.getDate() + nights);
    const checkOutStr = outDate.toISOString().slice(0, 10);

    const res = onCreateBooking({
      roomId: selectedRoomId,
      guestName: name,
      guestPhone: phone,
      idType,
      idNumber: idNumber || 'Verified-ID',
      idPhotoUploaded: Boolean(idPhotoName) || mode === 'pre_checkin',
      checkInDate: today,
      checkOutDate: checkOutStr,
      nights,
      advancePaid: advance,
      source: mode,
      immediateCheckIn: true,
    });

    if (res.ok && res.booking) {
      setMessage(`Checked in ${res.booking.guestName} to Room #${res.booking.roomNumber}!`);
      setPhone('');
      setName('');
      setIdNumber('');
      setIdPhotoName('');
      setAutoFilledGuest(null);
    } else {
      setMessage(res.error || 'Error checking in');
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* 3-Step Walk-in / Pre Check-in */}
      <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-xs font-semibold uppercase text-blue-600">
              MODULE 2 · BINA LINE KE CHECK-IN
            </span>
            <h2 className="mt-1 text-xl font-bold text-[#0b2243]">
              3-Step Walk-in & Returning Guest Auto-fill
            </h2>
          </div>

          <div className="flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMode('walk_in')}
              className={`rounded-lg px-3 py-1 text-xs font-bold ${
                mode === 'walk_in' ? 'bg-white text-[#0b2243] shadow-xs' : 'text-slate-600'
              }`}
            >
              Walk-in (3-Step)
            </button>
            <button
              type="button"
              onClick={() => setMode('pre_checkin')}
              className={`rounded-lg px-3 py-1 text-xs font-bold ${
                mode === 'pre_checkin' ? 'bg-white text-[#0b2243] shadow-xs' : 'text-slate-600'
              }`}
            >
              Pre Check-in (Home ID)
            </button>
          </div>
        </div>

        <form onSubmit={handleCheckInSubmit} className="mt-5 space-y-4">
          {/* Step 1: Phone Auto-fill + Name */}
          <div className="rounded-xl border border-slate-200 bg-[#f8faff] p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-blue-700">
                Step 1 · Guest Phone & Naam
              </span>
              <button
                type="button"
                onClick={() => handlePhoneChange('9876543210')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
              >
                <Search className="h-3 w-3" /> Try Returning Guest (9876543210)
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="tel"
                placeholder="Phone number (auto-fills purana guest)"
                value={phone}
                onChange={(e) => handlePhoneChange(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Guest Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
            </div>
            {autoFilledGuest && (
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                <Zap className="h-3.5 w-3.5" />
                Purana Guest Auto-filled ({autoFilledGuest.visits} previous visits ·{' '}
                {autoFilledGuest.city})
              </div>
            )}
          </div>

          {/* Step 2: Room & Nights */}
          <div className="rounded-xl border border-slate-200 bg-[#f8faff] p-4">
            <span className="mb-2 block text-xs font-bold uppercase text-blue-700">
              Step 2 · Choose Available Room
            </span>
            <div className="grid gap-3 sm:grid-cols-3">
              <select
                value={selectedRoomId}
                onChange={(e) => setSelectedRoomId(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm sm:col-span-2"
              >
                {availableRooms.length === 0 ? (
                  <option value="">No rooms available</option>
                ) : (
                  availableRooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      Room {r.number} — {r.category} (₹{r.baseRate}/night)
                    </option>
                  ))
                )}
              </select>
              <select
                value={nights}
                onChange={(e) => setNights(Number(e.target.value))}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} Night{n > 1 ? 's' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Step 3: ID & Check-in */}
          <div className="rounded-xl border border-slate-200 bg-[#f8faff] p-4">
            <span className="mb-2 block text-xs font-bold uppercase text-blue-700">
              Step 3 · ID Proof & Advance
            </span>
            <div className="grid gap-3 sm:grid-cols-3">
              <select
                value={idType}
                onChange={(e) => setIdType(e.target.value as GuestProfile['idType'])}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                <option value="Aadhaar">Aadhaar</option>
                <option value="Passport">Passport</option>
                <option value="Driving Licence">Driving Licence</option>
                <option value="Voter ID">Voter ID</option>
              </select>
              <input
                type="text"
                placeholder="ID Number"
                value={idNumber}
                onChange={(e) => setIdNumber(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
              <input
                type="number"
                placeholder="Advance ₹"
                value={advance}
                onChange={(e) => setAdvance(Number(e.target.value))}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
            </div>

            <label className="mt-3 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-blue-300 bg-white px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50">
              <Camera className="h-4 w-4" />
              {idPhotoName ? `ID Photo Attached: ${idPhotoName}` : 'Attach Guest ID Photo (Aadhaar / Passport)'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setIdPhotoName(e.target.files?.[0]?.name || 'id-photo.jpg')}
              />
            </label>
          </div>

          {message && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-bold text-emerald-800">
              <CheckCircle2 className="h-4 w-4" /> {message}
            </div>
          )}

          <button
            type="submit"
            disabled={availableRooms.length === 0}
            className="w-full rounded-xl bg-[#0b2243] py-3 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            Complete 3-Step Check-in
          </button>
        </form>
      </div>

      {/* Confirmed / Pre-Checkin Queue */}
      <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm lg:col-span-5">
        <span className="font-mono text-xs font-semibold uppercase text-blue-600">
          UPCOMING ARRIVALS
        </span>
        <h3 className="mt-1 text-lg font-bold text-[#0b2243]">
          Confirmed QR Bookings ({confirmedBookings.length})
        </h3>
        <p className="text-xs text-slate-500">
          Guests who booked via QR/Link can be checked in with 1 tap.
        </p>

        <div className="mt-4 space-y-3">
          {confirmedBookings.length === 0 ? (
            <div className="rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500">
              No pending arrivals right now. Create one in the QR Booking tab to test 1-tap
              check-in!
            </div>
          ) : (
            confirmedBookings.map((bk) => (
              <div
                key={bk.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5"
              >
                <div>
                  <p className="text-sm font-bold text-[#0b2243]">
                    {bk.guestName} · Room {bk.roomNumber}
                  </p>
                  <p className="text-xs text-slate-500">
                    {bk.guestPhone} · Advance ₹{bk.advancePaid}
                  </p>
                </div>
                <button
                  onClick={() => onCheckInConfirmed(bk.id)}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
                >
                  <UserCheck className="h-3.5 w-3.5" /> Check-in
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

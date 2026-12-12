import React from 'react';
import { Check, Download, IndianRupee, Printer, ShieldCheck, Users, X } from 'lucide-react';
import { Booking, UserRole } from '../types/pms';

interface OwnerControlModuleProps {
  bookings: Booking[];
  occupiedCount: number;
  totalRooms: number;
  occupancyPct: number;
  todayIncome: number;
  monthIncome: number;
  gstCollected: number;
  dueAmount: number;
  currentRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  onResolveDiscount: (bookingId: string, approve: boolean) => void;
}

export const OwnerControlModule: React.FC<OwnerControlModuleProps> = ({
  bookings,
  occupiedCount,
  totalRooms,
  occupancyPct,
  todayIncome,
  monthIncome,
  gstCollected,
  dueAmount,
  currentRole,
  onChangeRole,
  onResolveDiscount,
}) => {
  const pendingDiscounts = bookings.filter((b) => b.discountStatus === 'pending');

  const exportGuestRegisterCsv = () => {
    const header = ['BookingID', 'Room', 'GuestName', 'Phone', 'IDType', 'IDNumber', 'CheckIn', 'CheckOut', 'Status'];
    const rows = bookings.map((b) => [
      b.id,
      b.roomNumber,
      `"${b.guestName}"`,
      b.guestPhone,
      b.idType,
      b.idNumber,
      b.checkInDate,
      b.checkOutDate,
      b.status,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'hotel-nexa-guest-register.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Aaj Ki Income</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0b2243]">
            ₹{todayIncome.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-xs font-semibold text-emerald-700">Live Cash + UPI + Card</p>
        </div>
        <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Occupancy</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0b2243]">
            {occupiedCount}/{totalRooms} ({occupancyPct}%)
          </p>
          <p className="mt-1 text-xs font-semibold text-blue-700">Live Room Inventory</p>
        </div>
        <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Month Income</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0b2243]">
            ₹{(monthIncome / 100000).toFixed(2)}L
          </p>
          <p className="mt-1 text-xs font-semibold text-slate-500">
            GST Collected: ₹{gstCollected.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Pending Due</p>
          <p className="mt-1 text-2xl font-extrabold text-rose-600">
            ₹{dueAmount.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-xs font-semibold text-slate-500">Corporate & Checkout Dues</p>
        </div>
      </div>

      {/* Discount Approval & Role Access */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-amber-600">
            <IndianRupee className="h-4 w-4" />
            <span className="font-mono text-xs font-semibold uppercase">
              Discount Approval Queue
            </span>
          </div>
          <h3 className="mt-1 text-lg font-bold text-[#0b2243]">
            Owner Approval Zaroori ({pendingDiscounts.length})
          </h3>

          <div className="mt-4 space-y-3">
            {pendingDiscounts.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500">
                No pending discount requests.
              </p>
            ) : (
              pendingDiscounts.map((bk) => (
                <div
                  key={bk.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/50 p-3.5"
                >
                  <div>
                    <p className="text-sm font-bold text-[#0b2243]">
                      Room {bk.roomNumber} · {bk.guestName}
                    </p>
                    <p className="text-xs text-slate-600">
                      Staff requested <strong className="text-rose-700">₹{bk.discountRequested}</strong>{' '}
                      discount
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => onResolveDiscount(bk.id, true)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <Check className="h-3.5 w-3.5" /> Approve
                    </button>
                    <button
                      onClick={() => onResolveDiscount(bk.id, false)}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
                    >
                      <X className="h-3.5 w-3.5" /> Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Role-wise Staff Login Switcher */}
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-blue-600">
            <ShieldCheck className="h-4 w-4" />
            <span className="font-mono text-xs font-semibold uppercase">Role-Wise Access</span>
          </div>
          <h3 className="mt-1 text-lg font-bold text-[#0b2243]">
            Har Staff Ka Alag Login & Permissions
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Switch active role below to preview permission boundaries across tabs.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {(
              [
                { id: 'owner', label: 'Owner', desc: 'Full reports, rates & discount approval' },
                { id: 'reception', label: 'Reception', desc: 'Bookings, check-in & billing' },
                { id: 'housekeeping', label: 'Housekeeping', desc: 'Room cleaning, stock & repairs' },
                { id: 'room_service', label: 'Room Service', desc: 'Order queue & delivery' },
              ] as const
            ).map((r) => (
              <button
                key={r.id}
                onClick={() => onChangeRole(r.id)}
                className={`rounded-xl border p-3 text-left transition ${
                  currentRole === r.id
                    ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-200'
                    : 'border-slate-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center gap-1.5 text-sm font-bold text-[#0b2243]">
                  <Users className="h-3.5 w-3.5 text-blue-600" /> {r.label}
                </div>
                <p className="mt-1 text-[11px] text-slate-500">{r.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Guest Register (Print / Excel) */}
      <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono text-xs font-semibold uppercase text-blue-600">
              POLICE & GST REGISTER
            </span>
            <h3 className="mt-1 text-lg font-bold text-[#0b2243]">
              Guest Register ({bookings.length} Records)
            </h3>
          </div>
          <div className="no-print flex gap-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-[#0b2243] hover:bg-slate-50"
            >
              <Printer className="h-3.5 w-3.5" /> Print Register
            </button>
            <button
              onClick={exportGuestRegisterCsv}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b2243] px-3 py-2 text-xs font-bold text-white hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" /> Export Excel (CSV)
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8faff] font-bold uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2.5">Room</th>
                <th className="px-3 py-2.5">Guest Name</th>
                <th className="px-3 py-2.5">Phone</th>
                <th className="px-3 py-2.5">ID Proof</th>
                <th className="px-3 py-2.5">Dates</th>
                <th className="px-3 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.slice(0, 8).map((b) => (
                <tr key={b.id}>
                  <td className="px-3 py-2.5 font-mono font-bold text-[#0b2243]">{b.roomNumber}</td>
                  <td className="px-3 py-2.5 font-semibold">{b.guestName}</td>
                  <td className="px-3 py-2.5">{b.guestPhone}</td>
                  <td className="px-3 py-2.5">
                    {b.idType} · {b.idNumber}
                  </td>
                  <td className="px-3 py-2.5">
                    {b.checkInDate} → {b.checkOutDate}
                  </td>
                  <td className="px-3 py-2.5 uppercase font-bold text-blue-700">{b.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { CheckCircle2, CreditCard, MessageCircle, Printer, ReceiptIndianRupee, ShieldAlert } from 'lucide-react';
import { Booking, HotelProfile, UserRole } from '../types/pms';

interface BillingModuleProps {
  bookings: Booking[];
  hotelProfile: HotelProfile;
  selectedBookingId?: string;
  role: UserRole;
  onRequestDiscount: (bookingId: string, amount: number) => void;
  onSettleAndCheckout: (
    bookingId: string,
    mode: 'UPI' | 'Cash' | 'Card',
    netPayable: number,
    gstAmount: number
  ) => void;
}

export const BillingModule: React.FC<BillingModuleProps> = ({
  bookings,
  hotelProfile,
  selectedBookingId,
  role,
  onRequestDiscount,
  onSettleAndCheckout,
}) => {
  const activeBookings = bookings.filter((b) => b.status === 'checked_in');
  const [currentId, setCurrentId] = useState(
    selectedBookingId || activeBookings[0]?.id || bookings[0]?.id
  );
  const [paymentMode, setPaymentMode] = useState<'UPI' | 'Cash' | 'Card'>('UPI');
  const [discountInput, setDiscountInput] = useState('500');
  const [settledToast, setSettledToast] = useState('');

  const booking = bookings.find((b) => b.id === currentId) || activeBookings[0] || bookings[0];
  if (!booking) return null;

  const subtotal = booking.folio.reduce((sum, item) => sum + item.amount, 0);
  const approvedDiscount = booking.discountApproved ? booking.discountRequested : 0;
  const taxable = Math.max(0, subtotal - approvedDiscount);
  const cgst = Math.round(taxable * 0.025);
  const sgst = Math.round(taxable * 0.025);
  const totalWithGst = taxable + cgst + sgst;
  const balanceDue = Math.max(0, totalWithGst - booking.advancePaid);

  const upiPayLink = `upi://pay?pa=${encodeURIComponent(hotelProfile.upiId)}&pn=${encodeURIComponent(
    hotelProfile.upiName
  )}&am=${balanceDue}&cu=INR`;

  const whatsappBillText = `*${hotelProfile.name}, ${hotelProfile.city} — Digital GST Bill*${
    hotelProfile.gstin ? `\nGSTIN: ${hotelProfile.gstin}` : ''
  }\nGuest: ${booking.guestName} (Room ${booking.roomNumber})\nSubtotal: ₹${subtotal}${
    approvedDiscount > 0 ? `\nOwner Discount: -₹${approvedDiscount}` : ''
  }\nCGST (2.5%): ₹${cgst} | SGST (2.5%): ₹${sgst}\nTotal Bill: ₹${totalWithGst}\nAdvance Paid: -₹${booking.advancePaid}\n*Balance Due: ₹${balanceDue}*\nPay via UPI (${hotelProfile.upiId}): ${upiPayLink}`;

  const handleCheckout = () => {
    onSettleAndCheckout(booking.id, paymentMode, balanceDue, cgst + sgst);
    setSettledToast(
      `Room ${booking.roomNumber} checked out (${paymentMode} ₹${balanceDue}) & moved to Housekeeping Cleaning list!`
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Guest Selector + Folio */}
      <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-xs font-semibold uppercase text-blue-600">
              MODULE 7 · BILL & PAYMENT (NO PRINTER NEEDED)
            </span>
            <h2 className="mt-1 text-xl font-bold text-[#0b2243]">
              Combined GST Invoice (Room + Khana + Extra)
            </h2>
          </div>

          <select
            value={booking.id}
            onChange={(e) => {
              setCurrentId(e.target.value);
              setSettledToast('');
            }}
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-[#0b2243]"
          >
            {bookings.map((b) => (
              <option key={b.id} value={b.id}>
                Room {b.roomNumber} · {b.guestName} ({b.status})
              </option>
            ))}
          </select>
        </div>

        {/* Folio Table */}
        <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#f8faff] text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Description</th>
                <th className="px-4 py-2.5">Type</th>
                <th className="px-4 py-2.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {booking.folio.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-2.5 font-medium text-[#0b2243]">{item.label}</td>
                  <td className="px-4 py-2.5 text-xs uppercase text-slate-500">{item.category}</td>
                  <td className="px-4 py-2.5 text-right font-semibold text-[#0b2243]">
                    ₹{item.amount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Discount Request (Requires Owner Approval) */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/50 p-3.5">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800">
              <ShieldAlert className="h-4 w-4" />
              Discount Policy (Owner Approval Zaroori)
            </div>
            <p className="text-xs text-slate-600">
              Status:{' '}
              <strong className="uppercase">{booking.discountStatus}</strong>
              {booking.discountRequested > 0 && ` (₹${booking.discountRequested})`}
            </p>
          </div>
          {booking.status === 'checked_in' && (
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={discountInput}
                onChange={(e) => setDiscountInput(e.target.value)}
                className="w-20 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold"
              />
              <button
                type="button"
                onClick={() => onRequestDiscount(booking.id, Number(discountInput) || 0)}
                className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700"
              >
                Request Discount
              </button>
            </div>
          )}
        </div>
        {role !== 'owner' && booking.discountStatus === 'pending' && (
          <p className="mt-2 text-xs font-semibold text-amber-700">
            Waiting for Owner approval in Owner Control tab (₹{booking.discountRequested}).
          </p>
        )}
      </div>

      {/* GST Summary & Payment Actions */}
      <div className="space-y-5 lg:col-span-5">
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="font-mono text-xs font-bold text-blue-600">
              BILL #{booking.id.toUpperCase()}
            </span>
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
            >
              <Printer className="h-3.5 w-3.5" /> Print
            </button>
          </div>

          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-semibold text-[#0b2243]">₹{subtotal}</span>
            </div>
            {approvedDiscount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Owner Approved Discount</span>
                <span className="font-semibold">-₹{approvedDiscount}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>CGST (2.5%)</span>
              <span>₹{cgst}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>SGST (2.5%)</span>
              <span>₹{sgst}</span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2 font-bold text-[#0b2243]">
              <span>Total (with GST)</span>
              <span>₹{totalWithGst}</span>
            </div>
            <div className="flex justify-between text-emerald-700">
              <span>Advance Minus</span>
              <span className="font-semibold">-₹{booking.advancePaid}</span>
            </div>
            <div className="flex justify-between rounded-xl bg-[#0b2243] p-3 text-base font-extrabold text-white">
              <span>Baaki (Net Payable)</span>
              <span>₹{balanceDue}</span>
            </div>
          </div>

          {booking.status === 'checked_in' ? (
            <div className="mt-4 space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {(['UPI', 'Cash', 'Card'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMode(m)}
                    className={`flex items-center justify-center gap-1 rounded-xl border py-2 text-xs font-bold ${
                      paymentMode === m
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    <CreditCard className="h-3.5 w-3.5" /> {m}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-700"
              >
                <ReceiptIndianRupee className="h-4 w-4" /> Settle ₹{balanceDue} ({paymentMode}) &
                Check-out
              </button>
            </div>
          ) : (
            <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-center text-xs font-bold text-emerald-800">
              Settled via {booking.paymentMode || 'UPI'} · Checked Out
            </div>
          )}

          {settledToast && (
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-bold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" /> {settledToast}
            </div>
          )}

          <a
            href={`https://wa.me/91${booking.guestPhone}?text=${encodeURIComponent(whatsappBillText)}`}
            target="_blank"
            rel="noreferrer"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
          >
            <MessageCircle className="h-4 w-4" /> Send Bill Link on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
};

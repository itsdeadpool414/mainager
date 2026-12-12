import React from 'react';
import { BellRing, CheckCircle2, Truck, ReceiptIndianRupee } from 'lucide-react';
import { ServiceRequest, ServiceStatus } from '../types/pms';

interface RoomServiceModuleProps {
  services: ServiceRequest[];
  onUpdateStatus: (serviceId: string, nextStatus: ServiceStatus) => void;
}

export const RoomServiceModule: React.FC<RoomServiceModuleProps> = ({
  services,
  onUpdateStatus,
}) => {
  const newCount = services.filter((s) => s.status === 'new').length;
  const activeCount = services.filter((s) => s.status === 'on_the_way').length;

  return (
    <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono text-xs font-semibold uppercase text-blue-600">
            MODULE 4 · ROOM SERVICE WORKFLOW
          </span>
          <h2 className="mt-1 text-xl font-bold text-[#0b2243]">
            Staff Phone Queue: Nayi → On the way → Done
          </h2>
          <p className="text-xs text-slate-500">
            Clicking &ldquo;Delivered / Done&rdquo; automatically adds the charge to the guest&apos;s
            room bill.
          </p>
        </div>

        <div className="flex gap-2">
          <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800">
            {newCount} Nayi
          </span>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
            {activeCount} On the way
          </span>
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {(['new', 'on_the_way', 'done'] as ServiceStatus[]).map((col) => {
          const items = services.filter((s) => s.status === col);
          const colTitle =
            col === 'new' ? '1. Nayi Requests' : col === 'on_the_way' ? '2. On the way' : '3. Done & Billed';
          const colHeader =
            col === 'new'
              ? 'bg-rose-50 text-rose-800 border-rose-200'
              : col === 'on_the_way'
              ? 'bg-amber-50 text-amber-800 border-amber-200'
              : 'bg-emerald-50 text-emerald-800 border-emerald-200';

          return (
            <div key={col} className="rounded-xl border border-slate-200 bg-[#f8faff] p-3.5">
              <div className={`mb-3 rounded-lg border px-3 py-2 text-xs font-bold ${colHeader}`}>
                {colTitle} ({items.length})
              </div>

              <div className="space-y-2.5">
                {items.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-400">No items here</p>
                ) : (
                  items.map((srv) => (
                    <div
                      key={srv.id}
                      className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-blue-700">
                          ROOM {srv.roomNumber}
                        </span>
                        <span className="text-[11px] text-slate-400">{srv.createdAt}</span>
                      </div>
                      <p className="mt-1 text-sm font-bold text-[#0b2243]">
                        {srv.item} × {srv.quantity}
                      </p>
                      <p className="text-xs text-slate-500">
                        {srv.guestName} ·{' '}
                        {srv.price > 0 ? `₹${srv.price * srv.quantity}` : 'Complimentary'}
                      </p>

                      <div className="mt-3">
                        {col === 'new' && (
                          <button
                            onClick={() => onUpdateStatus(srv.id, 'on_the_way')}
                            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-500 py-1.5 text-xs font-bold text-white hover:bg-amber-600"
                          >
                            <Truck className="h-3.5 w-3.5" /> Accept · On the way
                          </button>
                        )}
                        {col === 'on_the_way' && (
                          <button
                            onClick={() => onUpdateStatus(srv.id, 'done')}
                            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Delivered → Add to Bill
                          </button>
                        )}
                        {col === 'done' && (
                          <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                            <ReceiptIndianRupee className="h-3.5 w-3.5" />
                            {srv.price > 0 ? 'Auto-added to Room Bill' : 'Completed'}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {newCount > 0 && (
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-2.5 text-xs font-semibold text-blue-800">
          <BellRing className="h-4 w-4 text-blue-600" />
          New requests appear here instantly from Room QR without calling reception.
        </div>
      )}
    </div>
  );
};

import React from 'react';
import { CalendarCheck, FileSpreadsheet, UserCheck } from 'lucide-react';
import { StaffMember } from '../types/pms';

interface StaffModuleProps {
  staff: StaffMember[];
  onToggleAttendance: (staffId: string) => void;
}

export const StaffModule: React.FC<StaffModuleProps> = ({ staff, onToggleAttendance }) => {
  return (
    <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-xs font-semibold uppercase text-blue-600">
            MODULE 9 · STAFF HAAZRI & SALARY SLIP
          </span>
          <h2 className="mt-1 text-xl font-bold text-[#0b2243]">
            Attendance (P/A), Shift & Advance Deduction
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
          <CalendarCheck className="h-3.5 w-3.5" /> Today: 12 Dec 2026
        </span>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {staff.map((member) => {
          const earnedGross = Math.round((member.monthlySalary / member.totalDays) * member.daysPresent);
          const netPayable = Math.max(0, earnedGross - member.advanceTaken);

          return (
            <div
              key={member.id}
              className="rounded-xl border border-slate-200 bg-[#f8faff] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-[#0b2243]">{member.name}</h3>
                  <p className="text-xs text-slate-500">
                    {member.role} · {member.shift} Shift
                  </p>
                </div>
                <button
                  onClick={() => onToggleAttendance(member.id)}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold ${
                    member.todayStatus === 'P'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-rose-600 text-white'
                  }`}
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  Today: {member.todayStatus === 'P' ? 'Present (P)' : 'Absent (A)'}
                </button>
              </div>

              <div className="mt-4 rounded-xl bg-white p-3 text-xs space-y-1.5 border border-slate-100">
                <div className="flex items-center gap-1.5 font-bold text-blue-700">
                  <FileSpreadsheet className="h-3.5 w-3.5" /> Salary Slip Preview
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Attendance</span>
                  <span className="font-bold text-[#0b2243]">
                    {member.daysPresent} / {member.totalDays} din
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Earned Salary (Base ₹{member.monthlySalary})</span>
                  <span>₹{earnedGross.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-rose-600">
                  <span>Advance Kata</span>
                  <span>-₹{member.advanceTaken.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-1.5 font-extrabold text-[#0b2243]">
                  <span>Net Salary Payable</span>
                  <span>₹{netPayable.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

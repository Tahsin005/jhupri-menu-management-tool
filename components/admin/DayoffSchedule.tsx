"use client";

import { useEffect, useState } from "react";
import { CalendarDays, X } from "lucide-react";

interface EmployeeDayoff {
  sl: number;
  name: string;
  shortName: string;
  designation: string;
  offDates: string[];
  remarks: string;
  styles: {
    dot: string;
    chip: string;
    chipActive: string;
    cellActive: string;
    badge: string;
    badgeActive: string;
    ring: string;
  };
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

const EMPLOYEE_DAYOFFS: EmployeeDayoff[] = [
  {
    sl: 1,
    name: "MD. SHAYAMUR RAHMAN SHAWON",
    shortName: "Shawon",
    designation: "Chef",
    offDates: ["2027-01-06", "2027-01-13", "2027-01-20", "2027-01-30"],
    remarks: "4 Days",
    styles: {
      dot: "bg-amber-400",
      chip: "bg-white/[0.04] border-white/[0.08] text-white/80 hover:bg-amber-500/10 hover:border-amber-400/30",
      chipActive: "bg-amber-500/20 border-amber-400/70 text-amber-100",
      cellActive: "bg-amber-500/20 border-amber-400/80 shadow-[0_0_0_1px_rgba(251,191,36,0.45)]",
      badge: "bg-amber-500/15 text-amber-200 border-amber-400/30",
      badgeActive: "bg-amber-400 text-[#1a0702] border-amber-300 font-bold",
      ring: "text-amber-200",
    },
  },
  {
    sl: 2,
    name: "MD. RUBEL ISLAM",
    shortName: "Rubel",
    designation: "Asst. Chef",
    offDates: ["2027-01-09", "2027-01-17", "2027-01-24", "2027-01-31"],
    remarks: "4 Days",
    styles: {
      dot: "bg-sky-400",
      chip: "bg-white/[0.04] border-white/[0.08] text-white/80 hover:bg-sky-500/10 hover:border-sky-400/30",
      chipActive: "bg-sky-500/20 border-sky-400/70 text-sky-100",
      cellActive: "bg-sky-500/20 border-sky-400/80 shadow-[0_0_0_1px_rgba(56,189,248,0.45)]",
      badge: "bg-sky-500/15 text-sky-200 border-sky-400/30",
      badgeActive: "bg-sky-400 text-[#071824] border-sky-300 font-bold",
      ring: "text-sky-200",
    },
  },
  {
    sl: 3,
    name: "SANJID HOSAIN SANIM",
    shortName: "Sanjid",
    designation: "Manager",
    offDates: ["2027-01-05", "2027-01-12", "2027-01-19", "2027-01-26"],
    remarks: "4 Days",
    styles: {
      dot: "bg-emerald-400",
      chip: "bg-white/[0.04] border-white/[0.08] text-white/80 hover:bg-emerald-500/10 hover:border-emerald-400/30",
      chipActive: "bg-emerald-500/20 border-emerald-400/70 text-emerald-100",
      cellActive: "bg-emerald-500/20 border-emerald-400/80 shadow-[0_0_0_1px_rgba(52,211,153,0.45)]",
      badge: "bg-emerald-500/15 text-emerald-200 border-emerald-400/30",
      badgeActive: "bg-emerald-400 text-[#041f15] border-emerald-300 font-bold",
      ring: "text-emerald-200",
    },
  },
  {
    sl: 4,
    name: "TAHSIN FERDOUS",
    shortName: "Tahsin",
    designation: "Service Executive",
    offDates: ["2027-01-03", "2027-01-10", "2027-01-23", "2027-01-27"],
    remarks: "4 Days",
    styles: {
      dot: "bg-violet-400",
      chip: "bg-white/[0.04] border-white/[0.08] text-white/80 hover:bg-violet-500/10 hover:border-violet-400/30",
      chipActive: "bg-violet-500/20 border-violet-400/70 text-violet-100",
      cellActive: "bg-violet-500/20 border-violet-400/80 shadow-[0_0_0_1px_rgba(167,139,250,0.45)]",
      badge: "bg-violet-500/15 text-violet-200 border-violet-400/30",
      badgeActive: "bg-violet-400 text-[#19092b] border-violet-300 font-bold",
      ring: "text-violet-200",
    },
  },
  {
    sl: 5,
    name: "MD. ASIF MIA",
    shortName: "Asif",
    designation: "Asst. Chef",
    offDates: ["2027-01-04", "2027-01-11", "2027-01-18", "2027-01-25"],
    remarks: "4 Days",
    styles: {
      dot: "bg-rose-400",
      chip: "bg-white/[0.04] border-white/[0.08] text-white/80 hover:bg-rose-500/10 hover:border-rose-400/30",
      chipActive: "bg-rose-500/20 border-rose-400/70 text-rose-100",
      cellActive: "bg-rose-500/20 border-rose-400/80 shadow-[0_0_0_1px_rgba(251,113,133,0.45)]",
      badge: "bg-rose-500/15 text-rose-200 border-rose-400/30",
      badgeActive: "bg-rose-400 text-[#28070e] border-rose-300 font-bold",
      ring: "text-rose-200",
    },
  },
];

// Build January 2027 calendar grid (Sun–Sat)
const JAN_2027_START_WEEKDAY = new Date(Date.UTC(2027, 0, 1)).getUTCDay(); // 5 (Friday)
const JAN_2027_DAYS = 31;

interface CalendarDay {
  day: number;
  iso: string;
  weekday: string;
  offEmployees: EmployeeDayoff[];
}

const CALENDAR_DAYS: CalendarDay[] = Array.from({ length: JAN_2027_DAYS }, (_, idx) => {
  const day = idx + 1;
  const iso = `2027-01-${String(day).padStart(2, "0")}`;
  const weekdayIdx = new Date(Date.UTC(2027, 0, day)).getUTCDay();
  const offEmployees = EMPLOYEE_DAYOFFS.filter((emp) => emp.offDates.includes(iso));
  return {
    day,
    iso,
    weekday: WEEKDAYS[weekdayIdx],
    offEmployees,
  };
});

const DAY_BY_ISO = new Map(CALENDAR_DAYS.map((d) => [d.iso, d]));

function getDhakaIsoWithOffset(dayOffset = 0): string {
  try {
    const base = new Date(Date.now() + dayOffset * 86_400_000);
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Dhaka",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(base);
  } catch {
    return "";
  }
}

function formatReadableDate(iso: string): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const date = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    weekday: "short",
  }).format(date);
}

/**
 * Interactive day-by-day monthly calendar for the Jhupri Jan'27 off-day plan.
 * Clicking a staff member (or a day containing them) highlights all of their off days.
 */
export default function DayoffSchedule() {
  const [selectedSl, setSelectedSl] = useState<number | null>(null);
  const [todayIso, setTodayIso] = useState<string>("");
  const [tomorrowIso, setTomorrowIso] = useState<string>("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setTodayIso(getDhakaIsoWithOffset(0));
      setTomorrowIso(getDhakaIsoWithOffset(1));
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const selectedEmployee =
    selectedSl !== null
      ? EMPLOYEE_DAYOFFS.find((emp) => emp.sl === selectedSl) ?? null
      : null;

  const todayOffEmployee = EMPLOYEE_DAYOFFS.find((emp) =>
    emp.offDates.includes(todayIso)
  );
  const tomorrowOffEmployee = EMPLOYEE_DAYOFFS.find((emp) =>
    emp.offDates.includes(tomorrowIso)
  );

  const toggleStaff = (sl: number) => {
    setSelectedSl((prev) => (prev === sl ? null : sl));
  };

  return (
    <section className="bg-[#160b05] border border-white/[0.08] rounded-2xl p-5 flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 p-2 rounded-xl bg-amber-500/15 border border-amber-400/25 text-amber-300 shrink-0">
            <CalendarDays className="w-4 h-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-white tracking-tight">
              অফ ডে ক্যালেন্ডার · January 2027
            </h2>
            <p className="text-xs text-white/50 mt-0.5">
              {todayOffEmployee
                ? `আজ অফ: ${todayOffEmployee.name} (${todayOffEmployee.designation})`
                : "কারও নামে ট্যাপ করলে তার সব অফ ডে হাইলাইট হবে"}
            </p>
          </div>
        </div>

        {selectedEmployee && (
          <button
            type="button"
            onClick={() => setSelectedSl(null)}
            className="min-h-[34px] px-3 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-xs font-medium text-white/75 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>সবাই দেখান</span>
          </button>
        )}
      </div>


      <div className="flex flex-wrap gap-2">
        {EMPLOYEE_DAYOFFS.map((emp) => {
          const isSelected = selectedSl === emp.sl;
          const isDimmed = selectedSl !== null && !isSelected;
          return (
            <button
              key={emp.sl}
              type="button"
              onClick={() => toggleStaff(emp.sl)}
              aria-pressed={isSelected}
              className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-left transition-all cursor-pointer active:scale-[0.98] flex items-center gap-2 ${isSelected ? emp.styles.chipActive : emp.styles.chip
                } ${isDimmed ? "opacity-45 hover:opacity-85" : ""}`}
            >
              <span
                className={`w-2.5 h-2.5 rounded-full shrink-0 ${emp.styles.dot}`}
                aria-hidden="true"
              />
              <span className="flex flex-col leading-tight">
                <span className="text-xs sm:text-sm font-semibold whitespace-nowrap">
                  {emp.shortName}
                </span>
                <span className="text-[10px] opacity-65 whitespace-nowrap">
                  {emp.designation}
                </span>
              </span>
            </button>
          );
        })}
      </div>


      {selectedEmployee && (
        <div
          className={`rounded-xl border px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${selectedEmployee.styles.chipActive}`}
        >
          <div className="min-w-0">
            <div className="text-sm font-semibold text-white">
              {selectedEmployee.name}
            </div>
            <div className="text-xs opacity-80">
              {selectedEmployee.designation} · {selectedEmployee.remarks}
            </div>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap shrink-0">
            {selectedEmployee.offDates.map((iso) => {
              const info = DAY_BY_ISO.get(iso);
              return (
                <span
                  key={iso}
                  className={`px-2 py-0.5 rounded-md border text-[11px] tabular-nums ${selectedEmployee.styles.badgeActive}`}
                >
                  {info?.day} Jan ({info?.weekday})
                </span>
              );
            })}
          </div>
        </div>
      )}


      <div className="flex flex-col gap-1.5">
        <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              className="text-center text-[10px] sm:text-xs font-semibold uppercase tracking-wide text-white/45 py-1"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
          {Array.from({ length: JAN_2027_START_WEEKDAY }).map((_, i) => (
            <div
              key={`pad-${i}`}
              className="min-h-[58px] sm:min-h-[72px] rounded-xl bg-white/[0.01] border border-white/[0.03]"
              aria-hidden="true"
            />
          ))}

          {CALENDAR_DAYS.map((cell) => {
            const isToday = cell.iso === todayIso;
            const matchedEmp = selectedEmployee
              ? cell.offEmployees.find((e) => e.sl === selectedEmployee.sl) ?? null
              : null;
            const primaryEmp = cell.offEmployees[0] ?? null;
            const isHighlighted = Boolean(matchedEmp);
            const isDimmed = selectedEmployee !== null && !isHighlighted;
            const isClickable = cell.offEmployees.length > 0;

            return (
              <button
                key={cell.iso}
                type="button"
                disabled={!isClickable}
                onClick={() => primaryEmp && toggleStaff(primaryEmp.sl)}
                title={
                  primaryEmp
                    ? `${cell.day} Jan (${cell.weekday}) — ${primaryEmp.name} (${primaryEmp.designation})`
                    : `${cell.day} Jan (${cell.weekday})`
                }
                className={`relative min-h-[58px] sm:min-h-[72px] rounded-xl border p-1.5 sm:p-2 flex flex-col justify-between text-left transition-all ${
                  isHighlighted && matchedEmp
                    ? matchedEmp.styles.cellActive
                    : isToday
                      ? "bg-amber-400/15 border-amber-400/80 shadow-[0_0_16px_rgba(251,191,36,0.2)]"
                      : primaryEmp
                        ? "bg-white/[0.03] border-white/[0.09] hover:bg-white/[0.06]"
                        : "bg-white/[0.015] border-white/[0.04]"
                } ${isDimmed && !isToday ? "opacity-25 hover:opacity-55" : isDimmed && isToday ? "opacity-75 hover:opacity-100" : ""} ${
                  isToday ? "ring-2 ring-amber-400 ring-offset-1 ring-offset-[#160b05]" : ""
                } ${isClickable ? "cursor-pointer active:scale-[0.97]" : "cursor-default"}`}
              >
                <div className="flex items-center justify-between w-full gap-1">
                  <span
                    className={`inline-flex items-center justify-center tabular-nums leading-none ${
                      isToday
                        ? "px-1.5 py-0.5 rounded-md bg-amber-400 text-[#1a0702] text-[11px] sm:text-xs font-black"
                        : isHighlighted && matchedEmp
                          ? `${matchedEmp.styles.ring} text-xs sm:text-sm font-semibold`
                          : primaryEmp
                            ? "text-white/90 text-xs sm:text-sm font-semibold"
                            : "text-white/35 text-xs sm:text-sm font-semibold"
                    }`}
                  >
                    {cell.day}
                  </span>
                  {isToday && (
                    <span className="text-[9px] font-bold uppercase text-amber-300 leading-none">
                      আজ
                    </span>
                  )}
                </div>

                {primaryEmp && (
                  <div className="flex flex-col gap-0.5 w-full mt-1">
                    {cell.offEmployees.map((emp) => {
                      const active = selectedSl === emp.sl;
                      return (
                        <span
                          key={emp.sl}
                          className={`w-full truncate rounded-md border px-1 py-0.5 text-[9px] sm:text-[11px] leading-tight text-center ${active ? emp.styles.badgeActive : emp.styles.badge
                            }`}
                        >
                          {emp.shortName}
                        </span>
                      );
                    })}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2 pt-2 border-t border-white/[0.06]">
        {tomorrowIso && (
          <div className="flex items-center justify-between gap-3 flex-wrap rounded-xl bg-white/[0.03] border border-white/[0.08] px-3.5 py-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                  tomorrowOffEmployee ? tomorrowOffEmployee.styles.dot : "bg-white/25"
                }`}
                aria-hidden="true"
              />
              <span className="text-xs sm:text-sm text-white/60 shrink-0">
                আগামীকাল অফ:
              </span>
              {tomorrowOffEmployee ? (
                <button
                  type="button"
                  onClick={() => toggleStaff(tomorrowOffEmployee.sl)}
                  className="text-xs sm:text-sm font-semibold text-white hover:text-amber-200 transition-colors cursor-pointer text-left truncate"
                >
                  {tomorrowOffEmployee.name}
                  <span className="text-white/50 font-normal ml-1.5">
                    ({tomorrowOffEmployee.designation})
                  </span>
                </button>
              ) : (
                <span className="text-xs sm:text-sm font-medium text-white/70">
                  কারও অফ ডে নেই
                </span>
              )}
            </div>
            <span className="text-[11px] text-white/45 tabular-nums shrink-0">
              {formatReadableDate(tomorrowIso)}
            </span>
          </div>
        )}

        <p className="text-xs text-white/45">
          <span className="font-semibold text-white/65">NOTE:</span> Management can
          change or dismiss any offday.
        </p>
      </div>
    </section>
  );
}

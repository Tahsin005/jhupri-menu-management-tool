"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  DAYOFF_ROSTERS,
  findOffStaffByDate,
  MonthlyRoster,
  STAFF_DIRECTORY,
  StaffMember,
} from "./dayoff-rosters";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

interface CalendarDay {
  day: number;
  iso: string;
  weekday: string;
  offEmployees: StaffMember[];
}

function buildCalendarDays(roster: MonthlyRoster): {
  startWeekday: number;
  days: CalendarDay[];
  dayByIso: Map<string, CalendarDay>;
} {
  const daysInMonth = new Date(
    Date.UTC(roster.year, roster.monthIndex + 1, 0)
  ).getUTCDate();
  const startWeekday = new Date(
    Date.UTC(roster.year, roster.monthIndex, 1)
  ).getUTCDay();
  const monthStr = String(roster.monthIndex + 1).padStart(2, "0");

  const days: CalendarDay[] = Array.from({ length: daysInMonth }, (_, idx) => {
    const day = idx + 1;
    const iso = `${roster.year}-${monthStr}-${String(day).padStart(2, "0")}`;
    const weekdayIdx = new Date(
      Date.UTC(roster.year, roster.monthIndex, day)
    ).getUTCDay();
    const offEmployees = STAFF_DIRECTORY.filter((emp) =>
      (roster.offDatesBySl[emp.sl] ?? []).includes(iso)
    );
    return {
      day,
      iso,
      weekday: WEEKDAYS[weekdayIdx],
      offEmployees,
    };
  });

  return {
    startWeekday,
    days,
    dayByIso: new Map(days.map((d) => [d.iso, d])),
  };
}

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
 * Interactive multi-month dayoff calendar for the Admin Panel.
 * Automatically opens on the current Asia/Dhaka month (falling back to the latest
 * roster) and lets staff switch months or click any name to highlight their off days.
 */
export default function DayoffSchedule() {
  const defaultRosterKey =
    DAYOFF_ROSTERS[DAYOFF_ROSTERS.length - 1]?.key ?? "2026-12";
  const [activeMonthKey, setActiveMonthKey] = useState<string>(defaultRosterKey);
  const [selectedSl, setSelectedSl] = useState<number | null>(null);
  const [todayIso, setTodayIso] = useState<string>("");
  const [tomorrowIso, setTomorrowIso] = useState<string>("");

  useEffect(() => {
    const timer = setTimeout(() => {
      const today = getDhakaIsoWithOffset(0);
      const tomorrow = getDhakaIsoWithOffset(1);
      setTodayIso(today);
      setTomorrowIso(tomorrow);

      const currentMonthKey = today.slice(0, 7);
      if (DAYOFF_ROSTERS.some((r) => r.key === currentMonthKey)) {
        setActiveMonthKey(currentMonthKey);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const activeRosterIndex = Math.max(
    0,
    DAYOFF_ROSTERS.findIndex((r) => r.key === activeMonthKey)
  );
  const activeRoster = DAYOFF_ROSTERS[activeRosterIndex];
  const canGoPrev = activeRosterIndex > 0;
  const canGoNext = activeRosterIndex < DAYOFF_ROSTERS.length - 1;

  const { startWeekday, days, dayByIso } = useMemo(
    () => buildCalendarDays(activeRoster),
    [activeRoster]
  );

  const selectedEmployee =
    selectedSl !== null
      ? STAFF_DIRECTORY.find((emp) => emp.sl === selectedSl) ?? null
      : null;

  const selectedOffDates = selectedEmployee
    ? activeRoster.offDatesBySl[selectedEmployee.sl] ?? []
    : [];

  const todayOffEmployees = findOffStaffByDate(todayIso);
  const todayOffEmployee = todayOffEmployees[0] ?? null;
  const tomorrowOffEmployees = findOffStaffByDate(tomorrowIso);
  const tomorrowOffEmployee = tomorrowOffEmployees[0] ?? null;

  const toggleStaff = (sl: number) => {
    setSelectedSl((prev) => (prev === sl ? null : sl));
  };

  const jumpToDateRoster = (iso: string, sl: number) => {
    const monthKey = iso.slice(0, 7);
    if (DAYOFF_ROSTERS.some((r) => r.key === monthKey)) {
      setActiveMonthKey(monthKey);
    }
    setSelectedSl((prev) =>
      prev === sl && activeMonthKey === monthKey ? null : sl
    );
  };

  const activeShortMonth = SHORT_MONTHS[activeRoster.monthIndex];

  return (
    <section className="bg-[#160b05] border border-white/[0.08] rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
      <div className="flex items-start sm:items-center justify-between gap-3 flex-wrap">
        <div className="flex items-start gap-2.5 min-w-0">
          <span className="mt-0.5 p-2 rounded-xl bg-amber-500/15 border border-amber-400/25 text-amber-300 shrink-0">
            <CalendarDays className="w-4 h-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-white tracking-tight">
              অফ ডে ক্যালেন্ডার · {activeRoster.label}
            </h2>
            <p className="text-xs text-white/50 mt-0.5">
              {todayOffEmployee
                ? `আজ অফ: ${todayOffEmployee.shortName} (${todayOffEmployee.designation})`
                : "কারও নামে ট্যাপ করে তার অফ ডে দেখুন"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex items-center bg-white/[0.04] border border-white/[0.08] rounded-xl p-0.5">
            <button
              type="button"
              disabled={!canGoPrev}
              onClick={() =>
                canGoPrev &&
                setActiveMonthKey(DAYOFF_ROSTERS[activeRosterIndex - 1].key)
              }
              aria-label="আগের মাস"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white/70 hover:text-white hover:bg-white/[0.08] disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>

            <select
              value={activeRoster.key}
              onChange={(e) => setActiveMonthKey(e.target.value)}
              aria-label="মাস নির্বাচন করুন"
              className="h-8 bg-transparent px-2 text-xs sm:text-sm font-semibold text-white focus:outline-none cursor-pointer"
            >
              {DAYOFF_ROSTERS.map((roster) => (
                <option
                  key={roster.key}
                  value={roster.key}
                  className="bg-[#160b05] text-white"
                >
                  {roster.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={!canGoNext}
              onClick={() =>
                canGoNext &&
                setActiveMonthKey(DAYOFF_ROSTERS[activeRosterIndex + 1].key)
              }
              aria-label="পরের মাস"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white/70 hover:text-white hover:bg-white/[0.08] disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {selectedEmployee && (
            <button
              type="button"
              onClick={() => setSelectedSl(null)}
              className="h-9 px-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-xs font-medium text-white/75 flex items-center gap-1 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>সবাই</span>
            </button>
          )}
        </div>
      </div>


      <div className="flex flex-wrap gap-1.5 sm:gap-2">
        {STAFF_DIRECTORY.map((emp) => {
          const isSelected = selectedSl === emp.sl;
          const isDimmed = selectedSl !== null && !isSelected;
          return (
            <button
              key={emp.sl}
              type="button"
              onClick={() => toggleStaff(emp.sl)}
              aria-pressed={isSelected}
              title={`${emp.name} (${emp.designation})`}
              className={`min-h-[36px] sm:min-h-[40px] px-2.5 sm:px-3 py-1 rounded-xl border text-left transition-all cursor-pointer active:scale-[0.97] flex items-center gap-1.5 sm:gap-2 ${isSelected ? emp.styles.chipActive : emp.styles.chip
                } ${isDimmed ? "opacity-40 hover:opacity-80" : ""}`}
            >
              <span
                className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full shrink-0 ${emp.styles.dot}`}
                aria-hidden="true"
              />
              <span className="text-xs sm:text-sm font-semibold whitespace-nowrap">
                {emp.shortName}
              </span>
              <span className="hidden sm:inline text-[11px] opacity-55 whitespace-nowrap">
                {emp.designation}
              </span>
            </button>
          );
        })}
      </div>


      {selectedEmployee && (
        <div
          className={`rounded-xl border px-3.5 py-3 flex flex-col gap-2 ${selectedEmployee.styles.summaryCard}`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`w-2.5 h-2.5 rounded-full shrink-0 ${selectedEmployee.styles.dot}`}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-white truncate">
                  {selectedEmployee.name}
                </div>
                <div className="text-[11px] text-white/55">
                  {selectedEmployee.designation} · {activeRoster.fullLabel}
                </div>
              </div>
            </div>
            <span className="text-[11px] font-medium text-white/65 px-2 py-0.5 rounded-md bg-white/[0.06] border border-white/[0.08] shrink-0">
              {selectedOffDates.length} Days
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-white/[0.06]">
            {selectedOffDates.map((iso) => {
              const info = dayByIso.get(iso);
              return (
                <span
                  key={iso}
                  className={`px-2 py-0.5 rounded-md border text-[11px] font-medium tabular-nums ${selectedEmployee.styles.summaryChip}`}
                >
                  {info?.day} {activeShortMonth} · {info?.weekday}
                </span>
              );
            })}
          </div>
        </div>
      )}


      <div className="flex flex-col gap-1">
        <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              className="text-center text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-white/40 py-1"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
          {Array.from({ length: startWeekday }).map((_, i) => (
            <div
              key={`pad-${i}`}
              className="h-[52px] sm:h-[70px] rounded-xl bg-white/[0.01]"
              aria-hidden="true"
            />
          ))}

          {days.map((cell) => {
            const isToday = cell.iso === todayIso;
            const matchedEmp = selectedEmployee
              ? cell.offEmployees.find((e) => e.sl === selectedEmployee.sl) ??
              null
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
                    ? `${cell.day} ${activeShortMonth} (${cell.weekday}) — ${primaryEmp.name} (${primaryEmp.designation})`
                    : `${cell.day} ${activeShortMonth} (${cell.weekday})`
                }
                className={`relative h-[52px] sm:h-[70px] rounded-xl border p-1 sm:p-2 flex flex-col items-center justify-center sm:items-stretch sm:justify-between gap-1 transition-all ${isHighlighted && matchedEmp
                    ? matchedEmp.styles.cellSelected
                    : isToday
                      ? "bg-amber-400/15 border-amber-400/80 shadow-[0_0_14px_rgba(251,191,36,0.2)]"
                      : primaryEmp
                        ? "bg-white/[0.03] border-white/[0.08] hover:bg-white/[0.06]"
                        : "bg-white/[0.01] border-white/[0.03]"
                  } ${isDimmed && !isToday
                    ? "opacity-25 hover:opacity-55"
                    : isDimmed && isToday
                      ? "opacity-80 hover:opacity-100"
                      : ""
                  } ${isToday
                    ? "ring-2 ring-amber-400 ring-offset-1 ring-offset-[#160b05]"
                    : ""
                  } ${isClickable ? "cursor-pointer active:scale-[0.95]" : "cursor-default"
                  }`}
              >
                <div className="flex items-center justify-center sm:justify-between w-full">
                  <span
                    className={`inline-flex items-center justify-center tabular-nums leading-none ${isHighlighted && matchedEmp
                        ? `${matchedEmp.styles.daySelected} text-sm font-black`
                        : isToday
                          ? "px-1.5 py-0.5 rounded-md bg-amber-400 text-[#1a0702] text-[11px] sm:text-xs font-black"
                          : primaryEmp
                            ? "text-white/90 text-xs sm:text-sm font-semibold"
                            : "text-white/30 text-xs sm:text-sm font-medium"
                      }`}
                  >
                    {cell.day}
                  </span>
                  {isToday && (
                    <span className="hidden sm:inline text-[9px] font-bold text-amber-300 leading-none">
                      আজ
                    </span>
                  )}
                </div>


                {primaryEmp && (
                  <div className="sm:hidden flex items-center justify-center">
                    {isHighlighted && matchedEmp ? (
                      <span
                        className={`text-[9px] font-black tracking-wider uppercase leading-none ${matchedEmp.styles.offLabel}`}
                      >
                        OFF
                      </span>
                    ) : (
                      <div className="flex items-center gap-0.5">
                        {cell.offEmployees.map((emp) => (
                          <span
                            key={emp.sl}
                            className={`w-2 h-2 rounded-full ${emp.styles.dot}`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}


                {primaryEmp && (
                  <div className="hidden sm:flex flex-col gap-0.5 w-full">
                    {cell.offEmployees.map((emp) => {
                      const active = selectedSl === emp.sl;
                      return (
                        <span
                          key={emp.sl}
                          className={`w-full rounded-md border px-1 py-0.5 text-[11px] leading-tight text-center ${active ? emp.styles.badgeActive : emp.styles.badge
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


      <div className="flex flex-col gap-2 pt-3 border-t border-white/[0.06]">
        {tomorrowIso && (
          <div className="flex items-center justify-between gap-2.5 flex-wrap rounded-xl bg-white/[0.03] border border-white/[0.08] px-3 py-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${tomorrowOffEmployee
                    ? tomorrowOffEmployee.styles.dot
                    : "bg-white/25"
                  }`}
                aria-hidden="true"
              />
              <span className="text-xs text-white/55 shrink-0">
                আগামীকাল অফ:
              </span>
              {tomorrowOffEmployee ? (
                <button
                  type="button"
                  onClick={() =>
                    jumpToDateRoster(tomorrowIso, tomorrowOffEmployee.sl)
                  }
                  className="text-xs sm:text-sm font-semibold text-white hover:text-amber-200 transition-colors cursor-pointer text-left truncate"
                >
                  {tomorrowOffEmployee.name}
                  <span className="text-white/45 font-normal ml-1">
                    ({tomorrowOffEmployee.designation})
                  </span>
                </button>
              ) : (
                <span className="text-xs sm:text-sm font-medium text-white/65">
                  কারও অফ ডে নেই
                </span>
              )}
            </div>
            <span className="text-[11px] text-white/45 tabular-nums shrink-0">
              {formatReadableDate(tomorrowIso)}
            </span>
          </div>
        )}

        <p className="text-[11px] text-white/40">
          <span className="font-semibold text-white/60">NOTE:</span> Management
          can change or dismiss any offday.
        </p>
      </div>
    </section>
  );
}

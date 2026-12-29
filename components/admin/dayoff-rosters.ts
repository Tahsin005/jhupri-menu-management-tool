export interface StaffMember {
  sl: number;
  name: string;
  shortName: string;
  designation: string;
  styles: {
    dot: string;
    chip: string;
    chipActive: string;
    cellSelected: string;
    daySelected: string;
    offLabel: string;
    summaryCard: string;
    summaryChip: string;
    badge: string;
    badgeActive: string;
  };
}

export interface MonthlyRoster {
  /** YYYY-MM key matching Asia/Dhaka date prefix */
  key: string;
  year: number;
  /** 0-indexed month (0 = January, 11 = December) */
  monthIndex: number;
  label: string;
  fullLabel: string;
  /** Staff SL number -> array of YYYY-MM-DD off dates */
  offDatesBySl: Record<number, string[]>;
  remarks?: string;
}

export const STAFF_DIRECTORY: StaffMember[] = [
  {
    sl: 1,
    name: "MD. SHAYAMUR RAHMAN SHAWON",
    shortName: "Shawon",
    designation: "Chef",
    styles: {
      dot: "bg-amber-400",
      chip: "bg-white/[0.03] border-white/[0.08] text-white/75 hover:bg-amber-500/10 hover:border-amber-400/30",
      chipActive: "bg-amber-500/15 border-amber-400/60 text-amber-100",
      cellSelected:
        "bg-amber-400 border-amber-300 shadow-[0_6px_18px_rgba(251,191,36,0.28)]",
      daySelected: "text-[#1a0702]",
      offLabel: "text-[#1a0702]/75",
      summaryCard: "bg-amber-500/[0.07] border-amber-400/30",
      summaryChip: "bg-amber-500/15 border-amber-400/30 text-amber-100",
      badge: "bg-amber-500/15 text-amber-200 border-amber-400/25",
      badgeActive: "bg-[#1a0702]/15 text-[#1a0702] border-[#1a0702]/20 font-bold",
    },
  },
  {
    sl: 2,
    name: "MD. RUBEL ISLAM",
    shortName: "Rubel",
    designation: "Asst. Chef",
    styles: {
      dot: "bg-sky-400",
      chip: "bg-white/[0.03] border-white/[0.08] text-white/75 hover:bg-sky-500/10 hover:border-sky-400/30",
      chipActive: "bg-sky-500/15 border-sky-400/60 text-sky-100",
      cellSelected:
        "bg-sky-400 border-sky-300 shadow-[0_6px_18px_rgba(56,189,248,0.28)]",
      daySelected: "text-[#071824]",
      offLabel: "text-[#071824]/75",
      summaryCard: "bg-sky-500/[0.07] border-sky-400/30",
      summaryChip: "bg-sky-500/15 border-sky-400/30 text-sky-100",
      badge: "bg-sky-500/15 text-sky-200 border-sky-400/25",
      badgeActive: "bg-[#071824]/15 text-[#071824] border-[#071824]/20 font-bold",
    },
  },
  {
    sl: 3,
    name: "SANJID HOSAIN SANIM",
    shortName: "Sanjid",
    designation: "Manager",
    styles: {
      dot: "bg-emerald-400",
      chip: "bg-white/[0.03] border-white/[0.08] text-white/75 hover:bg-emerald-500/10 hover:border-emerald-400/30",
      chipActive: "bg-emerald-500/15 border-emerald-400/60 text-emerald-100",
      cellSelected:
        "bg-emerald-400 border-emerald-300 shadow-[0_6px_18px_rgba(52,211,153,0.28)]",
      daySelected: "text-[#041f15]",
      offLabel: "text-[#041f15]/75",
      summaryCard: "bg-emerald-500/[0.07] border-emerald-400/30",
      summaryChip: "bg-emerald-500/15 border-emerald-400/30 text-emerald-100",
      badge: "bg-emerald-500/15 text-emerald-200 border-emerald-400/25",
      badgeActive: "bg-[#041f15]/15 text-[#041f15] border-[#041f15]/20 font-bold",
    },
  },
  {
    sl: 4,
    name: "TAHSIN FERDOUS",
    shortName: "Tahsin",
    designation: "Service Executive",
    styles: {
      dot: "bg-violet-400",
      chip: "bg-white/[0.03] border-white/[0.08] text-white/75 hover:bg-violet-500/10 hover:border-violet-400/30",
      chipActive: "bg-violet-500/15 border-violet-400/60 text-violet-100",
      cellSelected:
        "bg-violet-400 border-violet-300 shadow-[0_6px_18px_rgba(167,139,250,0.28)]",
      daySelected: "text-[#19092b]",
      offLabel: "text-[#19092b]/75",
      summaryCard: "bg-violet-500/[0.07] border-violet-400/30",
      summaryChip: "bg-violet-500/15 border-violet-400/30 text-violet-100",
      badge: "bg-violet-500/15 text-violet-200 border-violet-400/25",
      badgeActive: "bg-[#19092b]/15 text-[#19092b] border-[#19092b]/20 font-bold",
    },
  },
  {
    sl: 5,
    name: "MD. ASIF MIA",
    shortName: "Asif",
    designation: "Asst. Chef",
    styles: {
      dot: "bg-rose-400",
      chip: "bg-white/[0.03] border-white/[0.08] text-white/75 hover:bg-rose-500/10 hover:border-rose-400/30",
      chipActive: "bg-rose-500/15 border-rose-400/60 text-rose-100",
      cellSelected:
        "bg-rose-400 border-rose-300 shadow-[0_6px_18px_rgba(251,113,133,0.28)]",
      daySelected: "text-[#28070e]",
      offLabel: "text-[#28070e]/75",
      summaryCard: "bg-rose-500/[0.07] border-rose-400/30",
      summaryChip: "bg-rose-500/15 border-rose-400/30 text-rose-100",
      badge: "bg-rose-500/15 text-rose-200 border-rose-400/25",
      badgeActive: "bg-[#28070e]/15 text-[#28070e] border-[#28070e]/20 font-bold",
    },
  },
];

/**
 * Chronologically ordered monthly dayoff rosters.
 * To add a future month, append a new MonthlyRoster entry below.
 */
export const DAYOFF_ROSTERS: MonthlyRoster[] = [
  {
    key: "2026-12",
    year: 2026,
    monthIndex: 11,
    label: "Dec'26",
    fullLabel: "December 2026",
    remarks: "4 Days",
    offDatesBySl: {
      1: ["2026-12-06", "2026-12-14", "2026-12-22", "2026-12-30"],
      2: ["2026-12-02", "2026-12-13", "2026-12-21", "2026-12-29"],
      3: ["2026-12-01", "2026-12-09", "2026-12-20", "2026-12-28"],
      4: ["2026-12-07", "2026-12-15", "2026-12-19", "2026-12-23"],
      5: ["2026-12-05", "2026-12-08", "2026-12-16", "2026-12-27"],
    },
  },
  {
    key: "2027-01",
    year: 2027,
    monthIndex: 0,
    label: "Jan'27",
    fullLabel: "January 2027",
    remarks: "4 Days",
    offDatesBySl: {
      1: ["2027-01-06", "2027-01-13", "2027-01-20", "2027-01-30"],
      2: ["2027-01-09", "2027-01-17", "2027-01-24", "2027-01-31"],
      3: ["2027-01-05", "2027-01-12", "2027-01-19", "2027-01-26"],
      4: ["2027-01-03", "2027-01-10", "2027-01-23", "2027-01-27"],
      5: ["2027-01-04", "2027-01-11", "2027-01-18", "2027-01-25"],
    },
  },
];

/**
 * Finds the staff member(s) scheduled off on a specific YYYY-MM-DD across all rosters.
 */
export function findOffStaffByDate(iso: string): StaffMember[] {
  if (!iso) return [];
  const monthKey = iso.slice(0, 7);
  const roster = DAYOFF_ROSTERS.find((r) => r.key === monthKey);
  if (!roster) return [];
  return STAFF_DIRECTORY.filter((emp) =>
    (roster.offDatesBySl[emp.sl] ?? []).includes(iso)
  );
}

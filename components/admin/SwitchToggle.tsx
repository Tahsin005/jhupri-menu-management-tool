"use client";

interface SwitchToggleProps {
  enabled: boolean;
  saving: boolean;
  onToggle: () => void;
  label?: string;
  title: string;
}

/**
 * Restrained accessible switch with a 44px touch target for TV visibility flags.
 */
export default function SwitchToggle({
  enabled,
  saving,
  onToggle,
  label,
  title,
}: SwitchToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={title}
      onClick={onToggle}
      disabled={saving}
      title={title}
      className={`inline-flex items-center gap-2.5 min-h-[44px] px-3 py-2 rounded-xl border transition-all cursor-pointer active:scale-[0.98] disabled:opacity-50 shrink-0 ${
        enabled
          ? "bg-emerald-500/15 hover:bg-emerald-500/20 border-emerald-500/35"
          : "bg-rose-500/10 hover:bg-rose-500/15 border-rose-500/25"
      }`}
    >
      {label && (
        <span className="text-xs font-medium text-white/75">{label}</span>
      )}
      <span
        className={`text-xs font-semibold tabular-nums ${
          enabled ? "text-emerald-300" : "text-rose-300"
        }`}
      >
        {enabled ? "চালু" : "বন্ধ"}
      </span>
      <span
        className={`w-9 h-5 rounded-full transition-colors relative inline-flex items-center p-0.5 ${
          enabled ? "bg-emerald-500" : "bg-rose-500/40"
        }`}
      >
        <span
          className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
            enabled ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </span>
    </button>
  );
}

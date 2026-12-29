"use client";

interface SwitchToggleProps {
  enabled: boolean;
  saving: boolean;
  onToggle: () => void;
  label?: string;
  title: string;
}

/**
 * Quiet, accessible switch with a 44px touch target and no outer box clutter.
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
      className="inline-flex items-center gap-2.5 min-h-[44px] px-1 rounded-xl transition-opacity cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/35"
    >
      {label && (
        <span className="text-xs font-medium text-white/55">{label}</span>
      )}
      <span
        className={`text-xs font-medium tabular-nums ${
          enabled ? "text-emerald-300" : "text-white/45"
        }`}
      >
        {enabled ? "চালু" : "বন্ধ"}
      </span>
      <span
        className={`w-10 h-6 rounded-full transition-colors duration-200 relative inline-flex items-center p-0.5 ${
          enabled
            ? "bg-emerald-500"
            : "bg-white/[0.14] border border-white/[0.1]"
        }`}
      >
        <span
          className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
            enabled ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </span>
    </button>
  );
}

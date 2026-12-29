"use client";

import { useEffect } from "react";
import { AlertTriangle, Loader2, RotateCcw, X } from "lucide-react";

interface ConfirmResetModalProps {
  open: boolean;
  title: string;
  subtitle: string;
  description: React.ReactNode;
  saving: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

/**
 * Shared confirmation dialog for destructive counter resets in the admin panel.
 */
export default function ConfirmResetModal({
  open,
  title,
  subtitle,
  description,
  saving,
  onClose,
  onConfirm,
}: ConfirmResetModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saving) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, saving, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 admin-modal-backdrop"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-sm bg-[#180c06] border border-white/10 rounded-2xl p-6 shadow-2xl shadow-black flex flex-col gap-5 admin-modal-panel font-admin"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">{title}</h3>
              <p className="text-xs text-white/50">{subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="text-white/40 hover:text-white transition-colors p-2.5 -mr-2.5 -mt-2.5 rounded-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-white/75 leading-relaxed">{description}</p>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-white/[0.08]">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-white/80 hover:text-white text-sm font-medium transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
          >
            বাতিল
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={saving}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-sm font-semibold transition-all cursor-pointer flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/60"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <RotateCcw className="w-4 h-4" />
            )}
            <span>হ্যাঁ, রিসেট করুন</span>
          </button>
        </div>
      </div>
    </div>
  );
}

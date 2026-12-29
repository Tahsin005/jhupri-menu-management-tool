"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Image from "next/image";
import {
  Check,
  ExternalLink,
  Minus,
  Plus,
  RotateCcw,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { getPusherClient } from "@/lib/pusher-client";
import {
  CATEGORY_LABELS,
  CornSpotlightPosition,
  ITEM_BN,
  ITEM_PRICES,
  MenuData,
  MenuItem,
} from "@/components/menu-constants";
import ConfirmResetModal from "@/components/admin/ConfirmResetModal";
import DayoffSchedule from "@/components/admin/DayoffSchedule";
import SwitchToggle from "@/components/admin/SwitchToggle";

const getNowMs = () => Date.now();

const CORN_INTERVAL_PRESETS = [
  { label: "১৫স", value: 15 },
  { label: "৩০স", value: 30 },
  { label: "৪৫স", value: 45 },
  { label: "৬০স", value: 60 },
];

const CORN_STEAMING_PRESETS = [
  { label: "১০মি", value: 10 },
  { label: "১৫মি", value: 15 },
  { label: "২০মি", value: 20 },
  { label: "২৫মি", value: 25 },
  { label: "৩০মি", value: 30 },
];

const CORN_POSITION_OPTIONS: {
  value: CornSpotlightPosition;
  label: string;
  desc: string;
}[] = [
  {
    value: "right-photo",
    label: "ছবির উপর (ডান পাশে)",
    desc: "পুরো মেনু দৃশ্যমান থাকবে",
  },
  {
    value: "right-column",
    label: "ডান কলাম",
    desc: "ফুচকা ও চটপটি দৃশ্যমান থাকবে",
  },
  {
    value: "full",
    label: "ফুল স্ক্রিন",
    desc: "সম্পূর্ণ মেনু জুড়ে দেখাবে",
  },
];

const CATEGORIES = ["fuchka", "chatpati", "corn"] as const;

type AdminTab = "counter" | "tv" | "dayoff";

const ADMIN_TABS: { id: AdminTab; label: string }[] = [
  { id: "counter", label: "কাউন্টার" },
  { id: "tv", label: "টিভি" },
  { id: "dayoff", label: "অফ ডে" },
];

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>("counter");
  const [data, setData] = useState<MenuData | null>(null);
  const [orderInput, setOrderInput] = useState("");
  const [saving, setSaving] = useState<string | null>(null);
  const [orderSaving, setOrderSaving] = useState(false);
  const [nextOrderSaving, setNextOrderSaving] = useState(false);
  const [prevOrderSaving, setPrevOrderSaving] = useState(false);
  const [resetOrderSaving, setResetOrderSaving] = useState(false);
  const [showResetOrderModal, setShowResetOrderModal] = useState(false);
  const [showOrdersSaving, setShowOrdersSaving] = useState(false);
  const [showPayFirstSaving, setShowPayFirstSaving] = useState(false);
  const [cornIntervalInput, setCornIntervalInput] = useState("30");
  const [cornIntervalSaving, setCornIntervalSaving] = useState(false);
  const [cornPositionSaving, setCornPositionSaving] = useState(false);
  const lastCornIntervalRef = useRef(30);
  const [cornSteamingMinutesInput, setCornSteamingMinutesInput] = useState("20");
  const [cornSteamingSaving, setCornSteamingSaving] = useState(false);
  const [nowMs, setNowMs] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [orderFlash, setOrderFlash] = useState(false);
  const orderFlashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerOrderFlash = useCallback(() => {
    if (orderFlashTimerRef.current) {
      clearTimeout(orderFlashTimerRef.current);
    }
    setOrderFlash(true);
    orderFlashTimerRef.current = setTimeout(() => {
      setOrderFlash(false);
      orderFlashTimerRef.current = null;
    }, 650);
  }, []);

  const showToast = useCallback((msg: string) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast(msg);
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2500);
  }, []);

  const fetchMenu = useCallback(async () => {
    const res = await fetch("/api/menu", { cache: "no-store" });
    if (res.ok) {
      const json: MenuData = await res.json();
      setData(json);
      setOrderInput(String(json.currentOrder));
      const initialInterval = json.cornHighlightInterval ?? 30;
      setCornIntervalInput(String(initialInterval));
      if (initialInterval > 0) {
        lastCornIntervalRef.current = initialInterval;
      }
      setCornSteamingMinutesInput(String(json.cornSteamingMinutes ?? 20));
    }
  }, []);

  // Register service worker for /admin PWA installability
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetch("/api/menu", { cache: "no-store" });
      if (res.ok && !cancelled) {
        const json: MenuData = await res.json();
        setData(json);
        setOrderInput(String(json.currentOrder));
        const initialInterval = json.cornHighlightInterval ?? 30;
      setCornIntervalInput(String(initialInterval));
      if (initialInterval > 0) {
        lastCornIntervalRef.current = initialInterval;
      }
      setCornSteamingMinutesInput(String(json.cornSteamingMinutes ?? 20));
      }
    })();

    const pusher = getPusherClient();
    const channel = pusher.subscribe("jhupri-channel");

    channel.bind(
      "order-update",
      (payload: {
        currentOrder?: number;
        showOrders?: boolean;
        showPayFirst?: boolean;
        cornHighlightInterval?: number;
        cornSpotlightPosition?: CornSpotlightPosition;
        cornSteamingUntil?: number | null;
        cornSteamingMinutes?: number;
      }) => {
        setData((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            currentOrder: payload.currentOrder ?? prev.currentOrder,
            showOrders: payload.showOrders ?? prev.showOrders,
            showPayFirst: payload.showPayFirst ?? prev.showPayFirst,
            cornHighlightInterval:
              payload.cornHighlightInterval ?? prev.cornHighlightInterval,
            cornSpotlightPosition:
              payload.cornSpotlightPosition ?? prev.cornSpotlightPosition,
            cornSteamingUntil:
              payload.cornSteamingUntil !== undefined
                ? payload.cornSteamingUntil
                : prev.cornSteamingUntil,
            cornSteamingMinutes:
              payload.cornSteamingMinutes ?? prev.cornSteamingMinutes,
          };
        });
        if (typeof payload.currentOrder === "number") {
          setOrderInput(String(payload.currentOrder));
        }
        if (typeof payload.cornHighlightInterval === "number") {
          setCornIntervalInput(String(payload.cornHighlightInterval));
          if (payload.cornHighlightInterval > 0) {
            lastCornIntervalRef.current = payload.cornHighlightInterval;
          }
        }
        if (typeof payload.cornSteamingMinutes === "number") {
          setCornSteamingMinutesInput(String(payload.cornSteamingMinutes));
        }
      }
    );

    channel.bind(
      "item-update",
      (payload: { itemId: string; available: boolean }) => {
        setData((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            items: prev.items.map((item) =>
              String(item._id) === String(payload.itemId)
                ? { ...item, available: payload.available }
                : item
            ),
          };
        });
      }
    );

    return () => {
      cancelled = true;
      channel.unbind_all();
      channel.unsubscribe();
    };
  }, []);

  const toggleItem = async (item: MenuItem) => {
    const targetId = String(item._id);
    const newAvailable = !item.available;

    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        items: prev.items.map((i) =>
          String(i._id) === targetId ? { ...i, available: newAvailable } : i
        ),
      };
    });

    setSaving(targetId);
    try {
      const res = await fetch(`/api/menu/${targetId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ available: newAvailable }),
      });
      if (res.ok) {
        showToast(
          `${ITEM_BN[item.name] ?? item.name} ${newAvailable ? "চালু" : "বন্ধ"} করা হয়েছে`
        );
      } else {
        fetchMenu();
      }
    } catch {
      fetchMenu();
    } finally {
      setSaving(null);
    }
  };

  const updateOrderNumber = async (
    nextNum: number,
    setPending: (v: boolean) => void,
    toastMsg: string
  ) => {
    setPending(true);
    setOrderInput(String(nextNum));
    try {
      const res = await fetch("/api/order", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentOrder: nextNum }),
      });
      if (res.ok) {
        setData((prev) => (prev ? { ...prev, currentOrder: nextNum } : prev));
        triggerOrderFlash();
        showToast(toastMsg);
      }
    } finally {
      setPending(false);
    }
  };

  const saveOrder = () => {
    const num = parseInt(orderInput, 10);
    if (isNaN(num) || num < 1) return;
    updateOrderNumber(num, setOrderSaving, `অর্ডার নম্বর ${num} সেট করা হয়েছে`);
  };

  const saveNextOrder = () => {
    const next = (data?.currentOrder ?? 0) + 1;
    updateOrderNumber(next, setNextOrderSaving, `অর্ডার নম্বর ${next} সেট করা হয়েছে`);
  };

  const savePrevOrder = () => {
    const current = data?.currentOrder ?? 1;
    if (current <= 1) return;
    const prevNum = current - 1;
    updateOrderNumber(prevNum, setPrevOrderSaving, `অর্ডার নম্বর ${prevNum} সেট করা হয়েছে`);
  };

  const resetOrder = () => {
    updateOrderNumber(1, setResetOrderSaving, "অর্ডার নম্বর ১ এ রিসেট করা হয়েছে");
  };

  const toggleDisplayFlag = async (
    key: "showOrders" | "showPayFirst",
    setFlagSaving: (val: boolean) => void,
    onToastText: string,
    offToastText: string
  ) => {
    const current = data?.[key] !== false;
    const nextVal = !current;
    setData((prev) => (prev ? { ...prev, [key]: nextVal } : prev));
    setFlagSaving(true);
    try {
      const res = await fetch("/api/order", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [key]: nextVal }),
      });
      if (res.ok) {
        showToast(nextVal ? onToastText : offToastText);
      } else {
        fetchMenu();
      }
    } catch {
      fetchMenu();
    } finally {
      setFlagSaving(false);
    }
  };

  const saveCornInterval = async (intervalVal?: number) => {
    const num =
      typeof intervalVal === "number"
        ? Math.max(0, Math.round(intervalVal))
        : parseInt(cornIntervalInput, 10);
    if (isNaN(num) || num < 0) return;

    if (num > 0) {
      lastCornIntervalRef.current = num;
    }
    setCornIntervalInput(String(num));
    setCornIntervalSaving(true);
    try {
      const res = await fetch("/api/order", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cornHighlightInterval: num }),
      });
      if (res.ok) {
        setData((prev) => (prev ? { ...prev, cornHighlightInterval: num } : prev));
        showToast(
          num === 0
            ? "টিভি স্ক্রিনে কর্ন হাইলাইট বন্ধ করা হয়েছে"
            : `প্রতি ${num} সেকেন্ড পর কর্ন হাইলাইট দেখাবে`
        );
      } else {
        showToast("কর্ন ইন্টারভ্যাল আপডেট ব্যর্থ হয়েছে");
      }
    } catch {
      showToast("নেটওয়ার্ক সমস্যা! আবার চেষ্টা করুন");
    } finally {
      setCornIntervalSaving(false);
    }
  };

  const saveCornPosition = async (position: CornSpotlightPosition) => {
    setData((prev) => (prev ? { ...prev, cornSpotlightPosition: position } : prev));
    setCornPositionSaving(true);
    try {
      const res = await fetch("/api/order", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cornSpotlightPosition: position }),
      });
      if (res.ok) {
        const option = CORN_POSITION_OPTIONS.find((o) => o.value === position);
        showToast(`কর্ন স্পটলাইট পজিশন: ${option?.label ?? position}`);
      } else {
        showToast("কর্ন পজিশন আপডেট ব্যর্থ হয়েছে");
      }
    } catch {
      showToast("নেটওয়ার্ক সমস্যা! আবার চেষ্টা করুন");
    } finally {
      setCornPositionSaving(false);
    }
  };

  const availableCornCount =
    data?.items.filter((i) => i.category === "corn" && i.available).length ?? 0;
  const hasAvailableCorn = availableCornCount > 0;
  const cornSteamingUntil = data?.cornSteamingUntil ?? null;
  const cornSteamingRemainingMs =
    cornSteamingUntil && nowMs > 0 ? cornSteamingUntil - nowMs : 0;
  const isCornSteaming = Boolean(
    hasAvailableCorn && cornSteamingUntil && cornSteamingRemainingMs > 0
  );

  useEffect(() => {
    if (!cornSteamingUntil) return;
    const syncTimer = setTimeout(() => setNowMs(Date.now()), 0);
    const interval = setInterval(() => {
      const currentNow = Date.now();
      setNowMs(currentNow);
      if (currentNow >= cornSteamingUntil) {
        clearInterval(interval);
        setData((prev) => (prev ? { ...prev, cornSteamingUntil: null } : prev));
        showToast("কর্ন স্টিম শেষ হয়েছে! অর্ডার নেওয়া যাবে");
        fetch("/api/order", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cornSteamingUntil: null }),
        }).catch(() => {});
      }
    }, 1000);
    return () => {
      clearTimeout(syncTimer);
      clearInterval(interval);
    };
  }, [cornSteamingUntil, showToast]);

  const updateCornSteaming = async (
    nextUntil: number | null,
    nextMinutes?: number,
    toastMsg?: string
  ) => {
    setCornSteamingSaving(true);
    if (nextUntil) {
      setNowMs(getNowMs());
    }
    try {
      const body: {
        cornSteamingUntil: number | null;
        cornSteamingMinutes?: number;
      } = { cornSteamingUntil: nextUntil };
      if (typeof nextMinutes === "number") {
        body.cornSteamingMinutes = nextMinutes;
      }
      const res = await fetch("/api/order", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const payload = await res.json();
        setData((prev) =>
          prev
            ? {
                ...prev,
                cornSteamingUntil: payload.cornSteamingUntil ?? null,
                cornSteamingMinutes:
                  payload.cornSteamingMinutes ?? prev.cornSteamingMinutes,
              }
            : prev
        );
        if (toastMsg) showToast(toastMsg);
      } else {
        showToast("কর্ন স্টিমিং আপডেট ব্যর্থ হয়েছে");
      }
    } catch {
      showToast("নেটওয়ার্ক সমস্যা! আবার চেষ্টা করুন");
    } finally {
      setCornSteamingSaving(false);
    }
  };

  const toggleCornSteaming = () => {
    if (isCornSteaming) {
      updateCornSteaming(null, undefined, "কর্ন স্টিমিং মোড বন্ধ করা হয়েছে");
      return;
    }
    if (!hasAvailableCorn) {
      showToast("সব কর্ন আইটেম বন্ধ আছে");
      return;
    }
    const parsedInput = parseInt(cornSteamingMinutesInput, 10);
    const mins = Math.min(
      120,
      Math.max(1, !isNaN(parsedInput) && parsedInput >= 1 ? parsedInput : (data?.cornSteamingMinutes ?? 20))
    );
    updateCornSteaming(
      getNowMs() + mins * 60_000,
      mins,
      `কর্ন স্টিমিং শুরু হয়েছে (${mins} মিনিট)`
    );
  };

  const saveCornSteamingMinutes = async (minutesVal?: number) => {
    const raw =
      typeof minutesVal === "number"
        ? minutesVal
        : parseInt(cornSteamingMinutesInput, 10);
    if (isNaN(raw) || raw < 1) return;
    const mins = Math.min(120, Math.round(raw));
    setCornSteamingMinutesInput(String(mins));
    const nextUntil = isCornSteaming ? getNowMs() + mins * 60_000 : null;
    await updateCornSteaming(
      nextUntil,
      mins,
      isCornSteaming
        ? `স্টিমিং টাইমার ${mins} মিনিটে রিসেট হয়েছে`
        : `স্টিমিং সময় ${mins} মিনিট সেট করা হয়েছে`
    );
  };

  const extendCornSteaming = (extraMinutes: number) => {
    const base = isCornSteaming && cornSteamingUntil ? cornSteamingUntil : getNowMs();
    updateCornSteaming(
      base + extraMinutes * 60_000,
      undefined,
      `স্টিমিং সময় আরও ${extraMinutes} মিনিট বাড়ানো হয়েছে`
    );
  };

  const anyOrderBusy =
    orderSaving || nextOrderSaving || prevOrderSaving || resetOrderSaving;

  return (
    <div className="min-h-screen bg-[#0f0602] text-white px-4 py-5 sm:px-6 sm:py-7 font-admin">
      {toast && (
        <div
          role="status"
          className="fixed top-4 right-4 left-4 sm:left-auto z-50 bg-emerald-950/95 border border-emerald-400/50 text-emerald-50 text-sm font-semibold px-4 py-3 rounded-xl shadow-2xl shadow-black/60 flex items-center gap-2.5 admin-toast-enter"
        >
          <span className="p-1 rounded-full bg-emerald-400/20 text-emerald-300 shrink-0">
            <Check className="w-4 h-4" />
          </span>
          <span>{toast}</span>
        </div>
      )}

      <div className="max-w-3xl mx-auto">
        <header className="flex items-center justify-between gap-3 pb-4 mb-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-3 min-w-0">
            <Image
              src="/logo.svg"
              alt="Jhupri"
              width={40}
              height={40}
              priority
              className="rounded-full border border-white/10 shrink-0"
            />
            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight text-white truncate">
                অ্যাডমিন
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[44px] min-w-[44px] text-sm font-medium text-white/65 hover:text-white bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.08] rounded-xl px-3 transition-colors flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
              title="পেজ রিফ্রেশ করুন"
              aria-label="পেজ রিফ্রেশ করুন"
            >
              <RefreshCw className="w-4 h-4" />
              <span className="hidden sm:inline">রিফ্রেশ</span>
            </button>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] text-sm font-medium text-white/65 hover:text-white bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.08] rounded-xl px-3.5 transition-colors flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
            >
              <ExternalLink className="w-4 h-4" />
              <span className="hidden sm:inline">টিভি ডিসপ্লে</span>
              <span className="sm:hidden">টিভি</span>
            </a>
          </div>
        </header>

        <nav
          aria-label="অ্যাডমিন বিভাগ"
          className="grid grid-cols-3 gap-1 bg-[#160b05] border border-white/[0.08] rounded-2xl p-1 mb-5"
        >
          {ADMIN_TABS.map((tab) => {
            const active = activeTab === tab.id;
            const showSteamingDot =
              tab.id === "counter" && isCornSteaming && !active;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-current={active ? "page" : undefined}
                className={`min-h-[44px] rounded-xl text-sm font-semibold transition-all cursor-pointer flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 ${
                  active
                    ? "bg-white/[0.1] text-white border border-white/[0.14]"
                    : "text-white/50 hover:text-white/80 border border-transparent"
                }`}
              >
                <span>{tab.label}</span>
                {showSteamingDot && (
                  <span
                    className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"
                    aria-label="কর্ন স্টিম চলছে"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {activeTab === "dayoff" ? (
          <div key="tab-dayoff" className="admin-tab-panel">
            <DayoffSchedule />
          </div>
        ) : !data ? (
          <div className="flex flex-col gap-5 animate-pulse" aria-label="লোড হচ্ছে">
            <div className="bg-[#160b05] border border-white/[0.06] rounded-2xl p-5 h-36" />
            <div className="bg-[#160b05] border border-white/[0.06] rounded-2xl p-5 h-80" />
            <div className="bg-[#160b05] border border-white/[0.06] rounded-2xl p-5 h-24" />
          </div>
        ) : activeTab === "counter" ? (
          <div key="tab-counter" className="flex flex-col gap-5 admin-tab-panel">
            <section
              className={`bg-[#160b05] rounded-2xl p-5 border transition-all duration-300 ${
                orderFlash
                  ? "border-[#fed329]/70 ring-2 ring-[#fed329]/25"
                  : "border-white/[0.08]"
              }`}
            >
              <div className="flex items-center justify-between gap-3 flex-wrap pb-4 border-b border-white/[0.06]">
                <div>
                  <h2 className="text-[17px] font-semibold text-white tracking-tight">
                    অর্ডার নম্বর
                  </h2>
                  <p className="text-xs text-white/50 mt-0.5 tabular-nums">
                    পরবর্তী অর্ডার: {(data.currentOrder ?? 1) + 1}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <SwitchToggle
                    enabled={data.showOrders !== false}
                    saving={showOrdersSaving}
                    onToggle={() =>
                      toggleDisplayFlag(
                        "showOrders",
                        setShowOrdersSaving,
                        "টিভি স্ক্রিনে অর্ডার নম্বর প্রদর্শন চালু করা হয়েছে",
                        "টিভি স্ক্রিনে অর্ডার নম্বর প্রদর্শন বন্ধ করা হয়েছে"
                      )
                    }
                    label="টিভি"
                    title={
                      data.showOrders !== false
                        ? "টিভিতে অর্ডার নম্বর বন্ধ করুন"
                        : "টিভিতে অর্ডার নম্বর চালু করুন"
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetOrderModal(true)}
                    disabled={anyOrderBusy || data.currentOrder <= 1}
                    className="min-h-[44px] flex items-center gap-1.5 px-3 rounded-xl text-white/45 hover:text-rose-300 hover:bg-rose-500/10 disabled:opacity-25 disabled:pointer-events-none transition-colors text-xs font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                    title="অর্ডার নম্বর রিসেট করুন"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>রিসেট</span>
                  </button>
                </div>
              </div>

              <div className="pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="flex items-baseline gap-3">
                  <span className="text-sm font-medium text-white/45">
                    বর্তমান
                  </span>
                  <span className="text-5xl sm:text-6xl font-black text-[#fed329] tabular-nums tracking-tight leading-none">
                    {data.currentOrder}
                  </span>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    saveOrder();
                  }}
                  className="flex flex-wrap items-center gap-2.5"
                  aria-busy={anyOrderBusy}
                >
                  <div className="flex items-center gap-2 flex-1 sm:flex-initial">
                    <button
                      type="button"
                      onClick={saveNextOrder}
                      disabled={anyOrderBusy}
                      className="min-h-[44px] flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-[#fed329] hover:bg-[#ffe055] active:scale-[0.98] disabled:opacity-50 text-[#1a0702] font-bold px-5 py-2.5 rounded-xl transition-all text-base cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fed329]/70"
                      title="পরবর্তী অর্ডার নম্বরে যান (+১)"
                    >
                      {nextOrderSaving ? (
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Plus className="w-4 h-4 stroke-[2.5]" />
                      )}
                      <span>{nextOrderSaving ? "সেট হচ্ছে..." : "+১ পরবর্তী"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={savePrevOrder}
                      disabled={anyOrderBusy || data.currentOrder <= 1}
                      className="min-h-[44px] flex items-center justify-center gap-1.5 bg-white/[0.04] hover:bg-white/[0.08] active:scale-[0.98] disabled:opacity-25 disabled:pointer-events-none text-white/85 font-medium px-3.5 rounded-xl border border-white/[0.08] transition-all text-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                      title="আগের অর্ডার নম্বরে যান (-১)"
                    >
                      {prevOrderSaving ? (
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Minus className="w-4 h-4" />
                      )}
                      <span>{prevOrderSaving ? "..." : "-১"}</span>
                    </button>
                  </div>

                  <span
                    className="hidden sm:block w-px h-7 bg-white/[0.08]"
                    aria-hidden="true"
                  />

                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={1}
                      value={orderInput}
                      onChange={(e) => setOrderInput(e.target.value)}
                      disabled={anyOrderBusy}
                      aria-label="সরাসরি অর্ডার নম্বর"
                      className="no-spinner min-h-[44px] w-20 bg-white/[0.04] border border-white/[0.1] rounded-xl px-2.5 text-sm font-semibold text-white text-center focus:outline-none focus:border-white/35 tabular-nums disabled:opacity-50"
                    />
                    <button
                      type="submit"
                      disabled={anyOrderBusy}
                      className="min-h-[44px] bg-white/[0.04] hover:bg-white/[0.08] text-white/80 border border-white/[0.08] active:scale-[0.98] disabled:opacity-50 font-medium px-3.5 rounded-xl transition-all text-sm cursor-pointer flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                    >
                      {orderSaving && (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      )}
                      <span>{orderSaving ? "..." : "সেট"}</span>
                    </button>
                  </div>
                </form>
              </div>
            </section>

            <section className="bg-[#160b05] border border-white/[0.08] rounded-2xl divide-y divide-white/[0.06]">
              {CATEGORIES.map((cat) => {
                const items = data.items.filter((i) => i.category === cat);
                const availableCount = items.filter((i) => i.available).length;
                return (
                  <div key={cat} className="p-5">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h2 className="text-[17px] font-semibold text-white tracking-tight">
                        {CATEGORY_LABELS[cat]}
                      </h2>
                      <span className="text-xs font-medium text-white/45 tabular-nums">
                        {availableCount}/{items.length} চালু
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                      {items.map((item) => {
                        const isBusy = saving === item._id;
                        return (
                          <button
                            key={item._id}
                            type="button"
                            onClick={() => toggleItem(item)}
                            disabled={isBusy}
                            aria-pressed={item.available}
                            className={`flex flex-col justify-between text-left rounded-xl p-3.5 min-h-[78px] border border-l-[3px] transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/35 ${
                              item.available
                                ? "bg-white/[0.045] hover:bg-white/[0.075] border-white/[0.11] border-l-emerald-400/80"
                                : "bg-rose-950/35 hover:bg-rose-950/45 border-dashed [border-left-style:solid] border-rose-400/45 border-l-rose-500"
                            } ${isBusy ? "opacity-40 cursor-wait" : "cursor-pointer"}`}
                          >
                            <div className="flex items-center justify-between gap-2 w-full mb-2">
                              <span
                                className={`inline-flex items-center gap-1.5 text-xs leading-none ${
                                  item.available
                                    ? "font-semibold text-emerald-300"
                                    : "font-bold text-rose-200 bg-rose-500/20 px-2 py-1 rounded-md"
                                }`}
                              >
                                <span
                                  className={`w-2 h-2 rounded-full transition-colors ${
                                    item.available
                                      ? "bg-emerald-400"
                                      : "bg-rose-400"
                                  }`}
                                  aria-hidden="true"
                                />
                                {isBusy ? "…" : item.available ? "চালু" : "বন্ধ"}
                              </span>

                              <span
                                className={`text-xs font-semibold tabular-nums ${
                                  item.available
                                    ? "text-white/85"
                                    : "text-white/35 line-through"
                                }`}
                              >
                                ৳{ITEM_PRICES[item.name] ?? "—"}
                              </span>
                            </div>

                            <div>
                              <div
                                className={`text-sm font-semibold leading-snug ${
                                  item.available
                                    ? "text-white"
                                    : "text-white/45 line-through"
                                }`}
                              >
                                {ITEM_BN[item.name] ?? item.name}
                              </div>
                              <div
                                className={`text-xs truncate mt-0.5 ${
                                  item.available
                                    ? "text-white/45"
                                    : "text-white/30"
                                }`}
                              >
                                {item.name}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </section>

            <section
              className={`bg-[#160b05] border rounded-2xl p-5 flex flex-col gap-4 transition-colors ${
                isCornSteaming ? "border-emerald-400/35" : "border-white/[0.08]"
              }`}
            >
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-[17px] font-semibold text-white tracking-tight">
                      কর্ন স্টিমিং টাইমার
                    </h2>
                    {isCornSteaming && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-xs font-bold tabular-nums">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        {`${String(
                          Math.floor(Math.ceil(cornSteamingRemainingMs / 1000) / 60)
                        ).padStart(2, "0")}:${String(
                          Math.ceil(cornSteamingRemainingMs / 1000) % 60
                        ).padStart(2, "0")}`}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-white/50 mt-0.5">
                    {!hasAvailableCorn
                      ? "সব কর্ন আইটেম বন্ধ আছে • স্টিমিং চালু করতে অন্তত একটি কর্ন চালু করুন"
                      : isCornSteaming
                        ? "টিভিতে স্টিমিং নোটিশ চলছে • শেষ হলে স্বয়ংক্রিয়ভাবে বন্ধ হবে"
                        : `চালু করলে ${data.cornSteamingMinutes ?? 20} মিনিটের কাউন্টডাউন শুরু হবে`}
                  </p>
                </div>

                <SwitchToggle
                  enabled={isCornSteaming}
                  saving={cornSteamingSaving || (!isCornSteaming && !hasAvailableCorn)}
                  onToggle={toggleCornSteaming}
                  title={
                    !hasAvailableCorn && !isCornSteaming
                      ? "সব কর্ন আইটেম বন্ধ আছে"
                      : isCornSteaming
                        ? "কর্ন স্টিমিং মোড বন্ধ করুন"
                        : "কর্ন স্টিমিং মোড চালু করুন"
                  }
                />
              </div>

              <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {CORN_STEAMING_PRESETS.map((preset) => {
                    const active =
                      (data.cornSteamingMinutes ?? 20) === preset.value;
                    return (
                      <button
                        key={preset.value}
                        type="button"
                        disabled={cornSteamingSaving}
                        onClick={() => saveCornSteamingMinutes(preset.value)}
                        className={`min-h-[44px] px-3.5 rounded-xl text-sm font-medium border transition-all cursor-pointer active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 ${
                          active
                            ? "bg-white/[0.12] text-white border-white/[0.28] font-semibold"
                            : "bg-white/[0.03] hover:bg-white/[0.07] text-white/60 border-white/[0.07]"
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                <span
                  className="hidden sm:block w-px h-7 bg-white/[0.08]"
                  aria-hidden="true"
                />

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    saveCornSteamingMinutes();
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={cornSteamingMinutesInput}
                    onChange={(e) => setCornSteamingMinutesInput(e.target.value)}
                    disabled={cornSteamingSaving}
                    aria-label="কর্ন স্টিমিং সময় (মিনিট)"
                    className="no-spinner min-h-[44px] w-16 bg-white/[0.04] border border-white/[0.1] rounded-xl px-2 text-sm font-semibold text-white text-center focus:outline-none focus:border-white/35 tabular-nums disabled:opacity-50"
                  />
                  <span className="text-xs text-white/45">মিনিট</span>
                  <button
                    type="submit"
                    disabled={cornSteamingSaving}
                    className="min-h-[44px] bg-white/[0.04] hover:bg-white/[0.08] text-white/80 border border-white/[0.08] active:scale-[0.98] disabled:opacity-50 font-medium px-3.5 rounded-xl transition-all text-sm shrink-0 cursor-pointer flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                  >
                    {cornSteamingSaving && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    )}
                    <span>{cornSteamingSaving ? "..." : "সেট"}</span>
                  </button>
                </form>

                {isCornSteaming && (
                  <button
                    type="button"
                    disabled={cornSteamingSaving}
                    onClick={() => extendCornSteaming(5)}
                    className="min-h-[44px] bg-white/[0.08] hover:bg-white/[0.14] text-white border border-white/[0.16] active:scale-[0.98] disabled:opacity-50 font-medium px-3.5 rounded-xl transition-all text-sm shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                  >
                    +৫ মি.
                  </button>
                )}
              </div>
            </section>
          </div>
        ) : (
          <div key="tab-tv" className="flex flex-col gap-5 admin-tab-panel">
            <section className="bg-[#160b05] border border-white/[0.08] rounded-2xl p-5 flex items-center justify-between gap-3 flex-wrap">
              <div>
                <h2 className="text-[17px] font-semibold text-white tracking-tight">
                  আগে পেমেন্ট নোটিশ
                </h2>
                <p className="text-sm text-white/50 mt-0.5">
                  টিভি স্ক্রিনের নিচে স্ক্রলিং মার্কি ব্যানার
                </p>
              </div>

              <SwitchToggle
                enabled={data.showPayFirst !== false}
                saving={showPayFirstSaving}
                onToggle={() =>
                  toggleDisplayFlag(
                    "showPayFirst",
                    setShowPayFirstSaving,
                    "টিভি স্ক্রিনে Pay First মার্কি চালু করা হয়েছে",
                    "টিভি স্ক্রিনে Pay First মার্কি বন্ধ করা হয়েছে"
                  )
                }
                title={
                  data.showPayFirst !== false
                    ? "টিভিতে Pay First মার্কি বন্ধ করুন"
                    : "টিভিতে Pay First মার্কি চালু করুন"
                }
              />
            </section>

            <section className="bg-[#160b05] border border-white/[0.08] rounded-2xl p-5 flex flex-col gap-5">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <h2 className="text-[17px] font-semibold text-white tracking-tight">
                    কর্ন স্পটলাইট
                  </h2>
                  <p className="text-sm text-white/50 mt-0.5">
                    {(data.cornHighlightInterval ?? 30) > 0
                      ? `প্রতি ${data.cornHighlightInterval ?? 30} সেকেন্ড পর পর টিভিতে দেখাবে`
                      : "টিভিতে কর্ন স্পটলাইট বর্তমানে বন্ধ আছে"}
                  </p>
                </div>

                <SwitchToggle
                  enabled={(data.cornHighlightInterval ?? 30) > 0}
                  saving={cornIntervalSaving}
                  onToggle={() =>
                    saveCornInterval(
                      (data.cornHighlightInterval ?? 30) > 0
                        ? 0
                        : lastCornIntervalRef.current
                    )
                  }
                  title={
                    (data.cornHighlightInterval ?? 30) > 0
                      ? "টিভিতে কর্ন স্পটলাইট বন্ধ করুন"
                      : "টিভিতে কর্ন স্পটলাইট চালু করুন"
                  }
                />
              </div>

              <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {CORN_INTERVAL_PRESETS.map((preset) => {
                    const active =
                      (data.cornHighlightInterval ?? 30) === preset.value;
                    return (
                      <button
                        key={preset.value}
                        type="button"
                        disabled={cornIntervalSaving}
                        onClick={() => saveCornInterval(preset.value)}
                        className={`min-h-[44px] px-3.5 rounded-xl text-sm font-medium border transition-all cursor-pointer active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 ${
                          active
                            ? "bg-white/[0.12] text-white border-white/[0.28] font-semibold"
                            : "bg-white/[0.03] hover:bg-white/[0.07] text-white/60 border-white/[0.07]"
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                <span
                  className="hidden sm:block w-px h-7 bg-white/[0.08]"
                  aria-hidden="true"
                />

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    saveCornInterval();
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="number"
                    min={0}
                    max={3600}
                    value={cornIntervalInput}
                    onChange={(e) => setCornIntervalInput(e.target.value)}
                    disabled={cornIntervalSaving}
                    aria-label="কর্ন স্পটলাইট ইন্টারভ্যাল (সেকেন্ড)"
                    className="no-spinner min-h-[44px] w-16 bg-white/[0.04] border border-white/[0.1] rounded-xl px-2 text-sm font-semibold text-white text-center focus:outline-none focus:border-white/35 tabular-nums disabled:opacity-50"
                  />
                  <span className="text-xs text-white/45">সেকেন্ড</span>
                  <button
                    type="submit"
                    disabled={cornIntervalSaving}
                    className="min-h-[44px] bg-white/[0.04] hover:bg-white/[0.08] text-white/80 border border-white/[0.08] active:scale-[0.98] disabled:opacity-50 font-medium px-3.5 rounded-xl transition-all text-sm shrink-0 cursor-pointer flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                  >
                    {cornIntervalSaving && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    )}
                    <span>{cornIntervalSaving ? "..." : "সেট"}</span>
                  </button>
                </form>
              </div>

              <div className="pt-4 border-t border-white/[0.06] flex flex-col gap-2.5">
                <span className="text-xs font-medium text-white/50">
                  ডিসপ্লে পজিশন
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {CORN_POSITION_OPTIONS.map((option) => {
                    const active =
                      (data.cornSpotlightPosition ?? "right-column") ===
                      option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        disabled={cornPositionSaving}
                        onClick={() => saveCornPosition(option.value)}
                        aria-pressed={active}
                        className={`min-h-[44px] text-left px-3.5 py-3 rounded-xl border transition-all cursor-pointer active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 ${
                          active
                            ? "bg-white/[0.12] text-white border-white/[0.28]"
                            : "bg-white/[0.025] hover:bg-white/[0.06] text-white/70 border-white/[0.07]"
                        }`}
                      >
                        <div className="text-sm font-semibold">{option.label}</div>
                        <div
                          className={`text-xs mt-0.5 ${
                            active ? "text-white/65" : "text-white/40"
                          }`}
                        >
                          {option.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
        )}
      </div>

      <ConfirmResetModal
        open={showResetOrderModal}
        title="রিসেট নিশ্চিতকরণ"
        subtitle="Reset Order Number"
        description={
          <>
            আপনি কি নিশ্চিত যে বর্তমান অর্ডার নম্বর{" "}
            <strong className="text-[#fed329] font-semibold">
              {data?.currentOrder ?? 1}
            </strong>{" "}
            রিসেট করে <strong className="text-white">১ (এক)</strong> করতে চান?
          </>
        }
        saving={resetOrderSaving}
        onClose={() => setShowResetOrderModal(false)}
        onConfirm={() => {
          setShowResetOrderModal(false);
          resetOrder();
        }}
      />
    </div>
  );
}

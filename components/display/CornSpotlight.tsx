"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ITEM_BN, ITEM_PRICES, MenuItem } from "../menu-constants";

const PER_CORN_DURATION_MS = 4000;

interface CornFlavorMeta {
  en: string;
  bn: string;
  price: number;
  tagline: string;
  badge: string;
  badgeColor: string;
  image: string;
}

const CORN_FLAVORS: CornFlavorMeta[] = [
  {
    en: "Regular Masala Corn",
    bn: ITEM_BN["Regular Masala Corn"],
    price: ITEM_PRICES["Regular Masala Corn"],
    tagline: "ক্রিমি বাটার, চাট মসলা ও চিলি ফ্লেক্সের ক্লাসিক স্বাদ",
    badge: "CLASSIC MASALA",
    badgeColor: "#fed329",
    image: "/corns/regular-masala-corn-hero.jpg",
  },
  {
    en: "Sweet Chili Corn",
    bn: ITEM_BN["Sweet Chili Corn"],
    price: ITEM_PRICES["Sweet Chili Corn"],
    tagline: "মিষ্টি ও হালকা ঝালের দারুণ ক্রিমি কম্বিনেশন",
    badge: "SWEET & MILD",
    badgeColor: "#fb7185",
    image: "/corns/sweet-chili-corn-hero.jpg",
  },
  {
    en: "Naga Corn",
    bn: ITEM_BN["Naga Corn"],
    price: ITEM_PRICES["Naga Corn"],
    tagline: "ঝালপ্রেমীদের জন্য নাগা স্পেশাল ফ্লেভার",
    badge: "EXTRA SPICY",
    badgeColor: "#f87171",
    image: "/corns/naga-corn-hero.jpg",
  },
];

interface CornSpotlightProps {
  items: MenuItem[];
  intervalSeconds: number;
}

/**
 * Periodically opens the Corn Spotlight on top of the main menu display and
 * cycles through every currently available Corn flavor before returning to the menu.
 */
export default function CornSpotlight({ items, intervalSeconds }: CornSpotlightProps) {
  const [isSpotlightOpen, setIsSpotlightOpen] = useState(false);
  const [activeSlot, setActiveSlot] = useState(0);

  const cornItems = CORN_FLAVORS.map((flavor) => {
    const match = items.find((i) => i.name === flavor.en);
    return {
      ...flavor,
      available: match ? match.available : true,
    };
  });

  const availableFlavors = cornItems.filter((c) => c.available);
  const canShowSpotlight = intervalSeconds > 0 && availableFlavors.length > 0;
  const showSpotlight = canShowSpotlight && isSpotlightOpen;

  useEffect(() => {
    if (!canShowSpotlight) return;

    if (!isSpotlightOpen) {
      const waitTimer = setTimeout(() => {
        setActiveSlot(0);
        setIsSpotlightOpen(true);
      }, intervalSeconds * 1000);
      return () => clearTimeout(waitTimer);
    }

    const stepTimer = setTimeout(() => {
      if (activeSlot + 1 < availableFlavors.length) {
        setActiveSlot((prev) => prev + 1);
      } else {
        setIsSpotlightOpen(false);
      }
    }, PER_CORN_DURATION_MS);

    return () => clearTimeout(stepTimer);
  }, [canShowSpotlight, isSpotlightOpen, activeSlot, availableFlavors.length, intervalSeconds]);

  const safeSlot =
    availableFlavors.length > 0 ? Math.min(activeSlot, availableFlavors.length - 1) : 0;
  const activeFlavor =
    availableFlavors.length > 0 ? availableFlavors[safeSlot] : CORN_FLAVORS[0];

  return (
    <foreignObject
      x="44"
      y="308"
      width="1852"
      height="690"
      className="pointer-events-none"
    >
      <div className="sr-only" aria-hidden="true">
        {CORN_FLAVORS.map((f) => (
          <Image key={f.en} src={f.image} alt="" width={80} height={80} unoptimized />
        ))}
      </div>

      <div
        className={`w-full h-full p-2 transition-all duration-700 ease-out ${
          showSpotlight
            ? "opacity-100 scale-100 translate-y-0"
            : "opacity-0 scale-[0.97] translate-y-3"
        }`}
      >
        <div
          className="relative w-full h-full rounded-xl overflow-hidden flex items-center border-2 border-[#c47a35]/55 shadow-[0_28px_90px_rgba(0,0,0,0.96)]"
          style={{
            background:
              "radial-gradient(circle at 26% 52%, rgba(254, 211, 41, 0.14) 0%, rgba(141, 70, 30, 0.12) 34%, #140502 70%)",
            backgroundColor: "#140502",
          }}
        >
          <div className="w-[700px] h-full flex items-center justify-center relative shrink-0 px-6">
            <div
              key={activeFlavor.en}
              className="w-[610px] h-[610px] relative flex items-center justify-center corn-flavor-enter"
              style={{
                maskImage: "radial-gradient(ellipse at center, black 58%, transparent 96%)",
                WebkitMaskImage:
                  "radial-gradient(ellipse at center, black 58%, transparent 96%)",
              }}
            >
              <Image
                src={activeFlavor.image}
                alt={activeFlavor.en}
                width={610}
                height={610}
                unoptimized
                className={`w-full h-full object-contain ${
                  showSpotlight ? "corn-hero-float" : ""
                }`}
              />
            </div>
          </div>

          <div className="flex-1 h-full pr-14 pl-4 py-9 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span
                  className="px-5 py-1.5 rounded-lg bg-[#fed329] text-[#1a0702] font-black tracking-widest uppercase leading-none shadow-md"
                  style={{
                    fontFamily: "'Bebas Neue', Impact, 'Arial Black', sans-serif",
                    fontSize: "28px",
                    letterSpacing: "2.5px",
                  }}
                >
                  CORN SPECIAL • গরম গরম কর্ন
                </span>

                <span
                  className="px-4 py-1.5 rounded-lg border text-[18px] font-extrabold tracking-widest uppercase"
                  style={{
                    color: activeFlavor.badgeColor,
                    borderColor: `${activeFlavor.badgeColor}66`,
                    backgroundColor: `${activeFlavor.badgeColor}18`,
                  }}
                >
                  {activeFlavor.badge}
                </span>
              </div>

              {availableFlavors.length > 1 && (
                <div className="flex items-center gap-2">
                  {availableFlavors.map((flavor, idx) => (
                    <span
                      key={flavor.en}
                      className={`h-2.5 rounded-full transition-all duration-300 ${
                        idx === safeSlot ? "w-8 bg-[#fed329]" : "w-2.5 bg-white/25"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            <div key={activeFlavor.en} className="flex flex-col gap-2 corn-flavor-enter">
              <h2 className="text-[62px] font-bold text-[#f9f1e4] leading-[1.15] drop-shadow-[0_4px_10px_rgba(0,0,0,0.85)]">
                {activeFlavor.bn}
              </h2>
              <p
                className="text-[34px] font-semibold text-[#dfa369] leading-tight"
                style={{
                  fontFamily: "'Hind Siliguri', 'Google Sans', 'Inter', system-ui, sans-serif",
                }}
              >
                {activeFlavor.en}
              </p>
              <p className="text-[23px] text-[#f9f1e4]/75 mt-1">
                {activeFlavor.tagline}
              </p>

              <div className="flex items-center gap-6 mt-4">
                <div className="flex items-baseline gap-1.5 px-6 py-2.5 rounded-2xl bg-[#1f0a03] border border-[#fed329]/45 shadow-inner">
                  <span className="text-[36px] font-bold text-[#dfa369]">৳</span>
                  <span
                    className="text-[68px] font-black text-[#fed329] leading-none tabular-nums"
                    style={{
                      fontFamily: "'Bebas Neue', Impact, 'Arial Black', sans-serif",
                      letterSpacing: "2px",
                    }}
                  >
                    {activeFlavor.price}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[24px] font-bold text-[#f9f1e4]">
                    এখনই অর্ডার করুন
                  </span>
                  <span className="text-[17px] font-semibold tracking-wider uppercase text-[#dfa369]/80">
                    FRESH &amp; STEAMING HOT • AVAILABLE NOW
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-2">
              {cornItems.map((item) => {
                const isActive = item.en === activeFlavor.en;
                return (
                  <div
                    key={item.en}
                    className={`rounded-2xl px-4 py-3 border transition-all ${
                      !item.available
                        ? "bg-black/40 border-white/10 opacity-45"
                        : isActive
                          ? "bg-[#fed329]/15 border-[#fed329] shadow-[0_0_24px_rgba(254,211,41,0.18)]"
                          : "bg-white/5 border-white/15"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[20px] font-bold truncate ${
                          !item.available
                            ? "line-through text-white/50"
                            : isActive
                              ? "text-[#fed329]"
                              : "text-[#f9f1e4]"
                        }`}
                      >
                        {item.bn}
                      </span>
                      <span
                        className={`text-[24px] font-black tabular-nums shrink-0 ${
                          !item.available
                            ? "line-through text-white/40"
                            : isActive
                              ? "text-[#fed329]"
                              : "text-[#dfa369]"
                        }`}
                      >
                        ৳{item.price}
                      </span>
                    </div>
                    <p
                      className={`text-[15px] truncate ${
                        !item.available ? "line-through text-white/35" : "text-white/60"
                      }`}
                    >
                      {item.en}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {showSpotlight && (
            <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-white/10">
              <div
                key={activeFlavor.en}
                className="h-full bg-[#fed329] corn-spotlight-bar"
              />
            </div>
          )}
        </div>
      </div>
    </foreignObject>
  );
}

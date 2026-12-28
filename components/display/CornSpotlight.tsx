"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  CornSpotlightPosition,
  ITEM_BN,
  ITEM_PRICES,
  MenuItem,
} from "../menu-constants";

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
  position?: CornSpotlightPosition;
  paused?: boolean;
}

const POSITION_BOUNDS: Record<
  CornSpotlightPosition,
  { x: number; y: number; width: number; height: number }
> = {
  full: { x: 44, y: 308, width: 1852, height: 690 },
  "right-photo": { x: 1050, y: 302, width: 846, height: 386 },
  "right-column": { x: 985, y: 305, width: 911, height: 690 },
};

/**
 * Periodically opens the Corn Spotlight on top of the main menu display and
 * cycles through every currently available Corn flavor before returning to the menu.
 */
export default function CornSpotlight({
  items,
  intervalSeconds,
  position = "right-column",
  paused = false,
}: CornSpotlightProps) {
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
  const canShowSpotlight = !paused && intervalSeconds > 0 && availableFlavors.length > 0;
  const showSpotlight = canShowSpotlight && isSpotlightOpen;

  useEffect(() => {
    if (!canShowSpotlight) {
      const resetTimer = setTimeout(() => setIsSpotlightOpen(false), 0);
      return () => clearTimeout(resetTimer);
    }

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

  const bounds = POSITION_BOUNDS[position];
  const isFull = position === "full";
  const isRightPhoto = position === "right-photo";
  const isRightColumn = position === "right-column";

  const badgeRow = (
    <div className="flex items-center justify-between gap-3">
      <div className={`flex items-center min-w-0 ${isFull ? "gap-4" : "gap-2.5"}`}>
        <span
          className={`rounded-lg bg-[#fed329] text-[#1a0702] font-black uppercase leading-none shadow-md shrink-0 ${
            isFull ? "px-5 py-1.5" : isRightColumn ? "px-4 py-1.5" : "px-3.5 py-1 rounded-md"
          }`}
          style={{
            fontFamily: "'Bebas Neue', Impact, 'Arial Black', sans-serif",
            fontSize: isFull ? "28px" : isRightColumn ? "22px" : "19px",
            letterSpacing: isFull ? "2.5px" : isRightColumn ? "2px" : "1.8px",
          }}
        >
          CORN SPECIAL • গরম গরম কর্ন
        </span>

        <span
          className={`rounded-lg border font-extrabold tracking-wider uppercase shrink-0 ${
            isFull
              ? "px-4 py-1.5 text-[18px]"
              : isRightColumn
                ? "px-3 py-1 text-[14px]"
                : "px-2.5 py-1 rounded-md text-[12px]"
          }`}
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
        <div className="flex items-center gap-1.5 shrink-0">
          {availableFlavors.map((flavor, idx) => (
            <span
              key={flavor.en}
              className={`rounded-full transition-all duration-300 ${
                isRightPhoto ? "h-2" : "h-2.5"
              } ${
                idx === safeSlot
                  ? `${isRightPhoto ? "w-6" : "w-8"} bg-[#fed329]`
                  : `${isRightPhoto ? "w-2" : "w-2.5"} bg-white/25`
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );

  const heroImageSize = isFull ? 610 : isRightColumn ? 300 : 270;
  const heroImage = (
    <div
      key={activeFlavor.en}
      className="relative flex items-center justify-center corn-flavor-enter"
      style={{
        width: `${heroImageSize}px`,
        height: `${heroImageSize}px`,
        maskImage: "radial-gradient(ellipse at center, black 58%, transparent 96%)",
        WebkitMaskImage:
          "radial-gradient(ellipse at center, black 58%, transparent 96%)",
      }}
    >
      <Image
        src={activeFlavor.image}
        alt={activeFlavor.en}
        width={heroImageSize}
        height={heroImageSize}
        unoptimized
        className={`w-full h-full object-contain ${
          showSpotlight ? "corn-hero-float" : ""
        }`}
      />
    </div>
  );

  const flavorDetails = (
    <div
      key={activeFlavor.en}
      className={`flex flex-col corn-flavor-enter ${
        isFull ? "gap-2" : isRightColumn ? "gap-1.5" : "gap-0.5"
      }`}
    >
      <h2
        className={`font-bold text-[#f9f1e4] drop-shadow-[0_4px_10px_rgba(0,0,0,0.85)] ${
          isFull
            ? "text-[62px] leading-[1.15]"
            : isRightColumn
              ? "text-[44px] leading-[1.12]"
              : "text-[36px] leading-[1.12] truncate"
        }`}
      >
        {activeFlavor.bn}
      </h2>
      <p
        className={`font-semibold text-[#dfa369] leading-tight ${
          isFull
            ? "text-[34px]"
            : isRightColumn
              ? "text-[26px]"
              : "text-[22px] truncate"
        }`}
        style={{
          fontFamily: "'Hind Siliguri', 'Google Sans', 'Inter', system-ui, sans-serif",
        }}
      >
        {activeFlavor.en}
      </p>
      <p
        className={`text-[#f9f1e4]/75 ${
          isFull
            ? "text-[23px] mt-1"
            : isRightColumn
              ? "text-[18px] mt-1 leading-snug"
              : "text-[15px] truncate"
        }`}
      >
        {activeFlavor.tagline}
      </p>

      <div
        className={`flex items-center ${
          isFull ? "gap-6 mt-4" : isRightColumn ? "gap-4 mt-4" : "gap-4 mt-2"
        }`}
      >
        <div
          className={`flex items-baseline rounded-2xl bg-[#1f0a03] border border-[#fed329]/45 shadow-inner ${
            isFull
              ? "gap-1.5 px-6 py-2.5"
              : isRightColumn
                ? "gap-1 px-5 py-2"
                : "gap-1 px-4 py-1.5 rounded-xl"
          }`}
        >
          <span
            className={`font-bold text-[#dfa369] ${
              isFull ? "text-[36px]" : isRightColumn ? "text-[26px]" : "text-[22px]"
            }`}
          >
            ৳
          </span>
          <span
            className={`font-black text-[#fed329] leading-none tabular-nums ${
              isFull ? "text-[68px]" : isRightColumn ? "text-[54px]" : "text-[44px]"
            }`}
            style={{
              fontFamily: "'Bebas Neue', Impact, 'Arial Black', sans-serif",
              letterSpacing: isFull ? "2px" : "1.5px",
            }}
          >
            {activeFlavor.price}
          </span>
        </div>
        <div className="flex flex-col min-w-0">
          <span
            className={`font-bold text-[#f9f1e4] ${
              isFull ? "text-[24px]" : isRightColumn ? "text-[20px]" : "text-[17px] truncate"
            }`}
          >
            এখনই অর্ডার করুন
          </span>
          <span
            className={`font-semibold tracking-wider uppercase text-[#dfa369]/80 ${
              isFull ? "text-[17px]" : isRightColumn ? "text-[13px]" : "text-[12px] truncate"
            }`}
          >
            {isFull ? "FRESH & STEAMING HOT • AVAILABLE NOW" : "FRESH & STEAMING HOT"}
          </span>
        </div>
      </div>
    </div>
  );

  const flavorGrid = (
    <div
      className={`grid grid-cols-3 ${
        isFull ? "gap-4 pt-2" : isRightColumn ? "gap-3 pt-2" : "gap-2 pt-1"
      }`}
    >
      {cornItems.map((item) => {
        const isActive = item.en === activeFlavor.en;
        return (
          <div
            key={item.en}
            className={`border transition-all ${
              isFull
                ? "rounded-2xl px-4 py-3"
                : isRightColumn
                  ? "rounded-2xl px-3.5 py-3"
                  : "rounded-xl px-2.5 py-2"
            } ${
              !item.available
                ? "bg-black/40 border-white/10 opacity-45"
                : isActive
                  ? "bg-[#fed329]/15 border-[#fed329] shadow-[0_0_20px_rgba(254,211,41,0.18)]"
                  : "bg-white/5 border-white/15"
            }`}
          >
            <div className="flex items-center justify-between gap-1.5">
              <span
                className={`font-bold truncate ${
                  isFull ? "text-[20px]" : isRightColumn ? "text-[17px]" : "text-[13px]"
                } ${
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
                className={`font-black tabular-nums shrink-0 ${
                  isFull ? "text-[24px]" : isRightColumn ? "text-[20px]" : "text-[15px]"
                } ${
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
            {!isRightPhoto && (
              <p
                className={`truncate mt-0.5 ${
                  isFull ? "text-[15px]" : "text-[13px]"
                } ${!item.available ? "line-through text-white/35" : "text-white/60"}`}
              >
                {item.en}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <foreignObject
      x={bounds.x}
      y={bounds.y}
      width={bounds.width}
      height={bounds.height}
      className="pointer-events-none"
    >
      <div className="sr-only" aria-hidden="true">
        {CORN_FLAVORS.map((f) => (
          <Image key={f.en} src={f.image} alt="" width={80} height={80} unoptimized />
        ))}
      </div>

      <div
        className={`w-full h-full ${isFull ? "p-2" : "p-1.5"} transition-all duration-700 ease-out ${
          showSpotlight
            ? "opacity-100 scale-100 translate-y-0"
            : "opacity-0 scale-[0.97] translate-y-3"
        }`}
      >
        <div
          className={`relative w-full h-full overflow-hidden border-2 border-[#c47a35]/55 shadow-[0_28px_80px_rgba(0,0,0,0.95)] ${
            isFull ? "rounded-xl" : "rounded-2xl"
          } ${
            isRightColumn
              ? "flex flex-col justify-between px-7 py-6"
              : "flex items-center"
          }`}
          style={{
            backgroundColor: "#140502",
            backgroundImage: isRightColumn
              ? "radial-gradient(circle at 50% 30%, rgba(254, 211, 41, 0.16) 0%, rgba(141, 70, 30, 0.14) 38%, #140502 74%)"
              : "radial-gradient(circle at 24% 52%, rgba(254, 211, 41, 0.16) 0%, rgba(141, 70, 30, 0.14) 36%, #140502 72%)",
          }}
        >
          {isRightColumn ? (
            <>
              {badgeRow}
              <div className="flex items-center gap-6 my-auto">
                <div className="w-[310px] h-[310px] flex items-center justify-center relative shrink-0">
                  {heroImage}
                </div>
                <div className="flex-1 min-w-0">{flavorDetails}</div>
              </div>
              {flavorGrid}
            </>
          ) : (
            <>
              <div
                className={`h-full flex items-center justify-center relative shrink-0 ${
                  isFull ? "w-[700px] px-6" : "w-[300px] px-3"
                }`}
              >
                {heroImage}
              </div>
              <div
                className={`flex-1 min-w-0 h-full flex flex-col justify-between ${
                  isFull ? "pr-14 pl-4 py-9" : "pr-6 pl-2 py-5"
                }`}
              >
                {badgeRow}
                {flavorDetails}
                {flavorGrid}
              </div>
            </>
          )}

          {showSpotlight && (
            <div
              className={`absolute bottom-0 left-0 right-0 bg-white/10 ${
                isRightPhoto ? "h-1" : "h-1.5"
              }`}
            >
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

"use client";

import { useEffect, useState } from "react";
import { MenuData } from "./menu-constants";
import CornSpotlight from "./display/CornSpotlight";
import CornSteamingBanner from "./display/CornSteamingBanner";
import OrderDisplayCards from "./display/OrderDisplayCards";
import PayFirstMarquee from "./display/PayFirstMarquee";
import UnavailableItemOverlays from "./display/UnavailableItemOverlays";

interface Props {
  data: MenuData;
}

/**
 * Full-screen SVG menu display rendered over public/original.jpg with real-time
 * order cards, unavailable-item overlays, periodic Corn spotlight, and Pay First marquee.
 */
export default function ImageMenuDisplay({ data }: Props) {
  const showOrders = data.showOrders !== false;
  const showPayFirst = data.showPayFirst !== false;
  const currentOrder = data.currentOrder ?? 1;
  const cornHighlightInterval = data.cornHighlightInterval ?? 30;
  const cornSpotlightPosition = data.cornSpotlightPosition ?? "right-column";
  const cornSteamingUntil = data.cornSteamingUntil ?? null;
  const [isSteamingTimerActive, setIsSteamingTimerActive] = useState(false);

  useEffect(() => {
    if (!cornSteamingUntil) {
      const clearTimer = setTimeout(() => setIsSteamingTimerActive(false), 0);
      return () => clearTimeout(clearTimer);
    }
    const delay = cornSteamingUntil - Date.now();
    if (delay <= 0) {
      const clearTimer = setTimeout(() => setIsSteamingTimerActive(false), 0);
      return () => clearTimeout(clearTimer);
    }
    const startTimer = setTimeout(() => setIsSteamingTimerActive(true), 0);
    const expireTimer = setTimeout(() => setIsSteamingTimerActive(false), delay + 50);
    return () => {
      clearTimeout(startTimer);
      clearTimeout(expireTimer);
    };
  }, [cornSteamingUntil]);

  const hasAvailableCorn = data.items
    .filter((i) => i.category === "corn")
    .some((i) => i.available);
  const isCornSteaming = hasAvailableCorn && isSteamingTimerActive;

  return (
    <div className="w-full h-full flex items-center justify-center bg-[#0c0502] overflow-hidden select-none">
      <div
        className="relative max-w-full max-h-full flex items-center justify-center"
        style={{
          width: "100vw",
          height: "100vh",
        }}
      >
        <svg
          viewBox="0 0 1940 1094"
          className="w-full h-full object-contain pointer-events-none"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <filter id="distressedGrunge" x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence type="fractalNoise" baseFrequency="0.22" numOctaves="3" result="noise" />
              <feColorMatrix
                type="matrix"
                values="1 0 0 0 0
                        0 1 0 0 0
                        0 0 1 0 0
                        0 0 0 8 -1.6"
                in="noise"
                result="grungeMask"
              />
              <feComposite in="SourceGraphic" in2="grungeMask" operator="in" />
            </filter>
          </defs>

          <image href="/original.jpg" width="1940" height="1094" />

          {showOrders && <OrderDisplayCards currentOrder={currentOrder} />}

          <UnavailableItemOverlays items={data.items} />

          <CornSteamingBanner
            items={data.items}
            steamingUntil={cornSteamingUntil}
          />

          <CornSpotlight
            items={data.items}
            intervalSeconds={cornHighlightInterval}
            position={cornSpotlightPosition}
            paused={isCornSteaming}
          />

          {showPayFirst && <PayFirstMarquee />}
        </svg>
      </div>
    </div>
  );
}

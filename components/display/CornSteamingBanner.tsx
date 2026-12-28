"use client";

import { useEffect, useState } from "react";
import { MenuItem } from "../menu-constants";

interface CornSteamingBannerProps {
  items: MenuItem[];
  steamingUntil: number | null;
}

function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

const CORN_ITEM_NAMES = [
  "Regular Masala Corn",
  "Sweet Chili Corn",
  "Naga Corn",
] as const;

/**
 * Native SVG steaming indicator styled to match the PAY FIRST grunge stamp and
 * ORDER cards. Sits flush-left above Regular Masala Corn beside the Masala Corn
 * header (x=994..1268, y=718..776) so the original menu typography, emojis, and
 * UnavailableItemOverlays remain completely intact.
 */
export default function CornSteamingBanner({
  items,
  steamingUntil,
}: CornSteamingBannerProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!steamingUntil) return;
    const syncTimer = setTimeout(() => setNow(Date.now()), 0);
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => {
      clearTimeout(syncTimer);
      clearInterval(interval);
    };
  }, [steamingUntil]);

  const hasAvailableCorn = CORN_ITEM_NAMES.some((en) => {
    const match = items.find((i) => i.name === en);
    return match ? match.available : true;
  });

  const remainingMs = steamingUntil ? steamingUntil - now : 0;
  if (!steamingUntil || remainingMs <= 0 || !hasAvailableCorn) {
    return null;
  }

  return (
    <g id="corn-steaming-banner" className="pointer-events-none">

      <g
        fill="none"
        stroke="#dfa369"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.7"
      >
        <path
          d="M1044 714 C1040 709, 1048 704, 1044 699"
          className="corn-steam-wisp"
          style={{ animationDelay: "0s" }}
        />
        <path
          d="M1066 713 C1062 707, 1070 702, 1066 697"
          className="corn-steam-wisp"
          style={{ animationDelay: "0.8s" }}
        />
        <path
          d="M1088 714 C1084 709, 1092 704, 1088 699"
          className="corn-steam-wisp"
          style={{ animationDelay: "1.6s" }}
        />
      </g>


      <g filter="url(#distressedGrunge)">
        <rect
          x="994"
          y="718"
          width="144"
          height="58"
          rx="8"
          ry="8"
          fill="#fed329"
        />
        <rect
          x="999"
          y="723"
          width="134"
          height="48"
          rx="5"
          ry="5"
          fill="none"
          stroke="#1a0702"
          strokeWidth="2"
          strokeOpacity="0.85"
        />
      </g>


      <text
        x="1066"
        y="747"
        textAnchor="middle"
        fill="#1a0702"
        fontSize="19"
        fontWeight="800"
        fontFamily="'Hind Siliguri', 'Anek Bangla', 'Google Sans', sans-serif"
      >
        স্টিম হচ্ছে
      </text>
      <text
        x="1066"
        y="764"
        textAnchor="middle"
        fill="#1a0702"
        fillOpacity="0.82"
        fontSize="11.5"
        fontWeight="800"
        fontFamily="'Bebas Neue', Impact, 'Arial Black', sans-serif"
        letterSpacing="2"
      >
        STEAMING NOW
      </text>


      <rect
        x="1146"
        y="718"
        width="118"
        height="58"
        rx="10"
        ry="10"
        fill="#1a0702"
        fillOpacity="0.93"
        stroke="#8d461e"
        strokeOpacity="0.85"
        strokeWidth="1.5"
      />
      <text
        x="1205"
        y="734"
        textAnchor="middle"
        fill="#dfa369"
        fontSize="10"
        fontWeight="800"
        fontFamily="'Google Sans', 'Inter', system-ui, sans-serif"
        letterSpacing="1.8"
      >
        READY IN
      </text>
      <text
        x="1205"
        y="766"
        textAnchor="middle"
        fill="#fed329"
        fontSize="34"
        fontWeight="900"
        fontFamily="'Bebas Neue', Impact, 'Arial Black', sans-serif"
        letterSpacing="2"
        filter="url(#distressedGrunge)"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        {formatCountdown(remainingMs)}
      </text>


      <line
        x1="1276"
        y1="726"
        x2="1276"
        y2="768"
        stroke="#dfa369"
        strokeOpacity="0.32"
        strokeWidth="1.5"
      />
    </g>
  );
}

"use client";

import { useState } from "react";
import { barlowCondensed } from "@/app/fonts";
import { useReducedMotion } from "@/lib/useReducedMotion";

const defaultItems = [
  "Lattiavalut",
  "Mastertop",
  "Kuviobetoni",
  "Pinnoitukset",
  "Kovabetonointi",
  "Kiillotettu betoni",
  "Pohjois-Suomi",
  "Kiinteä hinta",
];

export default function Ticker({ items }: { items?: string[] }) {
  const resolved = items?.length ? items : defaultItems;
  // Duplicate for seamless loop
  const doubled = [...resolved, ...resolved];
  const [paused, setPaused] = useState(false);
  const reducedMotion = useReducedMotion();

  return (
    <div className="relative bg-[var(--steel)] py-3 overflow-hidden whitespace-nowrap border-b border-[rgba(240,192,0,0.08)]">
      <div className="ticker-track" style={{ animationPlayState: paused ? "paused" : "running" }}>
        {doubled.map((item, i) => (
          <span
            key={i}
            aria-hidden={i >= resolved.length ? true : undefined}
            className={`
              ${barlowCondensed.className}
              font-extrabold text-[0.75rem] tracking-[4px] uppercase
              text-[var(--mid)] px-10
              inline-flex items-center gap-6
            `}
          >
            <span className="w-1.5 h-1.5 bg-[var(--yellow)] shrink-0" />
            {item}
          </span>
        ))}
      </div>
      {!reducedMotion && (
        <button type="button" onClick={() => setPaused((value) => !value)} className="absolute right-2 top-1/2 -translate-y-1/2 bg-[var(--steel)] px-2 py-1 text-xs text-[var(--off-white)] underline">
          {paused ? "Käynnistä nauha" : "Pysäytä nauha"}
        </button>
      )}
    </div>
  );
}

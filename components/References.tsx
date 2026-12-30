"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { barlowCondensed, barlow } from "@/app/fonts";
import { useReducedMotion } from "@/lib/useReducedMotion";

export type ReferenceItem = {
  _key?: string;
  slug?: string;
  imageUrl?: string;
  caption?: string;
  tag?: string;
  location?: string;
  sizeM2?: number;
  excerpt?: string;
};

export type ReferencesContent = {
  heading: string;
  subheading?: string;
  items: ReferenceItem[];
};

export default function References({
  content,
}: {
  content: ReferencesContent;
}) {
  if (!content.items?.length) return null;
  return <ReferenceCarousel content={content} />;
}

function ReferenceCarousel({ content }: { content: ReferencesContent }) {
  const { heading, items } = content;
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [isAutoplayPaused, setIsAutoplayPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const reducedMotion = useReducedMotion();


  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 2);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 2);
  }, []);

  useEffect(() => {
    updateScrollState();
    const track = trackRef.current;
    if (!track) return;
    const observer = new ResizeObserver(updateScrollState);
    observer.observe(track);
    return () => observer.disconnect();
  }, [items.length, updateScrollState]);

  const scroll = useCallback((dir: "left" | "right") => {
    const el = trackRef.current;
    if (!el) return;
    const cardWidth = el.querySelector("article")?.offsetWidth ?? 400;
    const scrollStep = cardWidth + 3;
    const maxScrollLeft = Math.max(0, el.scrollWidth - el.clientWidth);

    if (dir === "right") {
      if (el.scrollLeft >= maxScrollLeft - 2) {
        el.scrollTo({ left: 0, behavior: "auto" });
        return;
      }

      const nextLeft = el.scrollLeft + scrollStep;
      el.scrollTo({
        left: Math.min(nextLeft, maxScrollLeft),
        behavior: reducedMotion ? "auto" : "smooth",
      });
      return;
    }

    if (el.scrollLeft <= 2) {
      el.scrollTo({ left: maxScrollLeft, behavior: "auto" });
      return;
    }

    const nextLeft = el.scrollLeft - scrollStep;
    el.scrollTo({
      left: Math.max(nextLeft, 0),
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }, [reducedMotion]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.35 }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (items.length < 2 || isAutoplayPaused || isHovered || reducedMotion || !isInView) return;

    const intervalId = window.setInterval(() => {
      scroll("right");
    }, 4200);

    return () => window.clearInterval(intervalId);
  }, [isAutoplayPaused, isHovered, reducedMotion, isInView, items.length, scroll]);

  return (
    <section
      ref={sectionRef}
      className="py-20 border-t-[3px] border-[var(--steel)]"
      id="referenssit"
      onFocusCapture={(event) => {
        if (event.target.matches(":focus-visible")) setIsAutoplayPaused(true);
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Section header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-12 gap-4 px-6 md:px-12">
        <div>
          <div
            className={`${barlow.className} text-[0.65rem] font-semibold tracking-[3px] uppercase text-[var(--yellow)] mb-4 flex items-center gap-3`}
          >
            <span className="text-[var(--concrete-gray)]">{"//"}</span>
            Referenssit
          </div>
          <h2
            data-motion="heading"
            className={`${barlowCondensed.className} font-black text-[clamp(2.5rem,5vw,4.5rem)] uppercase tracking-[2px] leading-[0.95] text-[var(--off-white)]`}
          >
            {heading || "Viimeaikaiset kohteet."}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          {/* Arrow buttons */}
          <button
            onClick={() => scroll("left")}
            aria-label="Edellinen"
            disabled={!canScrollLeft && !canScrollRight}
            className="w-11 h-11 flex items-center justify-center border border-[var(--steel)] text-[var(--light)] transition-all duration-300 enabled:hover:border-[var(--yellow)] enabled:hover:text-[var(--yellow)] disabled:opacity-30"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            onClick={() => scroll("right")}
            aria-label="Seuraava"
            disabled={!canScrollLeft && !canScrollRight}
            className="w-11 h-11 flex items-center justify-center border border-[var(--steel)] text-[var(--light)] transition-all duration-300 enabled:hover:border-[var(--yellow)] enabled:hover:text-[var(--yellow)] disabled:opacity-30"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
          {!reducedMotion && items.length > 1 && (canScrollLeft || canScrollRight) && (
            <button type="button" onClick={() => setIsAutoplayPaused((paused) => !paused)} className="text-xs text-[var(--light)] underline underline-offset-2">
              {isAutoplayPaused ? "Käynnistä automaattinen vieritys" : "Pysäytä automaattinen vieritys"}
            </button>
          )}

          <Link
            href="/referenssit"
            className={`${barlow.className} text-xs tracking-[2px] uppercase text-[var(--yellow)] border border-[var(--yellow)] px-5 py-2.5 hover:bg-[var(--yellow)] hover:text-[var(--black)] transition-all duration-300 shrink-0 hidden sm:block`}
          >
            Kaikki kohteet →
          </Link>
        </div>
      </div>

      {/* Carousel */}
      <div className="relative">
        <div
          ref={trackRef}
          onScroll={updateScrollState}
          onTouchStart={() => setIsAutoplayPaused(true)}
          className="flex gap-[3px] overflow-x-auto scroll-smooth snap-x snap-mandatory pl-6 md:pl-12 pr-6 md:pr-12 no-scrollbar"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {items.map((ref, index) => (
            <article
              key={ref._key ?? `ref-${index}`}
              data-motion="card"
              className={`relative overflow-hidden bg-[var(--black)] group shrink-0 snap-start w-[85vw] sm:w-[45vw] lg:w-[30vw] xl:w-[22vw] aspect-[3/4] ${ref.slug ? "cursor-pointer" : ""}`}
            >
              {ref.slug && (
                <Link href={`/referenssit/${encodeURIComponent(ref.slug)}`} className="absolute inset-0 z-[6] focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[var(--yellow)]">
                  <span className="sr-only">Lue lisää: {ref.caption || "referenssi"}</span>
                </Link>
              )}
              {ref.imageUrl ? (
                <Image
                  src={ref.imageUrl}
                  alt={ref.caption || ref.tag || "Referenssikohde"}
                  fill
                  sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 85vw"
                  className="object-cover grayscale-[40%] brightness-[0.5] transition-all duration-500 group-hover:grayscale-0 group-hover:brightness-[0.35] group-hover:scale-105"
                />
              ) : (
                <div className="absolute inset-0 bg-[var(--panel)]" />
              )}

              {/* Hover border */}
              <div className="absolute inset-0 border-0 border-[var(--yellow)] transition-all duration-300 pointer-events-none z-[3] group-hover:border-2" />

              {/* Content overlay */}
              <div className="absolute inset-0 flex flex-col justify-end p-5 z-[2]">
                {ref.tag && (
                  <span
                    className={`${barlow.className} inline-block text-[0.55rem] tracking-[2px] uppercase bg-[var(--yellow)] text-[var(--black)] px-2 py-0.5 mb-2 w-fit font-semibold`}
                  >
                    {ref.tag}
                  </span>
                )}

                {ref.caption && (
                  <h3
                    className={`${barlowCondensed.className} font-extrabold text-lg uppercase tracking-[1.5px] text-[var(--off-white)] leading-[1.1]`}
                  >
                    {ref.caption}
                  </h3>
                )}

                <div
                  className={`${barlow.className} mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.6rem] tracking-[1px] text-[var(--light)]`}
                >
                  {ref.location && <span>{ref.location}</span>}
                  {typeof ref.sizeM2 === "number" && ref.sizeM2 > 0 && (
                    <span>{ref.sizeM2} m²</span>
                  )}
                </div>
              </div>

              {/* Yellow bottom stripe */}
              <div className="absolute bottom-0 left-0 w-full h-[3px] bg-[var(--yellow)] z-[4] scale-x-0 origin-left transition-transform duration-400 group-hover:scale-x-100" />
            </article>
          ))}
        </div>

        {/* Edge fades */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-[var(--dark)] to-transparent z-[5]" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-[var(--dark)] to-transparent z-[5]" />
      </div>

      {/* Mobile "all references" link */}
      <div className="mt-8 px-6 md:px-12 sm:hidden">
        <Link
          href="/referenssit"
          className={`${barlow.className} text-xs tracking-[2px] uppercase text-[var(--yellow)] border border-[var(--yellow)] px-5 py-2.5 hover:bg-[var(--yellow)] hover:text-[var(--black)] transition-all duration-300 inline-block`}
        >
          Kaikki kohteet →
        </Link>
      </div>
    </section>
  );
}

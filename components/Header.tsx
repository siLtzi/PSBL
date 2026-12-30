"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, ChevronDown } from "lucide-react";
import { barlowCondensed, barlow } from "@/app/fonts";
import { gsap } from "gsap";

export default function Header() {
  const pathname = usePathname();

  if (pathname.startsWith("/studio")) {
    return null;
  }

  return <SiteHeader key={pathname} />;
}

function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 80);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "unset";
    return () => { document.body.style.overflow = ''; };
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen || !menuRef.current) return;
    const menu = menuRef.current;
    const trigger = menuButtonRef.current;
    menu.querySelector<HTMLElement>("a")?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsMenuOpen(false);
      } else if (event.key === "Tab") {
        const links = Array.from(menu.querySelectorAll<HTMLElement>("a, button:not([disabled])"));
        const focusable = trigger ? [trigger, ...links] : links;
        if (!focusable.length) return;
        const index = focusable.indexOf(document.activeElement as HTMLElement);
        if (event.shiftKey && index <= 0) {
          event.preventDefault();
          focusable[focusable.length - 1].focus();
        } else if (!event.shiftKey && (index === -1 || index === focusable.length - 1)) {
          event.preventDefault();
          focusable[0].focus();
        }
      }
    };
    const desktop = window.matchMedia("(min-width: 768px)");
    const onResize = () => { if (desktop.matches) setIsMenuOpen(false); };
    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onResize);
    const ctx = gsap.context(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(".mobile-menu-bg", { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power2.out" });
      gsap.fromTo(".mobile-link", { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, stagger: 0.06, ease: "back.out(1.4)", delay: 0.05 });
    }, menuRef);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onResize);
      ctx.revert();
      if (trigger?.isConnected) trigger.focus();
    };
  }, [isMenuOpen]);

  const navLinks = [
    { label: "Palvelut", href: "/palvelut", id: "palvelut", hasDropdown: true },
    { label: "Referenssit", href: "/referenssit", id: "referenssit" },
    { label: "Blogi", href: "/blogi", id: "blogi" },
    { label: "Yhteystiedot", href: "/yhteystiedot", id: "yhteystiedot" },
  ];

  const services = [
    { label: "Betonilattiatyöt", href: "/palvelut/betonilattiatyot-lattiavalut" },
    { label: "Kuivasirotelattiat", href: "/palvelut/kuivasirotelattiat-mastertoplattiat" },
    { label: "Lattiapinnoitukset", href: "/palvelut/lattiapinnoitukset" },
    { label: "Kovabetonointi", href: "/palvelut/kovabetonointi" },
    { label: "Kiillotettu betonilattia", href: "/palvelut/kiillotettu-betonilattia" },
  ];

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openDropdown = useCallback(() => {
    if (dropdownTimeout.current) clearTimeout(dropdownTimeout.current);
    setDropdownOpen(true);
  }, []);

  const closeDropdown = useCallback(() => {
    if (dropdownTimeout.current) clearTimeout(dropdownTimeout.current);
    dropdownTimeout.current = setTimeout(() => setDropdownOpen(false), 150);
  }, []);

  useEffect(() => () => {
    if (dropdownTimeout.current) clearTimeout(dropdownTimeout.current);
  }, []);

  return (
    <>
      {/* TOPBAR */}
      <header
        className={`
          fixed top-0 left-0 right-0 z-[1000]
          flex items-center justify-between
          px-8 h-[60px]
          border-b-[3px] border-[var(--yellow)]
          transition-all duration-400
          ${scrolled
            ? "bg-[rgba(13,13,13,0.92)] backdrop-blur-[12px]"
            : "bg-[var(--black)]"
          }
        `}
      >
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-3"
        >
          <Image width={120} height={40}
            src="/logo_psbl123.svg"
            alt="PSBL – Pohjois-Suomen Betonilattiat"
            className="h-8 w-auto brightness-0 invert"
          />
        </Link>

        {/* Desktop nav */}
        <ul className="hidden md:flex list-none h-full">
          {navLinks.map((link) => (
            <li
              key={link.id}
              className="relative h-full flex"
              onMouseEnter={link.hasDropdown ? openDropdown : undefined}
              onMouseLeave={link.hasDropdown ? closeDropdown : undefined}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setDropdownOpen(false);
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape" && dropdownOpen) {
                  setDropdownOpen(false);
                  event.currentTarget.querySelector<HTMLButtonElement>("button")?.focus();
                }
              }}
            >
              <Link
                href={link.href}
                className={`
                  ${barlow.className}
                  motion-nav-link relative flex items-center h-full px-3 lg:px-6 gap-1.5
                  text-[0.7rem] font-semibold tracking-[2px] uppercase
                  text-[var(--mid)] border-l border-[var(--steel)]
                  transition-all duration-200
                  hover:text-[var(--yellow)] hover:bg-[rgba(240,192,0,0.05)]
                `}
              >
                {link.label}
              </Link>
              {link.hasDropdown && (
                <button
                  type="button"
                  aria-label="Palveluiden alavalikko"
                  aria-expanded={dropdownOpen}
                  aria-controls="services-dropdown"
                  onClick={() => setDropdownOpen((open) => !open)}
                  className="px-2 text-[var(--light)] hover:text-[var(--yellow)] focus-visible:outline-2 focus-visible:outline-[var(--yellow)]"
                >
                  <ChevronDown aria-hidden="true" className={`w-3.5 h-3.5 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`} />
                </button>
              )}

              {/* Palvelut dropdown */}
              {link.hasDropdown && dropdownOpen && (
                <div
                  id="services-dropdown"
                  className="absolute top-full left-0 min-w-[260px] bg-[var(--black)] border border-[var(--steel)] border-t-[3px] border-t-[var(--yellow)] shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
                  onMouseEnter={openDropdown}
                  onMouseLeave={closeDropdown}
                >
                  <Link
                    href="/palvelut"
                    className={`
                      ${barlow.className}
                      block px-5 py-3 text-[0.7rem] font-bold tracking-[2px] uppercase
                      text-[var(--yellow)] border-b border-[var(--steel)]
                      hover:bg-[rgba(240,192,0,0.05)] transition-colors
                    `}
                  >
                    Kaikki palvelut →
                  </Link>
                  {services.map((service) => (
                    <Link
                      key={service.href}
                      href={service.href}
                      className={`
                        ${barlow.className}
                        block px-5 py-2.5 text-[0.75rem] font-medium
                        text-[var(--light)]
                        hover:text-[var(--yellow)] hover:bg-[rgba(240,192,0,0.05)]
                        hover:pl-6 transition-all duration-200
                      `}
                    >
                      {service.label}
                    </Link>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>

        {/* Desktop CTA */}
        <Link
          href="/yhteystiedot"
          className={`
            ${barlowCondensed.className}
            button-cta button-cta-fill-yellow group
            hidden md:block
            font-extrabold text-[0.8rem] tracking-[2px] uppercase
            px-6 py-2.5
            bg-(--yellow) text-(--black)
          `}
        >
          <span className="button-cta-label">Pyydä tarjous</span>
        </Link>

        {/* Mobile hamburger */}
        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="md:hidden relative z-50 p-2 text-[var(--off-white)] hover:text-[var(--yellow)] transition-colors"
          aria-label={isMenuOpen ? "Sulje valikko" : "Avaa valikko"}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
        >
          {isMenuOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
        </button>
      </header>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div id="mobile-menu" ref={menuRef} className="fixed inset-0 z-[999] flex justify-center md:hidden">
          <div className="mobile-menu-bg absolute inset-0 bg-[var(--black)] opacity-0" />
          <div className="relative flex flex-col w-full bg-[var(--black)] border-t-[3px] border-[var(--yellow)] px-6 pt-20 pb-10 overflow-y-auto">
            <nav className={`flex flex-col gap-6 ${barlowCondensed.className}`}>
              <Link href="/" onClick={() => setIsMenuOpen(false)} className="mobile-link text-2xl font-black text-[var(--off-white)] uppercase tracking-[2px] hover:text-[var(--yellow)] transition-colors">
                Etusivu
              </Link>

              <div className="mobile-link flex flex-col gap-3">
                <span className={`${barlow.className} text-xs font-bold text-[var(--mid)] uppercase tracking-[3px] border-b border-[var(--steel)] pb-2`}>
                  Palvelut
                </span>
                <div className="flex flex-col gap-2 pl-1">
                  {services.map((service, index) => (
                    <Link
                      key={index}
                      href={service.href}
                      prefetch={false}
                      onClick={() => setIsMenuOpen(false)}
                      className={`${barlow.className} text-sm font-medium text-[var(--light)] hover:text-[var(--yellow)] transition-all duration-200`}
                    >
                      {service.label}
                    </Link>
                  ))}
                </div>
              </div>

              <Link href="/referenssit" onClick={() => setIsMenuOpen(false)} className="mobile-link text-2xl font-black text-[var(--off-white)] uppercase tracking-[2px] hover:text-[var(--yellow)] transition-colors">
                Referenssit
              </Link>

              <Link href="/blogi" onClick={() => setIsMenuOpen(false)} className="mobile-link text-2xl font-black text-[var(--off-white)] uppercase tracking-[2px] hover:text-[var(--yellow)] transition-colors">
                Blogi
              </Link>

              <Link href="/yhteystiedot" onClick={() => setIsMenuOpen(false)} className="mobile-link text-2xl font-black text-[var(--off-white)] uppercase tracking-[2px] hover:text-[var(--yellow)] transition-colors mt-2">
                Yhteystiedot
              </Link>
            </nav>

            <div className={`mt-10 mobile-link ${barlow.className}`}>
              <a href="tel:+358442480482" className="block text-xl font-bold text-[var(--yellow)] mb-1">
                044 2480 482
              </a>
              <a href="mailto:toimisto@psbl.fi" className="block text-sm text-[var(--mid)]">
                toimisto@psbl.fi
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

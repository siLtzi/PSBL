"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const selector = "[data-motion]";
const easing = "cubic-bezier(0.16, 1, 0.3, 1)";

const keyframes: Record<string, Keyframe[]> = {
  heading: [
    { opacity: 0, clipPath: "inset(0 0 100% 0)", transform: "translate3d(0, 24px, 0)" },
    { opacity: 1, clipPath: "inset(0 0 0% 0)", transform: "translate3d(0, 0, 0)" },
  ],
  media: [
    { clipPath: "polygon(0 0, 0 0, 0 100%, 0 100%)" },
    { clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)" },
  ],
  card: [
    { opacity: 0, clipPath: "inset(0 0 16% 0)", transform: "translate3d(0, 38px, 0)" },
    { opacity: 1, clipPath: "inset(0 0 0% 0)", transform: "translate3d(0, 0, 0)" },
  ],
  "service-card": [
    { opacity: 0, transform: "translate3d(0, 16px, 0)" },
    { opacity: 1, transform: "translate3d(0, 0, 0)" },
  ],
  detail: [
    { opacity: 0, transform: "translate3d(0, 18px, 0)" },
    { opacity: 1, transform: "translate3d(0, 0, 0)" },
  ],
  line: [
    { clipPath: "inset(0 100% 0 0)" },
    { clipPath: "inset(0 0% 0 0)" },
  ],
};

export default function SiteMotion() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname.startsWith("/studio")) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let dispose = () => {};

    const start = () => {
      dispose();
      if (preference.matches || !("IntersectionObserver" in window)) return;

      const observed = new WeakSet<Element>();
      const animations = new Set<Animation>();
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          const element = entry.target;
          if (!(element instanceof HTMLElement)) continue;
          const frames = keyframes[element.dataset.motion || ""];
          const focused = document.activeElement === document.body ? null : document.activeElement;
          if (!frames || (focused && (element.contains(focused) || focused.contains(element)))) continue;

          const siblings = element.parentElement
            ? Array.from(element.parentElement.children).filter((child) => child.hasAttribute("data-motion"))
            : [];
          const index = Math.max(0, siblings.indexOf(element));
          const animation = element.animate(frames, {
            duration: element.dataset.motion === "media" ? 1100 : element.dataset.motion === "service-card" ? 1000 : 850,
            delay: Math.min(index % 4, 3) * 80,
            easing: element.dataset.motion === "service-card" ? "cubic-bezier(0.25, 0.1, 0.25, 1)" : easing,
            fill: "backwards",
          });
          animations.add(animation);
          animation.onfinish = () => animations.delete(animation);
          animation.oncancel = () => animations.delete(animation);
          if (element.dataset.motion === "media" || element.dataset.motion === "card") {
            const image = element.querySelector("img");
            if (image) {
              const imageAnimation = image.animate(
                [
                  { transform: "scale(1.14)" },
                  { transform: "scale(1)" },
                ],
                { duration: 1350, delay: Math.min(index % 4, 3) * 80, easing, fill: "backwards" },
              );
              animations.add(imageAnimation);
              imageAnimation.onfinish = () => animations.delete(imageAnimation);
              imageAnimation.oncancel = () => animations.delete(imageAnimation);
            }
          }
        }
      }, { threshold: 0, rootMargin: "0px 0px -2% 0px" });

      const register = (element: Element) => {
        if (observed.has(element)) return;
        observed.add(element);
        const rect = element.getBoundingClientRect();
        // Never replay an entrance over content that is already on screen.
        if (rect.top < window.innerHeight && rect.bottom > 0) return;
        observer.observe(element);
      };
      const scan = (node: ParentNode) => {
        if (node instanceof Element && node.matches(selector)) register(node);
        node.querySelectorAll(selector).forEach(register);
      };
      scan(document);
      const mutations = new MutationObserver((records) => {
        for (const record of records) {
          record.addedNodes.forEach((node) => {
            if (node instanceof Element) scan(node);
          });
        }
      });
      mutations.observe(document.body, { childList: true, subtree: true });

      const onFocus = (event: FocusEvent) => {
        if (!(event.target instanceof Element)) return;
        for (const animation of animations) {
          const target = animation.effect instanceof KeyframeEffect ? animation.effect.target : null;
          if (target instanceof Element && (target.contains(event.target) || event.target.contains(target))) {
            animation.cancel();
          }
        }
      };
      document.addEventListener("focusin", onFocus);
      dispose = () => {
        observer.disconnect();
        mutations.disconnect();
        document.removeEventListener("focusin", onFocus);
        animations.forEach((animation) => animation.cancel());
        animations.clear();
      };
    };

    start();
    preference.addEventListener("change", start);
    return () => {
      preference.removeEventListener("change", start);
      dispose();
    };
  }, [pathname]);

  return null;
}

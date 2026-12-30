import type { HeroContent } from "@/components/Hero";

export type HeroSettings = {
  [K in keyof HeroContent]?: HeroContent[K] | null;
};

export function resolveHeroContent(fallback: HeroContent, settings: HeroSettings | null): HeroContent {
  return {
    titleLine1: settings?.titleLine1 ?? fallback.titleLine1,
    titleLine2: settings?.titleLine2 ?? fallback.titleLine2,
    heroHeadingLine1: settings?.heroHeadingLine1 ?? fallback.heroHeadingLine1,
    heroHeadingLine2: settings?.heroHeadingLine2 ?? fallback.heroHeadingLine2,
    heroHeadingLine3: settings?.heroHeadingLine3 ?? fallback.heroHeadingLine3,
    subtitle: settings?.subtitle ?? fallback.subtitle,
    primaryCtaLabel: settings?.primaryCtaLabel ?? fallback.primaryCtaLabel,
    primaryCtaHref: settings?.primaryCtaHref ?? fallback.primaryCtaHref,
    secondaryCtaLabel: settings?.secondaryCtaLabel ?? fallback.secondaryCtaLabel,
    secondaryCtaHref: settings?.secondaryCtaHref ?? fallback.secondaryCtaHref,
    videoUrl: settings?.videoUrl ?? fallback.videoUrl,
    heroMessage: settings?.heroMessage ?? fallback.heroMessage,
  };
}

import test from "node:test";
import assert from "node:assert/strict";
import { resolveHeroContent } from "../lib/home-content.ts";

const fallback = {
  titleLine1: "Yritys",
  titleLine2: "Nimi",
  heroHeadingLine1: "Ensimmäinen",
  heroHeadingLine2: "Toinen",
  heroHeadingLine3: "Kolmas",
  subtitle: "Kuvaus",
  primaryCtaLabel: "Palvelut",
  primaryCtaHref: "/palvelut",
  secondaryCtaLabel: "Yhteystiedot",
  secondaryCtaHref: "/yhteystiedot",
  videoUrl: "/video.mp4",
};

test("missing and null CMS fields retain the hero defaults", () => {
  const settings = Object.fromEntries(Object.keys(fallback).map((key) => [key, null]));
  assert.deepEqual(resolveHeroContent(fallback, settings), { ...fallback, heroMessage: undefined });
  assert.equal(resolveHeroContent(fallback, null).heroHeadingLine1, fallback.heroHeadingLine1);
});

test("CMS content, including an intentional empty message, overrides defaults", () => {
  const result = resolveHeroContent(fallback, {
    heroHeadingLine1: "Uusi otsikko",
    videoUrl: "https://example.test/video.webm",
    heroMessage: "",
  });
  assert.equal(result.heroHeadingLine1, "Uusi otsikko");
  assert.equal(result.videoUrl, "https://example.test/video.webm");
  assert.equal(result.heroMessage, "");
  assert.equal(result.subtitle, fallback.subtitle);
});

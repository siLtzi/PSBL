import type { ComponentProps } from 'react';
import type { SanityImageSource } from '@sanity/image-url/lib/types/types';
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PortableText } from "next-sanity";
import { portableTextComponents } from "@/components/portableTextComponents";
import ServiceReferencesGallery from "@/components/ServiceReferencesGallery";
import Footer from "@/components/Footer";
import { sanityClient } from "@/sanity/config";
import { referenceBySlugQuery } from "@/sanity/queries";
import { urlFor } from "@/sanity/lib/image";
import { barlowCondensed, barlow } from "@/app/fonts";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://psbl.fi";

type ReferenceDoc = {
  _id: string;
  title: string;
  tag?: string | null;
  location?: string | null;
  year?: number | null;
  sizeM2?: number | null;
  client?: string | null;
  excerpt?: string | null;
  body?: ComponentProps<typeof PortableText>['value'];
  mainImage?: SanityImageSource;
  gallery?: (SanityImageSource & { _type: string; caption?: string; file?: { asset?: { url?: string } } })[];
};

// ----- Static params for all reference pages -----
export async function generateStaticParams() {
  const refs = await sanityClient.fetch<{ slug: string }[]>(/* groq */ `
    *[_type == "projectReference" && defined(slug.current)]{
      "slug": slug.current
    }
  `);

  return refs.map((r) => ({ slug: r.slug }));
}

// ----- Enhanced Metadata (SEO) -----
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  const data = await sanityClient.fetch<ReferenceDoc | null>(
    referenceBySlugQuery,
    { slug }
  );

  if (!data) return {};

  const title = `${data.title} – Referenssi`;
  const description =
    data.excerpt ??
    `Betonilattiaurakka: ${data.title}${data.location ? `, ${data.location}` : ""}${data.year ? ` ${data.year}` : ""}${data.sizeM2 ? ` – ${data.sizeM2} m²` : ""}`.trim();

  const ogImageUrl = data.mainImage
    ? urlFor(data.mainImage)
        .width(1200)
        .height(630)
        .fit("crop")
        .auto("format")
        .url()
    : undefined;

  return {
    title,
    description,
    alternates: {
      canonical: `${SITE_URL}/referenssit/${slug}`,
    },
    openGraph: {
      title: `${title} | Pohjois-Suomen Betonilattiat`,
      description,
      url: `${SITE_URL}/referenssit/${slug}`,
      type: "article",
      images: ogImageUrl
        ? [
            {
              url: ogImageUrl,
              width: 1200,
              height: 630,
              alt: data.title,
            },
          ]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Pohjois-Suomen Betonilattiat`,
      description,
      images: ogImageUrl ? [ogImageUrl] : undefined,
    },
  };
}

// ----- Page component -----
export default async function ReferencePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const data = await sanityClient.fetch<ReferenceDoc | null>(
    referenceBySlugQuery,
    { slug }
  );

  if (!data) return notFound();

  const {
    title,
    tag,
    location,
    year,
    sizeM2,
    client,
    excerpt,
    body,
    mainImage,
    gallery: rawGallery,
  } = data;

  const rawGalleryArr = rawGallery ?? [];

  // Merge mainImage + gallery into a single media array (images + videos)
  const allMedia = [
    ...(mainImage ? [{ _type: "image" as const, image: mainImage }] : []),
    ...rawGalleryArr.map((item) => {
      if (item._type === "videoObject") {
        return { _type: "video" as const, videoUrl: item.file?.asset?.url, caption: item.caption };
      }
      return { _type: "image" as const, image: item };
    }),
  ];

  // JSON-LD for Reference/Project Page
  const referencePageJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${SITE_URL}/referenssit/${slug}/#article`,
    headline: title,
    description: excerpt || `Betonilattiaurakka: ${location ?? ""} ${year ?? ""}`.trim(),
    url: `${SITE_URL}/referenssit/${slug}`,
    image: mainImage ? urlFor(mainImage).width(1200).url() : undefined,
    datePublished: year ? `${year}-01-01` : undefined,
    author: {
      "@type": "Organization",
      name: "Pohjois-Suomen Betonilattiat Oy",
    },
    publisher: {
      "@type": "Organization",
      name: "Pohjois-Suomen Betonilattiat Oy",
      url: SITE_URL,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/referenssit/${slug}`,
    },
    about: {
      "@type": "Service",
      name: tag || "Betonilattiatyöt",
      areaServed: location
        ? {
            "@type": "Place",
            name: location,
          }
        : undefined,
    },
  };

  return (
    <main className="bg-[var(--dark)] text-[var(--off-white)] min-h-screen">
      {/* JSON-LD Structured Data for Reference */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(referencePageJsonLd),
        }}
      />

      {/* HERO */}
      <section className="motion-page-hero relative w-full bg-[var(--black)] pt-[60px]">
        <div className="py-16 sm:py-20 md:py-24 px-6 md:px-12">
          <div className="max-w-4xl mx-auto">
            {tag && (
              <div className={`${barlow.className} inline-flex items-center bg-[var(--yellow)] text-[var(--black)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] mb-4`}>
                {tag}
              </div>
            )}

            <h1
              className={`
                ${barlowCondensed.className} uppercase
                text-3xl sm:text-4xl md:text-5xl lg:text-6xl
                font-black tracking-[2px]
              `}
            >
              {title}
            </h1>

            {(location || year || sizeM2 || client) && (
              <p
                className={`
                  ${barlow.className}
                  mt-4 text-sm sm:text-base text-[var(--light)]
                `}
              >
                {location && <span>{location}</span>}
                {year && <span> • {year}</span>}
                {typeof sizeM2 === "number" && sizeM2 > 0 && (
                  <span> • {sizeM2} m²</span>
                )}
                {client && <span> • Tilaaja: {client}</span>}
              </p>
            )}
          </div>
        </div>
        <div className="hazard-stripe" />
      </section>

      {/* CONTENT */}
      <section className="py-12 md:py-16 lg:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Excerpt + long description */}
          <div>
            {excerpt && (
              <p
                className={`
                  ${barlow.className}
                  text-sm sm:text-base text-[var(--off-white)] mb-4
                `}
              >
                {excerpt}
              </p>
            )}

            {body && (
              <div
                className={`
                  ${barlow.className}
                  text-sm sm:text-base text-[var(--light)] leading-relaxed prose prose-invert max-w-none
                `}
              >
                <PortableText value={body} components={portableTextComponents} />
              </div>
            )}
          </div>

          {/* All media */}
          {allMedia.length > 0 && (
            <div>
              <h2
                data-motion="heading"
                className={`
                  ${barlowCondensed.className} uppercase
                  text-xl sm:text-2xl font-black tracking-[2px] mb-4
                `}
              >
                KUVAT KOHTEESTA
              </h2>

              <ServiceReferencesGallery
                references={allMedia.map((item, i) => ({
                  _key: String(i),
                  image: item._type === "image" ? item.image : undefined,
                  videoUrl: item._type === "video" ? item.videoUrl : undefined,
                  caption: item._type === "video" ? item.caption : undefined,
                }))}
                serviceTitle={title}
              />
            </div>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}

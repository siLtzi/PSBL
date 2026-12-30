import Image from "next/image";
import Link from "next/link";
import { barlowCondensed, barlow } from "@/app/fonts";
import FinlandMap from "./FinlandMap";

export type AboutContent = {
  headline: string;
  lead: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
  imageUrl: string;
};

export default function About({ content }: { content: AboutContent }) {
  const { headline, lead, body, imageUrl, ctaLabel, ctaHref } = content;

  const listItems = [
    "Betonilattiatyöt, lattiavalut ja pinnoitukset",
    "Kuljetus ja pumppaus yhdestä paikasta",
    "Kiinteähintaiset urakat ilman yllätyksiä",
    "Urakoimme koko Pohjois-Suomessa",
  ];

  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 min-h-[80vh]">
      {/* Left: Visual */}
      <div data-motion="media" className="relative overflow-hidden group bg-[var(--black)] min-h-[400px] lg:min-h-full">
        <Image
          src={imageUrl || "/about.png"}
          alt=""
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
          unoptimized={/^https?:\/\//.test(imageUrl) && !imageUrl.startsWith("https://cdn.sanity.io/images/")}
          className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
        />

        <div className="absolute inset-0 bg-linear-to-t from-black/78 via-black/28 to-black/10" />
        <div className="absolute inset-0 bg-linear-to-r from-black/50 via-transparent to-transparent" />

        <div className="absolute inset-0 bg-linear-to-t from-black/30 via-transparent to-transparent" />

        {/* Corner brackets */}
        <div className="absolute top-8 left-8 w-[50px] h-[50px] border-t-[3px] border-l-[3px] border-[var(--yellow)] z-[2] transition-all duration-400 group-hover:w-[65px] group-hover:h-[65px]" />
        <div className="absolute bottom-8 right-8 w-[50px] h-[50px] border-b-[3px] border-r-[3px] border-[var(--yellow)] z-[2] transition-all duration-400 group-hover:w-[65px] group-hover:h-[65px]" />
      </div>

      {/* Right: Content */}
      <div className="relative overflow-hidden p-10 md:p-16 lg:p-20 flex flex-col justify-center bg-[var(--panel)] border-l-0 lg:border-l-[3px] border-t-[3px] lg:border-t-0 border-[var(--steel)]">
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden hidden md:block">
          <div
            className="absolute -right-16 w-[420px] lg:w-[500px] xl:w-[580px] opacity-[0.13] mix-blend-screen"
            style={{ top: "50%", transform: "translateY(-50%) rotate(15deg)" }}
          >
            <FinlandMap className="h-auto w-full" />
          </div>
        </div>

        <div className="relative z-10 max-w-[560px]">
          <div className={`${barlow.className} text-[0.65rem] font-semibold tracking-[3px] uppercase text-[var(--yellow)] mb-4 flex items-center gap-3`}>
            <span className="text-[var(--concrete-gray)]">{"//"}</span>
            Yritys
          </div>

          <h2 data-motion="heading" className={`${barlowCondensed.className} font-black text-[clamp(2.5rem,5vw,4.5rem)] uppercase tracking-[2px] leading-[0.95] text-[var(--off-white)]`}>
            {headline || "Ammattitaitoa joka kestää."}
          </h2>

          <div data-motion="detail" className={`${barlow.className} text-[1.05rem] leading-[1.8] text-[var(--light)] mt-8 max-w-[480px]`}>
            <strong className="text-[var(--off-white)] font-semibold">{lead}</strong>
            {" "}
            {body}
          </div>

          <div className="mt-8 flex flex-col gap-2.5">
            {listItems.map((item, i) => (
              <div
                key={i}
                data-motion="detail"
                className={`
                  ${barlow.className}
                  flex items-center gap-3
                  text-[0.8rem] font-medium text-[var(--light)]
                  transition-colors duration-200 hover:text-[var(--off-white)]
                  group/item
                `}
              >
                <span className="w-[10px] h-[3px] bg-[var(--yellow)] shrink-0 transition-all duration-300 group-hover/item:w-[18px]" />
                {item}
              </div>
            ))}
          </div>
          {ctaLabel && ctaHref && (
            <Link href={ctaHref} className={`${barlowCondensed.className} button-cta button-cta-fill-yellow inline-flex mt-8 px-8 py-4 font-extrabold uppercase tracking-[2px] bg-[var(--yellow)] text-[var(--black)]`}>
              <span className="button-cta-label">{ctaLabel}</span>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
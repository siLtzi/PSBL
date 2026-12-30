"use client";

import { useEffect, useRef, useState, FormEvent, FormEventHandler } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { barlowCondensed, barlow } from "@/app/fonts";
import { MapPin, CheckCircle2 } from "lucide-react";
import { trackEvent } from "@/lib/analytics"; // 👈 NEW
import {
  ATTACHMENT_ACCEPT,
  validateAttachments,
} from "@/lib/contact-attachments";

type ContactFormProps = {
  heading: string;
  intro: string;
};

export type LatLng = { lat: number; lng: number };

// Client-only map modal
const LocationMapModal = dynamic(() => import("./LocationMapModal"), {
  ssr: false,
});

export default function ContactForm({ heading, intro }: ContactFormProps) {
  const [siteLocation, setSiteLocation] = useState("");
  const [coords, setCoords] = useState<LatLng | null>(null);
  const [isMapOpen, setIsMapOpen] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);

  const statusRef = useRef<HTMLDivElement | null>(null);
  const attachmentInputRef = useRef<HTMLInputElement | null>(null);

  // When a server/network error appears, scroll the status message into view
  // so users at the bottom of the page on mobile actually see it.
  useEffect(() => {
    if (submitError && statusRef.current) {
      statusRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [submitError]);

  const handleOpenMap = () => {
    setIsMapOpen(true);
  };

  // Scrolls the first invalid field into view + focuses it, so users on
  // mobile (who may be at the bottom of the page when tapping submit) can
  // see the browser's native validation message.
  const handleInvalid: FormEventHandler<HTMLFormElement> = (e) => {
    const target = e.target as HTMLElement | null;
    if (!target || typeof target.scrollIntoView !== "function") return;

    // Only act on the first invalid field per submit attempt.
    const form = e.currentTarget;
    if (form.dataset.scrolledInvalid === "1") return;
    form.dataset.scrolledInvalid = "1";
    // Reset the flag on the next tick so subsequent submits work too.
    setTimeout(() => {
      delete form.dataset.scrolledInvalid;
    }, 0);

    target.scrollIntoView({ behavior: "smooth", block: "center" });
    if (typeof (target as HTMLInputElement).focus === "function") {
      (target as HTMLInputElement).focus({ preventScroll: true });
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const form = e.currentTarget;
    const formData = new FormData(form);
    const fileError = validateAttachments(attachments);
    if (fileError || attachmentError) {
      setSubmitError(fileError ?? attachmentError);
      return;
    }

    const payload = {
      name: formData.get("name") as string | null,
      email: formData.get("email") as string | null,
      phone: formData.get("phone") as string | null,
      company: formData.get("company") as string | null,
      siteLocationText: formData.get("siteLocationText") as string | null,
      squareMeters: formData.get("squareMeters") as string | null,
      message: formData.get("message") as string | null,
      coords,
    };
    formData.set("coords", JSON.stringify(coords));
    formData.delete("attachments");
    for (const file of attachments) {
      formData.append("attachments", file);
    }

    setIsSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(false);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        let extra = "";
        let errorMessage = "Viestin lähetys epäonnistui. Yritä hetken päästä uudelleen.";
        try {
          const data = await res.json();
          if (data?.error) {
            if (res.status === 400 || res.status === 413 || res.status === 415) {
              if (typeof data.error === "string") errorMessage = data.error;
            }
            extra = ` (${
              typeof data.error === "string"
                ? data.error
                : data.error.message ?? ""
            })`;
          }
        } catch {
          // ignore
        }

        console.error("Contact API failed:", res.status, extra);
        setSubmitError(errorMessage);

        // 🔴 Track failed submit
        trackEvent("contact_form_error", {
          status: res.status,
        });

        return;
      }

      // 🟢 Track successful submit
      trackEvent("contact_form_submitted", {
        has_company: Boolean(payload.company),
        has_coords: Boolean(coords),
        has_square_meters: Boolean(payload.squareMeters),
      });

      // Scroll to top so the success banner is visible after navigation
      // (some mobile browsers preserve scroll on same-URL navigations).
      try {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch {
        window.scrollTo(0, 0);
      }

      // Redirect to success URL
      window.location.href = "/yhteystiedot?lahetetty=true";
    } catch (err) {
      console.error("Contact submit error", err);
      setSubmitError("Viestin lähetys epäonnistui. Tarkista verkkoyhteys.");

      // 🔴 Track network/error case
      trackEvent("contact_form_error", {
        type: "network_or_client_error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="lg:pl-6">
      <h2
        data-motion="heading"
        className={`
          ${barlowCondensed.className}
          text-2xl sm:text-3xl font-black tracking-[2px] uppercase
        `}
      >
        {heading}
      </h2>

      <p
        data-motion="detail"
        className={`
          ${barlow.className}
          mt-2 text-sm sm:text-base text-[var(--light)]
        `}
      >
        {intro}
      </p>

      <form
        className={`
          ${barlow.className}
          mt-6 space-y-4 text-left
        `}
        onSubmit={handleSubmit}
        onInvalid={handleInvalid}
        aria-describedby="contact-privacy-notice"
      >
        {/* FIRST ROW: Name + Email */}
        <div className="grid gap-4 sm:grid-cols-2">
          {/* NIMI */}
          <div>
            <label htmlFor="contact-name" className="block text-xs font-semibold uppercase tracking-[0.15em] text-[var(--mid)] mb-1">
              Nimi*
            </label>
            <input
              type="text"
              id="contact-name"
              name="name"
              required
              className="w-full border border-[var(--steel)] bg-[var(--panel)] px-3 py-2 text-sm text-[var(--off-white)] focus:outline-none focus:ring-2 focus:ring-[var(--yellow)] focus:border-[var(--yellow)]"
            />
          </div>

          {/* SÄHKÖPOSTI */}
          <div>
            <label htmlFor="contact-email" className="block text-xs font-semibold uppercase tracking-[0.15em] text-[var(--mid)] mb-1">
              Sähköpostiosoite*
            </label>
            <input
              type="email"
              id="contact-email"
              name="email"
              required
              className="w-full border border-[var(--steel)] bg-[var(--panel)] px-3 py-2 text-sm text-[var(--off-white)] focus:outline-none focus:ring-2 focus:ring-[var(--yellow)] focus:border-[var(--yellow)]"
            />
          </div>
        </div>

        {/* SECOND ROW: Company + Phone */}
        <div className="grid gap-4 sm:grid-cols-2">
          {/* YRITYS */}
          <div>
            <label htmlFor="contact-company" className="block text-xs font-semibold uppercase tracking-[0.15em] text-[var(--mid)] mb-1">
              Yritys
            </label>
            <input
              type="text"
              id="contact-company"
              name="company"
              className="w-full border border-[var(--steel)] bg-[var(--panel)] px-3 py-2 text-sm text-[var(--off-white)] focus:outline-none focus:ring-2 focus:ring-[var(--yellow)] focus:border-[var(--yellow)]"
            />
          </div>

          {/* PUHELIN */}
          <div>
            <label htmlFor="contact-phone" className="block text-xs font-semibold uppercase tracking-[0.15em] text-[var(--mid)] mb-1">
              Puhelin*
            </label>
            <input
              type="tel"
              id="contact-phone"
              name="phone"
              required
              className="w-full border border-[var(--steel)] bg-[var(--panel)] px-3 py-2 text-sm text-[var(--off-white)] focus:outline-none focus:ring-2 focus:ring-[var(--yellow)] focus:border-[var(--yellow)]"
            />
          </div>
        </div>

        {/* THIRD ROW: Area (m²) */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-square-meters" className="block text-xs font-semibold uppercase tracking-[0.15em] text-[var(--mid)] mb-1">
              Neliömäärä (m²)
            </label>
            <input
              type="number"
              id="contact-square-meters"
              name="squareMeters"
              min={0}
              step="1"
              placeholder="Esim. 120"
              className="w-full border border-[var(--steel)] bg-[var(--panel)] px-3 py-2 text-sm text-[var(--off-white)] placeholder:text-[var(--concrete-gray)] focus:outline-none focus:ring-2 focus:ring-[var(--yellow)] focus:border-[var(--yellow)]"
            />
            <p className="mt-1 text-[11px] text-[var(--mid)]">
              Arvioitu pinta-ala.
            </p>
          </div>
        </div>

        {/* WORKSITE LOCATION + MAP PICKER */}
        <div>
          <label htmlFor="contact-location" className="block text-xs font-semibold uppercase tracking-[0.15em] text-[var(--mid)] mb-1">
            Työmaan osoite tai sijainti*
          </label>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              id="contact-location"
              name="siteLocationText"
              required
              value={siteLocation}
              onChange={(e) => setSiteLocation(e.target.value)}
              placeholder="Esim. katuosoite ja paikkakunta"
              className="w-full sm:flex-1 border border-[var(--steel)] bg-[var(--panel)] px-3 py-2 text-sm text-[var(--off-white)] placeholder:text-[var(--concrete-gray)] focus:outline-none focus:ring-2 focus:ring-[var(--yellow)] focus:border-[var(--yellow)]"
            />

            <button
              type="button"
              onClick={handleOpenMap}
              className="
                button-snappy
                w-full sm:w-auto
                inline-flex items-center justify-center sm:justify-start gap-1
                border border-[var(--steel)] bg-[var(--panel)] px-3 py-2 text-[11px] sm:text-xs
                font-semibold uppercase tracking-[0.12em]
                text-[var(--light)] hover:border-[var(--yellow)] hover:text-[var(--yellow)]
                hover:bg-[rgba(240,192,0,0.06)]
              "
            >
              <MapPin className="w-4 h-4" />
              Valitse kartalta
            </button>
          </div>

          <p className="mt-1 text-[11px] text-[var(--mid)]">
            Uusille työmaille voit valita sijainnin suoraan kartalta
          </p>

          {coords && (
            <p className="mt-1 text-[11px] text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              Sijainti tallennettu ({coords.lat.toFixed(5)},{" "}
              {coords.lng.toFixed(5)}).
            </p>
          )}
        </div>

        {/* MESSAGE FIELD */}
        <div>
          <label htmlFor="contact-message" className="block text-xs font-semibold uppercase tracking-[0.15em] text-[var(--mid)] mb-1">
            Viestisi*
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={6}
            required
            placeholder="Esim. betonimäärä, aikataulu, työmaan kuvaus…"
            className="w-full border border-[var(--steel)] bg-[var(--panel)] px-3 py-2 text-sm text-[var(--off-white)] placeholder:text-[var(--concrete-gray)] focus:outline-none focus:ring-2 focus:ring-[var(--yellow)] focus:border-[var(--yellow)] resize-vertical"
          />
        </div>

        <div>
          <label
            htmlFor="contact-attachments"
            className="block text-xs font-semibold uppercase tracking-[0.15em] text-[var(--mid)] mb-1"
          >
            Liitteet
          </label>
          <input
            id="contact-attachments"
            ref={attachmentInputRef}
            type="file"
            accept={ATTACHMENT_ACCEPT}
            multiple
            disabled={isSubmitting}
            aria-describedby="contact-attachments-help contact-attachments-error"
            aria-invalid={Boolean(attachmentError)}
            onChange={(event) => {
              const files = Array.from(event.target.files ?? []);
              const error = validateAttachments(files);
              setAttachmentError(error);
              setSubmitError(null);
              setAttachments(files);
            }}
            className="w-full border border-[var(--steel)] bg-[var(--panel)] px-3 py-2 text-sm text-[var(--off-white)] file:mr-3 file:cursor-pointer file:border-0 file:bg-[var(--yellow)] file:px-3 file:py-2 file:text-[var(--black)] focus:outline-none focus:ring-2 focus:ring-[var(--yellow)]"
          />
          <p id="contact-attachments-help" className="mt-2 text-xs text-[var(--light)]">
            PDF, JPG tai PNG. Enintään 5 tiedostoa, yhteensä enintään 4 Mt.
            Liitteet toimitetaan sähköpostitse yhteydenoton mukana.
          </p>
          <p id="contact-attachments-error" role="alert" className="mt-1 text-xs text-red-400">
            {attachmentError}
          </p>
          {attachments.length > 0 && (
            <ul className="mt-2 space-y-1 text-sm text-[var(--light)]">
              {attachments.map((file, index) => (
                <li key={`${file.name}-${index}`} className="flex items-center justify-between gap-3">
                  <span className="min-w-0 break-all">
                    {file.name} ({(file.size / 1_000_000).toFixed(2)} Mt)
                  </span>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => {
                      const remaining = attachments.filter((_, position) => position !== index);
                      setAttachments(remaining);
                      setAttachmentError(validateAttachments(remaining));
                      setSubmitError(null);
                      if (attachmentInputRef.current) attachmentInputRef.current.value = "";
                    }}
                    className="shrink-0 text-[var(--yellow)] underline underline-offset-2"
                    aria-label={`Poista liite ${file.name}`}
                  >
                    Poista
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* STATUS MESSAGES */}
        <div
          ref={statusRef}
          className="text-center lg:text-left min-h-[1.25rem]"
          aria-live="polite"
          role="status"
        >
          {submitError && (
            <p className="text-xs text-red-400">{submitError}</p>
          )}
          {submitSuccess && !submitError && (
            <p className="text-xs text-emerald-400">
              Kiitos viestistä! Otamme sinuun yhteyttä mahdollisimman pian.
            </p>
          )}
        </div>

        {/* FOOTER SECTION */}
        <div className="pt-2 flex flex-col gap-3 items-center lg:items-start">
          <p
            id="contact-privacy-notice"
            className="text-sm text-[var(--light)] leading-relaxed"
          >
            Tietoa henkilötietojen käsittelystä:{" "}
            <Link
              href="/tietosuojaseloste"
              className="text-[var(--yellow)] underline underline-offset-2"
            >
              tietosuojaseloste
            </Link>
            .
          </p>
          <button
            type="submit"
            disabled={isSubmitting}
            className={`
              ${barlowCondensed.className}
              button-cta button-cta-arrow button-cta-fill-yellow group
              inline-flex items-center px-8 py-4 font-extrabold text-[0.85rem]
              tracking-[2.5px] uppercase cursor-pointer
              bg-[var(--yellow)] text-[var(--black)]
              w-full sm:w-auto
              ${isSubmitting ? "opacity-70 cursor-wait" : ""}
            `}
          >
            <span className="button-cta-label">{isSubmitting ? "Lähetetään…" : "Lähetä"}</span>
            <span aria-hidden="true" className="button-cta-icon-out">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="h-4 w-4">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </span>
            <span aria-hidden="true" className="button-cta-icon-in">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="h-4 w-4">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </span>
          </button>
        </div>
      </form>

      {/* MAP MODAL (client-only) */}
      {isMapOpen && (
        <LocationMapModal
          initialCoords={coords}
          onCancel={() => setIsMapOpen(false)}
          onConfirm={(c) => {
            setCoords(c);
            setIsMapOpen(false);
          }}
        />
      )}
    </div>
  );
}

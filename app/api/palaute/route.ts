import { readFeedback } from '@/lib/feedback';
import { NextResponse } from "next/server";
import { createClient } from "@sanity/client";

const writeClient = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: "2025-01-01",
  useCdn: false,
  token: process.env.SANITY_API_WRITE_TOKEN,
});

export async function POST(req: Request) {
  try {
    if (!process.env.SANITY_API_WRITE_TOKEN) {
      console.error("SANITY_API_WRITE_TOKEN is missing");
      return NextResponse.json(
        { ok: false, error: "Server configuration error" },
        { status: 500 }
      );
    }

    let fields;
    try { fields = await readFeedback(req); }
    catch (error) {
      return NextResponse.json({ ok: false, error: error instanceof Error ? error.message : 'Virheellinen palaute.' }, { status: error instanceof RangeError ? 413 : 400 });
    }
    const doc = {
      ...fields,
      _type: "testimonial" as const,
      approved: false,
      date: new Date().toISOString().split("T")[0],
    };

    await writeClient.create(doc);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Feedback submission error:", err);
    return NextResponse.json(
      { ok: false, error: "Palautteen tallennus epäonnistui." },
      { status: 500 }
    );
  }
}

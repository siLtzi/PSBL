import { defineEnableDraftMode } from 'next-sanity/draft-mode';
import { client } from '@/sanity/lib/client';
import type { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  const token = process.env.SANITY_API_READ_TOKEN;
  if (!token) {
    console.error('Draft preview is missing SANITY_API_READ_TOKEN');
    return new Response('Esikatselu ei ole käytettävissä. Ota yhteyttä ylläpitäjään.', { status: 503 });
  }
  // The library validates the preview secret and handles Next.js redirects.
  const { GET } = defineEnableDraftMode({ client: client.withConfig({ token, useCdn: false }) });
  return GET(request);
}

export const MAX_FEEDBACK_BYTES = 16_384;

export function validateFeedback(input: unknown) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Palautteen tiedot ovat virheelliset.');
  const fields = input as Record<string, unknown>;
  const text = (key: string, limit: number, required = false) => {
    const value = fields[key];
    if (value != null && typeof value !== 'string') throw new Error('Palautteen tekstikentät ovat virheelliset.');
    const trimmed = typeof value === 'string' ? value.trim() : '';
    if (trimmed.length > limit) throw new Error(`Kenttä ${key} on liian pitkä (enintään ${limit} merkkiä).`);
    if (required && !trimmed) throw new Error('Nimi ja arvostelu ovat pakollisia.');
    return trimmed || undefined;
  };
  const name = text('name', 200, true);
  const quote = text('quote', 5000, true);
  const rating = fields.rating;
  if (rating != null && (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5)) throw new Error('Arvosanan tulee olla 1–5.');
  return { name, quote, location: text('location', 200), company: text('company', 200), projectType: text('projectType', 200), rating: typeof rating === 'number' ? rating : undefined };
}

export async function readFeedback(req: Request) {
  const reader = req.body?.getReader();
  if (!reader) throw new Error('Palautteen tiedot puuttuvat.');
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_FEEDBACK_BYTES) {
      await reader.cancel();
      throw new RangeError('Palaute on liian pitkä.');
    }
    chunks.push(value);
  }
  let input: unknown;
  try { input = JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw new Error('Palautteen tiedot ovat virheelliset.'); }
  return validateFeedback(input);
}

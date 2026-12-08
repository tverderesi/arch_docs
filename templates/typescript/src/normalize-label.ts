export function normalizeLabel(raw: string): string | null {
  const trimmed = raw.trim();
  return trimmed || null;
}

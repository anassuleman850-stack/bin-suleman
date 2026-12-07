const STORAGE_KEY = 'ashraf_jewellers_recently_viewed_v1';
const MAX_ENTRIES = 8;

function read(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((value): value is string => typeof value === 'string').slice(0, MAX_ENTRIES);
  } catch {
    return [];
  }
}

/**
 * Records a product view and returns the *other* recently viewed ids, most
 * recent first. Storage failures (private mode, disabled storage) are ignored —
 * this is a convenience rail, never a source of truth.
 */
export function recordProductView(productId: string): string[] {
  try {
    const existing = read().filter((id) => id !== productId);
    const next = [productId, ...existing].slice(0, MAX_ENTRIES);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return next.filter((id) => id !== productId).slice(0, 4);
  } catch {
    return [];
  }
}

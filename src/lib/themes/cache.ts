import { normalizeTheme, type ThemeState } from "./state";

const freshMs = 30_000;
const firstReadTimeoutMs = 800;

type Cache = {
  value: ThemeState | null;
  readAt: number;
  generation: number;
  pending: Promise<ThemeState> | null;
};

const holder = globalThis as typeof globalThis & { siteThemeCache?: Cache };

function cache(): Cache {
  holder.siteThemeCache ??= { value: null, readAt: 0, generation: 0, pending: null };
  return holder.siteThemeCache;
}

export function rememberTheme(value: ThemeState): void {
  const current = cache();
  holder.siteThemeCache = {
    value,
    readAt: Date.now(),
    generation: current.generation + 1,
    pending: null,
  };
}

export function forgetTheme(): void {
  holder.siteThemeCache = undefined;
}

function refresh(read: () => Promise<ThemeState>, onError: (error: unknown) => void) {
  const current = cache();
  if (current.pending) return current.pending;
  const { generation } = current;
  const pending = read()
    .catch((error: unknown) => {
      onError(error);
      return current.value ?? normalizeTheme(null);
    })
    .then((value) => {
      if (cache().generation === generation) rememberTheme(value);
      return cache().value ?? value;
    });
  current.pending = pending;
  return pending;
}

export async function loadTheme(
  read: () => Promise<ThemeState>,
  onError: (error: unknown) => void,
): Promise<ThemeState> {
  const { value, readAt } = cache();
  if (value && Date.now() - readAt < freshMs) return value;
  const pending = refresh(read, onError);
  if (value) return value;
  let timer: NodeJS.Timeout | undefined;
  const fallback = new Promise<ThemeState>((resolve) => {
    timer = setTimeout(() => resolve(normalizeTheme(null)), firstReadTimeoutMs);
  });
  return Promise.race([pending, fallback]).finally(() => clearTimeout(timer));
}

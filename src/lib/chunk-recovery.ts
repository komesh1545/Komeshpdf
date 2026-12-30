/* Recovery for stale app-shell caches after a deploy.
 *
 * A cached page from a previous deploy can point at hashed JS chunks that
 * no longer exist on the server (404), which surfaces as "Failed to fetch
 * dynamically imported module". When that happens we drop every Cache
 * Storage entry, ask the service worker to update, and reload once so the
 * fresh HTML (with the new chunk names) is fetched from the network.
 * A timestamp guard prevents reload loops if the error persists. */

const GUARD_KEY = "43pdf-chunk-recovery-at";
const GUARD_WINDOW_MS = 30_000;

const CHUNK_ERROR_PATTERNS = [
  /failed to fetch dynamically imported module/i,
  /error loading dynamically imported module/i,
  /importing a module script failed/i,
  /chunkloaderror/i,
  /loading chunk [\w-]+ failed/i,
];

export function isChunkLoadError(error: unknown): boolean {
  const message =
    error instanceof Error ? `${error.name} ${error.message}` : String(error ?? "");
  return CHUNK_ERROR_PATTERNS.some((pattern) => pattern.test(message));
}

async function clearCachesAndUpdateWorker(): Promise<void> {
  try {
    if ("caches" in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
    }
  } catch {
    // Cache cleanup is best-effort; the reload below still helps.
  }
  try {
    const registration = await navigator.serviceWorker?.getRegistration();
    await registration?.update();
  } catch {
    // No worker or update failed; reload anyway.
  }
}

/** Reload once to pick up the new deploy. Returns false if the guard
 *  blocked the reload (a recovery was already attempted very recently),
 *  so the caller can show a manual reload button instead. */
export async function recoverFromStaleChunk(): Promise<boolean> {
  try {
    const last = Number(sessionStorage.getItem(GUARD_KEY) ?? 0);
    if (Date.now() - last < GUARD_WINDOW_MS) return false;
    sessionStorage.setItem(GUARD_KEY, String(Date.now()));
  } catch {
    // sessionStorage unavailable; still attempt one reload.
  }
  await clearCachesAndUpdateWorker();
  window.location.reload();
  return true;
}

/** Manual reload from the error screen: always clears caches first. */
export async function forceFreshReload(): Promise<void> {
  try {
    sessionStorage.removeItem(GUARD_KEY);
  } catch {
    // Ignore; reload is the important part.
  }
  await clearCachesAndUpdateWorker();
  window.location.reload();
}

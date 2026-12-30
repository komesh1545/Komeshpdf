import { useEffect, useState } from "react";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { TriangleAlert } from "lucide-react";
import { forceFreshReload, isChunkLoadError, recoverFromStaleChunk } from "@/lib/chunk-recovery";

const FALLBACK_MESSAGE = "An unexpected error occurred. Try reloading the page.";

function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error) return error;
  return FALLBACK_MESSAGE;
}

export function AppErrorComponent({ error }: ErrorComponentProps) {
  const staleChunk = isChunkLoadError(error);
  const [updating, setUpdating] = useState(staleChunk);

  useEffect(() => {
    if (!staleChunk) return;
    // Cached page from a previous deploy pointing at a deleted chunk:
    // clear caches and reload once to fetch the fresh version.
    let cancelled = false;
    recoverFromStaleChunk().then((reloading) => {
      if (!cancelled && !reloading) setUpdating(false);
    });
    return () => {
      cancelled = true;
    };
  }, [staleChunk]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-bg px-6 text-center text-ink">
      <span className="text-danger" aria-hidden="true">
        <TriangleAlert className="size-10" strokeWidth={2} />
      </span>
      <h1 className="font-display text-xl font-semibold">
        {updating ? "Updating 43pdf…" : "Something went wrong"}
      </h1>
      <p className="max-w-md text-sm break-words text-muted">
        {updating
          ? "A new version is available. Loading it now."
          : staleChunk
            ? "The app was updated. Reload to get the latest version."
            : errorMessage(error)}
      </p>
      {!updating && (
        <button
          type="button"
          onClick={() => void forceFreshReload()}
          className="mt-2 rounded-full bg-danger px-5 py-2 text-sm font-semibold text-white"
        >
          Reload
        </button>
      )}
    </main>
  );
}

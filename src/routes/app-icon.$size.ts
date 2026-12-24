import { createFileRoute } from "@tanstack/react-router";

/**
 * Serves the 43pdf app icon as a real PNG (/app-icon/192, /app-icon/512,
 * /app-icon/maskable). The image lives in git as base64 text
 * (src/lib/app-icon-data.ts) because the repo push path is text-only.
 */
export const Route = createFileRoute("/app-icon/$size")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const icons = await import("@/lib/app-icon-data");
        const base64 =
          params.size === "512"
            ? icons.ICON_512
            : params.size === "maskable"
              ? icons.ICON_MASKABLE_512
              : params.size === "192"
                ? icons.ICON_192
                : null;
        if (!base64) return new Response("Not found", { status: 404 });

        const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
        return new Response(bytes, {
          headers: {
            "Content-Type": "image/png",
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      },
    },
  },
});

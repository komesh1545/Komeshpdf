import { useEffect } from "react";
import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { recoverFromStaleChunk } from "@/lib/chunk-recovery";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import "@fontsource/outfit/400.css";
import "@fontsource/outfit/500.css";
import "@fontsource/outfit/600.css";
import "@fontsource/fraunces/600.css";
import "@fontsource/fraunces/700.css";
import appCss from "../styles.css?url";

const APP_NAME = "43pdf";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: APP_NAME },
      {
        name: "description",
        content:
          "Resize Indian document photos and edit, compress, and convert PDFs in your browser. Files stay on your device.",
      },
      { name: "theme-color", content: "#d62027" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-title", content: APP_NAME },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      {
        name: "google-site-verification",
        content: "69BcYKGpT8Oz7plGkumH2fG0NV3PSJPseLcx8bbyuZ4",
      },
    ],
    links: [
      { rel: "icon", type: "image/png", href: "/app-icon/192?v=2" },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/app-icon/192?v=2" },
    ],
  }),
  component: RootComponent,
});

function RootComponent() {
  useEffect(() => {
    // A lazy chunk from a previous deploy 404s after an update:
    // clear caches and reload once onto the fresh version.
    const onPreloadError = (event: Event) => {
      event.preventDefault();
      void recoverFromStaleChunk();
    };
    window.addEventListener("vite:preloadError", onPreloadError);

    if ("serviceWorker" in navigator) {
      const hadController = Boolean(navigator.serviceWorker.controller);
      let reloading = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        // New worker took over after a deploy: reload once so the page
        // and its chunks come from the same version. Skip on first
        // install (no previous controller) to avoid a pointless reload.
        if (!hadController || reloading) return;
        reloading = true;
        window.location.reload();
      });
      navigator.serviceWorker
        .register("/sw.js", { updateViaCache: "none" })
        .then((registration) => registration.update())
        .catch(() => {
          // The site works without the worker; it only adds offline support.
        });
    }

    return () => window.removeEventListener("vite:preloadError", onPreloadError);
  }, []);

  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <PreviewHostBridge />
        <AuthProvider>
          <Outlet />
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  );
}

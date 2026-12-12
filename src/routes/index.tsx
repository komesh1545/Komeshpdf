import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { ToolBrowser } from "@/components/tool-browser";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Komeshpdf — Indian document photos and PDF tools" },
      {
        name: "description",
        content:
          "Resize PAN, driving licence, passport and exam photos, and compress, edit or convert PDFs and Word files in your browser.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <SiteFrame>
      <ToolBrowser />
    </SiteFrame>
  );
}

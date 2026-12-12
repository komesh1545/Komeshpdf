import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { GUIDES } from "@/lib/guides";

export const Route = createFileRoute("/guides/")({
  head: () => ({
    meta: [
      { title: "Guides · Komeshpdf" },
      {
        name: "description",
        content:
          "Step-by-step guides for PAN, TNPSC, passport and exam photos, PDF compression, merging and conversion — free and private in your browser.",
      },
    ],
  }),
  component: GuidesIndex,
});

function GuidesIndex() {
  return (
    <SiteFrame>
      <article className="pt-10">
        <h1 className="font-display text-4xl font-semibold">Guides</h1>
        <p className="mt-3 max-w-2xl">
          Simple step-by-step help for the uploads that usually get rejected: photo sizes, signature scans and PDF
          file limits. Every guide uses a free Komeshpdf tool, and your files stay on your device.
        </p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {GUIDES.map((guide) => (
            <Link
              key={guide.slug}
              to="/guides/$guideId"
              params={{ guideId: guide.slug }}
              className="rounded-xl border border-line bg-surface p-4 hover:border-primary"
            >
              <span className="block font-semibold">{guide.title}</span>
              <span className="mt-1 block text-sm text-muted">{guide.description}</span>
            </Link>
          ))}
        </div>
      </article>
    </SiteFrame>
  );
}

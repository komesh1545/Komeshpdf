import { createFileRoute, Link } from "@tanstack/react-router";
import { AdSlot } from "@/components/ad-slot";
import { buttonClass } from "@/components/button";
import { SiteFrame } from "@/components/site-frame";
import { getGuide, GUIDES } from "@/lib/guides";

export const Route = createFileRoute("/guides/$guideId")({
  head: ({ params }) => {
    const guide = getGuide(params.guideId);
    return {
      meta: [
        { title: guide ? `${guide.title} · Komeshpdf` : "Guides · Komeshpdf" },
        { name: "description", content: guide?.description ?? "Komeshpdf guides." },
      ],
    };
  },
  component: GuidePage,
});

function GuidePage() {
  const { guideId } = Route.useParams();
  const guide = getGuide(guideId);
  if (!guide) {
    return (
      <SiteFrame>
        <div className="pt-16">
          <h1 className="font-display text-3xl font-semibold">That guide is not on Komeshpdf.</h1>
          <Link to="/guides" className="mt-4 inline-flex h-11 items-center font-semibold text-primary">
            Back to all guides
          </Link>
        </div>
      </SiteFrame>
    );
  }
  const more = GUIDES.filter((item) => item.slug !== guide.slug).slice(0, 3);
  return (
    <SiteFrame>
      <article className="max-w-2xl pt-10">
        <p className="text-sm font-medium text-primary">Guide</p>
        <h1 className="mt-1 font-display text-3xl font-semibold sm:text-4xl">{guide.title}</h1>
        <div className="mt-6 space-y-4">
          {guide.intro.map((paragraph) => (
            <p key={paragraph.slice(0, 40)}>{paragraph}</p>
          ))}
        </div>

        <h2 className="mt-10 font-display text-2xl font-semibold">Step by step</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-6">
          {guide.steps.map((step) => (
            <li key={step.slice(0, 40)}>{step}</li>
          ))}
        </ol>
        <p className="mt-6">
          <Link to="/tools/$toolId" params={{ toolId: guide.toolId }} className={buttonClass()}>
            {guide.toolLabel}
          </Link>
        </p>

        <AdSlot placement="article" />

        <h2 className="mt-10 font-display text-2xl font-semibold">Tips</h2>
        <ul className="mt-4 list-disc space-y-3 pl-6">
          {guide.tips.map((tip) => (
            <li key={tip.slice(0, 40)}>{tip}</li>
          ))}
        </ul>

        <h2 className="mt-10 font-display text-2xl font-semibold">Common questions</h2>
        <div className="mt-4 grid gap-3">
          {guide.faqs.map((faq) => (
            <details key={faq.q} className="rounded-xl border border-line bg-surface px-4 py-3">
              <summary className="cursor-pointer font-semibold">{faq.q}</summary>
              <p className="mt-2 text-sm text-muted">{faq.a}</p>
            </details>
          ))}
        </div>

        <h2 className="mt-12 font-display text-xl font-semibold">More guides</h2>
        <div className="mt-3 grid gap-3">
          {more.map((item) => (
            <Link
              key={item.slug}
              to="/guides/$guideId"
              params={{ guideId: item.slug }}
              className="rounded-xl border border-line bg-surface p-4 font-semibold hover:border-primary"
            >
              {item.title}
            </Link>
          ))}
        </div>
      </article>
    </SiteFrame>
  );
}

import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { AdSlot } from "@/components/ad-slot";
import { ImageWorkspace } from "@/components/image-workspace";
import { OfficeWorkspace } from "@/components/office-workspace";
import { PdfEditor } from "@/components/pdf-editor";
import { PdfQuick } from "@/components/pdf-quick";
import { DocumentReader } from "@/components/document-reader";
import { SiteFrame } from "@/components/site-frame";
import { ToolIcon } from "@/components/tool-icon";
import { ToolInfo } from "@/components/tool-info";
import { getTool, relatedTools } from "@/lib/catalog";

export const Route = createFileRoute("/tools/$toolId")({
  beforeLoad: ({ params }) => {
    if (!getTool(params.toolId)) throw notFound();
  },
  head: ({ params }) => {
    const tool = getTool(params.toolId);
    return {
      meta: [
        { title: tool ? `${tool.name} · 43pdf` : "43pdf" },
        { name: "description", content: tool?.blurb ?? "43pdf document and PDF tools." },
      ],
    };
  },
  component: ToolPage,
  notFoundComponent: ToolNotFound,
});

function ToolNotFound() {
  return (
    <SiteFrame>
      <div className="pt-16">
        <h1 className="font-display text-3xl font-semibold">That tool is not on 43pdf.</h1>
        <Link to="/" className="mt-4 inline-flex h-11 items-center font-semibold text-primary">
          Back to all tools
        </Link>
      </div>
    </SiteFrame>
  );
}

function ToolPage() {
  const { toolId } = Route.useParams();
  const tool = getTool(toolId);
  if (!tool) return <ToolNotFound />;
  const related = relatedTools(tool);
  return (
    <SiteFrame>
      <article className="pt-8">
        <p className="text-sm font-medium text-primary">{tool.category}</p>
        <h1 className="mt-1 font-display text-3xl font-semibold sm:text-4xl">{tool.name}</h1>
        <p className="mt-3 max-w-2xl">{tool.blurb}</p>
        {tool.note ? <p className="mt-2 max-w-2xl text-sm text-muted">{tool.note}</p> : null}
        <div className="mt-6">
          {tool.kind === "image-preset" || tool.kind === "image-custom" ? <ImageWorkspace tool={tool} /> : null}
          {tool.kind === "pdf" ? <PdfQuick tool={tool} /> : null}
          {tool.kind === "editor" ? <PdfEditor /> : null}
          {tool.kind === "office" ? <OfficeWorkspace tool={tool} /> : null}
          {tool.kind === "reader" ? <DocumentReader /> : null}
        </div>
        <ToolInfo tool={tool} />
        <AdSlot placement="tool" />
        <div className="mt-12">
          <h2 className="font-display text-xl font-semibold">More {tool.category.toLowerCase()} tools</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.id}
                to="/tools/$toolId"
                params={{ toolId: item.id }}
                className="rounded-xl border border-line bg-surface p-4 hover:border-primary"
              >
                <ToolIcon name={item.icon} className="size-5 text-primary" />
                <span className="mt-2 block font-semibold">{item.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </article>
    </SiteFrame>
  );
}

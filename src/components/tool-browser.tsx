import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Search, ShieldCheck } from "lucide-react";
import { AdSlot } from "@/components/ad-slot";
import { ToolIcon } from "@/components/tool-icon";
import { getTool, matchTools, TOOLS, type Tool } from "@/lib/catalog";

/** The tools most people come for — big and first, everything else below. */
const IMPORTANT = [
  { id: "document-studio", label: "Photo Size", sub: "PAN · passport · exam" },
  { id: "compress-pdf", label: "Compress PDF", sub: "Make PDF smaller" },
  { id: "merge-pdf", label: "Merge PDF", sub: "Join PDFs together" },
  { id: "pdf-editor", label: "Edit PDF", sub: "Arrange pages" },
  { id: "jpg-to-pdf", label: "Image to PDF", sub: "Photo → PDF" },
  { id: "pdf-to-word", label: "PDF to Word", sub: "Convert to DOCX" },
  { id: "pdf-reader", label: "Read PDF & Docs", sub: "PDF · Word · text" },
] as const;

const CHIPS = ["All", "Documents", "PDF", "Images"] as const;
type Chip = (typeof CHIPS)[number];

export function ToolBrowser() {
  const [query, setQuery] = useState("");
  const [chip, setChip] = useState<Chip>("All");
  const searching = query.trim().length > 0;

  const pool = chip === "All" ? TOOLS : TOOLS.filter((tool) => tool.category === chip);
  const results = useMemo(() => matchTools(pool, query), [pool, query]);
  const photos = results.filter((tool) => tool.spec?.role === "photo");
  const signs = results.filter((tool) => tool.spec?.role === "signature");
  const pdfs = results.filter((tool) => tool.category === "PDF");
  const images = results.filter((tool) => tool.category === "Images");
  const documents = results.filter((tool) => tool.category === "Documents" && !tool.spec);

  return (
    <div>
      {/* Simple hero */}
      <section className="pt-8 text-center sm:pt-12">
        <img src="/app-icon/192?v=2" alt="43pdf logo" className="mx-auto size-20 rounded-[20px] shadow-sm" />
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
          43 tools. <span className="text-primary">One simple app.</span>
        </h1>
        <p className="mx-auto mt-3 max-w-md text-base text-muted">
          Photo size, signature and PDF tools for Indian forms. Free, no sign-up.
        </p>
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-sm font-semibold text-primary">
          <ShieldCheck className="size-4" aria-hidden="true" />
          Files stay on your device
        </p>
      </section>

      {/* Search */}
      <div className="mx-auto mt-8 max-w-xl">
        <label className="block">
          <span className="sr-only">Search {TOOLS.length} tools</span>
          <span className="relative block">
            <Search className="pointer-events-none absolute top-3.5 left-4 size-5 text-muted" aria-hidden="true" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              type="search"
              placeholder="Search: PAN, passport, compress, Word…"
              className="h-13 w-full rounded-full border border-line bg-surface pr-4 pl-12 text-base shadow-sm outline-none focus:border-primary"
            />
          </span>
        </label>
      </div>

      {!searching && chip === "All" ? (
        <>
          {/* Important tools first */}
          <section className="mt-10" aria-label="Important tools">
            <h2 className="text-xl font-extrabold tracking-tight">⭐ Important tools</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-3">
              {IMPORTANT.map(({ id, label, sub }, index) => {
                const tool = getTool(id);
                if (!tool) return null;
                const main = index === 0;
                return (
                  <Link
                    key={id}
                    to="/tools/$toolId"
                    params={{ toolId: id }}
                    className={
                      main
                        ? "col-span-2 flex items-center gap-4 rounded-3xl bg-primary p-5 text-primary-ink shadow-sm lg:col-span-1"
                        : "flex flex-col gap-3 rounded-3xl border border-line bg-surface p-5 shadow-sm hover:border-primary"
                    }
                  >
                    <span
                      className={
                        main
                          ? "grid size-12 shrink-0 place-items-center rounded-2xl bg-white/20"
                          : "grid size-12 place-items-center rounded-2xl bg-accent-soft text-primary"
                      }
                    >
                      <ToolIcon name={tool.icon} className="size-6" />
                    </span>
                    <span>
                      <span className="block text-lg leading-tight font-extrabold">{label}</span>
                      <span className={main ? "mt-1 block text-sm text-white/85" : "mt-1 block text-sm text-muted"}>
                        {sub}
                      </span>
                    </span>
                    {main ? <ArrowRight className="ml-auto size-6 shrink-0" aria-hidden="true" /> : null}
                  </Link>
                );
              })}
            </div>
          </section>

          <AdSlot placement="home" />
        </>
      ) : null}

      {/* All tools, simple rows */}
      <section className="mt-12" aria-label="All tools">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold tracking-tight">
            {searching ? `${results.length} matching` : `All ${TOOLS.length} tools`}
          </h2>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter tools">
            {CHIPS.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={chip === item}
                onClick={() => setChip(item)}
                className={
                  chip === item
                    ? "h-10 rounded-full bg-primary px-4 text-sm font-bold text-primary-ink"
                    : "h-10 rounded-full border border-line bg-surface px-4 text-sm font-semibold hover:border-primary"
                }
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {searching ? (
          <ToolRows tools={results} />
        ) : (
          <>
            {(chip === "All" || chip === "Documents") && (
              <>
                <GroupTitle id="documents" title="📷 Photo & signature" />
                <ToolRows tools={[...documents, ...photos, ...signs]} />
              </>
            )}
            {(chip === "All" || chip === "PDF") && (
              <>
                <GroupTitle id="pdf" title="📄 PDF tools" />
                <ToolRows tools={pdfs} />
              </>
            )}
            {(chip === "All" || chip === "Images") && (
              <>
                <GroupTitle id="images" title="🖼️ Image tools" />
                <ToolRows tools={images} />
              </>
            )}
          </>
        )}
        {!results.length ? (
          <p className="mt-8 text-muted">No tool matches. Try “PAN”, “signature” or “Word”.</p>
        ) : null}
      </section>

      {/* Short FAQ */}
      <section className="mt-14">
        <h2 className="text-xl font-extrabold tracking-tight">Good to know</h2>
        <div className="mt-4 grid gap-3">
          <Faq q="Do you upload my PAN or passport photo?">
            No. Every tool runs on your device. Your file is not sent to a server.
          </Faq>
          <Faq q="Are these photo sizes official?">
            They follow sizes often printed on Indian form notices. Sizes change, so always check the notice for
            your form. 43pdf is not a government website.
          </Faq>
          <Faq q="Is it really free?">
            Yes. All tools are free, with no sign-up and no watermark.
          </Faq>
        </div>
      </section>
    </div>
  );
}

function GroupTitle({ id, title }: { id: string; title: string }) {
  return (
    <h3 id={id} className="mt-8 scroll-mt-28 text-base font-extrabold tracking-tight">
      {title}
    </h3>
  );
}

function ToolRows({ tools }: { tools: Tool[] }) {
  if (!tools.length) return null;
  return (
    <ul className="mt-3 divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface shadow-sm">
      {tools.map((tool) => (
        <li key={tool.id}>
          <Link
            to="/tools/$toolId"
            params={{ toolId: tool.id }}
            className="flex min-h-16 items-center gap-3 px-4 py-3 hover:bg-bg"
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent-soft text-primary">
              <ToolIcon name={tool.icon} className="size-5" />
            </span>
            <span className="min-w-0">
              <span className="block truncate font-bold">{tool.name}</span>
              <span className="block truncate text-sm text-muted">
                {tool.spec
                  ? `${tool.spec.width} × ${tool.spec.height} · ${tool.spec.minKb ? `${tool.spec.minKb}–${tool.spec.maxKb}` : `under ${tool.spec.maxKb}`} KB`
                  : tool.blurb}
              </span>
            </span>
            <ArrowRight className="ml-auto size-5 shrink-0 text-muted" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Faq({ q, children }: { q: string; children: string }) {
  return (
    <details className="rounded-2xl border border-line bg-surface px-4 py-3">
      <summary className="cursor-pointer font-bold">{q}</summary>
      <p className="mt-2 text-sm text-muted">{children}</p>
    </details>
  );
}

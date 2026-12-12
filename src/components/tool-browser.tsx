import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Search, ShieldCheck } from "lucide-react";
import { AdSlot } from "@/components/ad-slot";
import { buttonClass } from "@/components/button";
import { ToolIcon } from "@/components/tool-icon";
import { getTool, matchTools, TOOLS, type Tool } from "@/lib/catalog";

const HERO = ["passport-photo", "pan-photo", "driving-licence-photo"] as const;

export function ToolBrowser() {
  const [query, setQuery] = useState("");
  const [chip, setChip] = useState<"All" | "Documents" | "PDF" | "Images">("All");
  const pool = chip === "All" ? TOOLS : TOOLS.filter((tool) => tool.category === chip);
  const results = useMemo(() => matchTools(pool, query), [pool, query]);
  const searching = query.trim().length > 0;
  const studio = getTool("document-studio");
  const photos = results.filter((tool) => tool.spec?.role === "photo");
  const signs = results.filter((tool) => tool.spec?.role === "signature");
  const pdfs = results.filter((tool) => tool.category === "PDF");
  const images = results.filter((tool) => tool.category === "Images");
  const showStudio = !searching && studio && (chip === "All" || chip === "Documents") && results.some((tool) => tool.id === studio.id);

  return (
    <div>
      <section className="grid items-end gap-8 pt-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)]">
        <div className="border-l-4 border-accent pl-4">
          <p className="text-sm font-semibold text-primary">Private tools for Indian forms</p>
          <h1 className="mt-2 font-display text-4xl font-semibold leading-tight sm:text-5xl">
            Fix the photo and the PDF before the form closes.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-ink">
            Komeshpdf resizes PAN, driving licence, passport and exam photos to the pixel size and file limit,
            then edits, compresses and converts the PDF — including Word. Files never leave this device.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/tools/$toolId" params={{ toolId: "document-studio" }} className={buttonClass()}>
              Document photo studio
            </Link>
            <Link to="/tools/$toolId" params={{ toolId: "pdf-editor" }} className={buttonClass({ variant: "ghost" })}>
              Open PDF editor
            </Link>
          </div>
        </div>
        <div className="grid gap-2 rounded-xl border border-line bg-surface p-3">
          {HERO.map((id) => {
            const tool = getTool(id);
            if (!tool?.spec) return null;
            return (
              <Link
                key={id}
                to="/tools/$toolId"
                params={{ toolId: id }}
                className="flex items-center justify-between gap-3 rounded-lg px-3 py-3 hover:bg-bg"
              >
                <span>
                  <span className="block font-semibold">{tool.name}</span>
                  <span className="text-sm text-muted">
                    {tool.spec.width} × {tool.spec.height} · under {tool.spec.maxKb} KB
                  </span>
                </span>
                <ArrowRight className="size-4 text-primary" aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      </section>

      <ul className="mt-8 grid gap-3 sm:grid-cols-3">
        <li className="rounded-xl border border-line bg-surface p-4">
          <ShieldCheck className="size-5 text-primary" aria-hidden="true" />
          <p className="mt-2 font-semibold">Stays on this device</p>
          <p className="mt-1 text-sm text-muted">Photos and PDFs are processed here. They are not uploaded.</p>
        </li>
        <li className="rounded-xl border border-line bg-surface p-4">
          <ToolIcon name="id" className="size-5 text-primary" />
          <p className="mt-2 font-semibold">Sizes from common notices</p>
          <p className="mt-1 text-sm text-muted">PAN, Sarathi, SSC, UPSC and the rest. Always match today’s form.</p>
        </li>
        <li className="rounded-xl border border-line bg-surface p-4">
          <ToolIcon name="edit" className="size-5 text-primary" />
          <p className="mt-2 font-semibold">PDF editor and Word</p>
          <p className="mt-1 text-sm text-muted">Reorder pages, compress, or move between PDF and Word.</p>
        </li>
      </ul>

      <AdSlot placement="home" />

      <div className="mt-10">
        <label className="block text-sm font-medium">
          Search {TOOLS.length} tools
          <span className="relative mt-1 block">
            <Search className="pointer-events-none absolute top-3 left-3 size-5 text-muted" aria-hidden="true" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              type="search"
              placeholder="PAN, passport, compress, Word"
              className="h-11 w-full rounded-lg border border-line bg-surface pr-3 pl-10"
            />
          </span>
        </label>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter tools">
          {(["All", "Documents", "PDF", "Images"] as const).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={chip === item}
              onClick={() => setChip(item)}
              className={buttonClass({ variant: chip === item ? "primary" : "ghost" })}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {searching ? (
        <Section id="results" title={`${results.length} matching`} tools={results} />
      ) : (
        <>
          {showStudio && studio ? (
            <section id="documents" className="mt-10">
              <h2 className="font-display text-2xl font-semibold">Indian documents</h2>
              <Link
                to="/tools/$toolId"
                params={{ toolId: studio.id }}
                className="mt-4 flex flex-col gap-2 rounded-xl border border-line bg-surface p-4 hover:border-primary sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="flex items-start gap-3">
                  <ToolIcon name={studio.icon} className="mt-1 size-5 text-primary" />
                  <span>
                    <span className="block font-semibold">{studio.name}</span>
                    <span className="mt-1 block text-sm text-muted">{studio.blurb}</span>
                  </span>
                </span>
                <span className="text-sm font-semibold text-primary">Open studio</span>
              </Link>
            </section>
          ) : null}
          {(chip === "All" || chip === "Documents") && <Section title="Photographs" tools={photos} />}
          {(chip === "All" || chip === "Documents") && <Section title="Signatures" tools={signs} />}
          {(chip === "All" || chip === "PDF") && <Section id="pdf" title="PDF tools" tools={pdfs} />}
          {(chip === "All" || chip === "Images") && <Section id="images" title="Image tools" tools={images} />}
        </>
      )}
      {!results.length ? <p className="mt-8 text-muted">No tool matches. Try “PAN”, “signature” or “Word”.</p> : null}

      <section className="mt-14">
        <h2 className="font-display text-2xl font-semibold">Before you upload</h2>
        <div className="mt-4 grid gap-3">
          <Faq q="Do you upload my PAN or passport photo?">
            No. The tools run in your browser. The file is not sent to a server.
          </Faq>
          <Faq q="Will this whiten the background?">
            No. It only crops, fits and compresses. Photograph yourself against a plain wall.
          </Faq>
          <Faq q="Are these pixel sizes official?">
            They follow sizes often printed on Indian form notices. Portals change them. Read the notice you are
            applying under. Komeshpdf is not a government website.
          </Faq>
          <Faq q="Why can’t I select text after compressing a PDF?">
            Compression redraws each page as a picture so the file can get smaller.
          </Faq>
          <Faq q="Can PDF to Word read a scan?">
            Pages with a text layer become paragraphs. Pages with almost no text are inserted as pictures.
          </Faq>
        </div>
      </section>
    </div>
  );
}

function Section({ id, title, tools }: { id?: string; title: string; tools: Tool[] }) {
  if (!tools.length) return null;
  return (
    <section id={id} className="mt-10">
      <h2 className="font-display text-2xl font-semibold">{title}</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <ToolCard key={tool.id} tool={tool} />
        ))}
      </div>
    </section>
  );
}

function ToolCard({ tool }: { tool: Tool }) {
  return (
    <Link
      to="/tools/$toolId"
      params={{ toolId: tool.id }}
      className="flex h-full flex-col rounded-xl border border-line bg-surface p-4 hover:border-primary"
    >
      <ToolIcon name={tool.icon} className="size-5 text-primary" />
      <span className="mt-3 font-semibold">{tool.name}</span>
      <span className="mt-1 text-sm text-muted">{tool.blurb}</span>
      {tool.spec ? (
        <span className="mt-3 text-sm font-medium">
          {tool.spec.width} × {tool.spec.height} · {tool.spec.minKb ? `${tool.spec.minKb}–${tool.spec.maxKb}` : `≤ ${tool.spec.maxKb}`} KB
        </span>
      ) : null}
    </Link>
  );
}

function Faq({ q, children }: { q: string; children: string }) {
  return (
    <details className="rounded-xl border border-line bg-surface px-4 py-3">
      <summary className="cursor-pointer font-semibold">{q}</summary>
      <p className="mt-2 text-sm text-muted">{children}</p>
    </details>
  );
}

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Copy, FileText, Minus, Plus, RotateCcw, X } from "lucide-react";
import { Dropzone } from "@/components/dropzone";
import { openPdf, renderPageBlob, type PdfProxy } from "@/lib/pdf-process";
import { isPdf, readDocument, READER_ACCEPT, type ReaderBlock } from "@/lib/reader-process";

type Loaded =
  | { kind: "pdf"; name: string; pdf: PdfProxy }
  | { kind: "doc"; name: string; blocks: ReaderBlock[] };

export function DocumentReader() {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pageInput, setPageInput] = useState("1");
  const [zoom, setZoom] = useState(1);
  const [fontSize, setFontSize] = useState(17);
  const [pageUrl, setPageUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const loadedRef = useRef<Loaded | null>(null);
  loadedRef.current = loaded;

  const close = useCallback(() => {
    const current = loadedRef.current;
    if (current?.kind === "pdf") void current.pdf.destroy();
    if (current?.kind === "doc") {
      for (const block of current.blocks) if (block.type === "image") URL.revokeObjectURL(block.url);
    }
    setLoaded(null);
    setPageUrl("");
    setError("");
  }, []);

  useEffect(() => close, [close]);

  async function open(files: File[]) {
    const file = files[0];
    if (!file) return;
    close();
    setBusy(`Opening ${file.name}…`);
    setError("");
    try {
      if (isPdf(file)) {
        const pdf = await openPdf(await file.arrayBuffer());
        setLoaded({ kind: "pdf", name: file.name, pdf });
        setPage(1);
        setPageInput("1");
        setZoom(1);
      } else {
        const blocks = await readDocument(file);
        setLoaded({ kind: "doc", name: file.name, blocks });
        setFontSize(17);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not open that file.");
    } finally {
      setBusy("");
    }
  }

  // Render the current PDF page whenever page or zoom changes.
  useEffect(() => {
    if (loaded?.kind !== "pdf") return;
    let cancelled = false;
    let url = "";
    setBusy(`Page ${page} of ${loaded.pdf.numPages}…`);
    renderPageBlob(loaded.pdf, page - 1, 0, Math.round(1000 * zoom), 0.9)
      .then((blob) => {
        if (cancelled) return;
        url = URL.createObjectURL(blob);
        setPageUrl((old) => {
          if (old) URL.revokeObjectURL(old);
          return url;
        });
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not draw that page.");
      })
      .finally(() => {
        if (!cancelled) setBusy("");
      });
    return () => {
      cancelled = true;
    };
  }, [loaded, page, zoom]);

  function goToPage(next: number) {
    if (loaded?.kind !== "pdf") return;
    const clamped = Math.min(Math.max(1, next), loaded.pdf.numPages);
    setPage(clamped);
    setPageInput(String(clamped));
  }

  async function copyText() {
    if (loaded?.kind !== "doc") return;
    const text = loaded.blocks
      .filter((block) => block.type === "text")
      .map((block) => (block.type === "text" ? block.text : ""))
      .join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Copy was blocked by the browser. Select the text and copy it manually.");
    }
  }

  if (!loaded) {
    return (
      <div>
        <Dropzone
          accept={READER_ACCEPT}
          label="Open a PDF or document to read"
          hint="PDF, Word .docx, .odt, PowerPoint .pptx, .txt, .md, .csv, .rtf — read on this device, nothing is uploaded."
          onFiles={open}
        />
        {busy ? <p className="mt-3 text-sm font-semibold text-primary">{busy}</p> : null}
        {error ? (
          <p role="alert" className="mt-3 rounded-xl border border-line bg-surface px-4 py-3 text-sm font-semibold">
            {error}
          </p>
        ) : null}
      </div>
    );
  }

  const btn =
    "inline-flex h-11 min-w-11 items-center justify-center gap-1 rounded-full border border-line bg-surface px-3 font-bold hover:border-primary disabled:opacity-40";

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-surface p-3 shadow-sm">
        <FileText className="size-5 shrink-0 text-primary" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate font-bold" title={loaded.name}>
          {loaded.name}
        </span>
        {loaded.kind === "doc" ? (
          <button type="button" className={btn} onClick={copyText}>
            <Copy className="size-4" aria-hidden="true" /> {copied ? "Copied" : "Copy text"}
          </button>
        ) : null}
        <button type="button" className={btn} onClick={close}>
          <X className="size-4" aria-hidden="true" /> Close
        </button>
      </div>

      {loaded.kind === "pdf" ? (
        <>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <button type="button" className={btn} onClick={() => goToPage(page - 1)} disabled={page <= 1} aria-label="Previous page">
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <label className="flex items-center gap-1 font-semibold">
              Page
              <input
                value={pageInput}
                onChange={(event) => setPageInput(event.target.value.replace(/[^0-9]/g, ""))}
                onKeyDown={(event) => {
                  if (event.key === "Enter") goToPage(Number(pageInput) || 1);
                }}
                onBlur={() => goToPage(Number(pageInput) || page)}
                inputMode="numeric"
                aria-label="Page number"
                className="h-11 w-16 rounded-full border border-line bg-surface text-center font-bold outline-none focus:border-primary"
              />
              of {loaded.pdf.numPages}
            </label>
            <button
              type="button"
              className={btn}
              onClick={() => goToPage(page + 1)}
              disabled={page >= loaded.pdf.numPages}
              aria-label="Next page"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
            <span className="mx-1 hidden h-6 w-px bg-line sm:block" aria-hidden="true" />
            <button type="button" className={btn} onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)))} disabled={zoom <= 0.5} aria-label="Zoom out">
              <Minus className="size-5" aria-hidden="true" />
            </button>
            <span className="min-w-14 text-center font-bold">{Math.round(zoom * 100)}%</span>
            <button type="button" className={btn} onClick={() => setZoom((z) => Math.min(3, +(z + 0.25).toFixed(2)))} disabled={zoom >= 3} aria-label="Zoom in">
              <Plus className="size-5" aria-hidden="true" />
            </button>
            <button type="button" className={btn} onClick={() => setZoom(1)}>
              <RotateCcw className="size-4" aria-hidden="true" /> Fit
            </button>
          </div>
          <div className="mt-3 overflow-auto rounded-2xl border border-line bg-surface p-2 shadow-sm sm:p-4">
            {pageUrl ? (
              <img
                src={pageUrl}
                alt={`Page ${page} of ${loaded.name}`}
                className="mx-auto block h-auto max-w-none"
                style={{ width: `${Math.round(zoom * 100)}%`, minWidth: zoom > 1 ? `${Math.round(zoom * 100)}%` : undefined }}
              />
            ) : (
              <p className="py-16 text-center font-semibold text-muted">{busy || "Loading page…"}</p>
            )}
          </div>
          {busy && pageUrl ? <p className="mt-2 text-center text-sm font-semibold text-primary">{busy}</p> : null}
        </>
      ) : (
        <>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <button type="button" className={btn} onClick={() => setFontSize((s) => Math.max(13, s - 1))} disabled={fontSize <= 13} aria-label="Smaller text">
              A−
            </button>
            <span className="min-w-14 text-center font-bold">{fontSize}px</span>
            <button type="button" className={btn} onClick={() => setFontSize((s) => Math.min(26, s + 1))} disabled={fontSize >= 26} aria-label="Bigger text">
              A+
            </button>
          </div>
          <article className="mx-auto mt-3 max-w-3xl rounded-2xl border border-line bg-surface px-5 py-6 shadow-sm sm:px-8">
            {loaded.blocks.map((block, index) =>
              block.type === "image" ? (
                <img key={index} src={block.url} alt="" className="my-4 block h-auto max-w-full rounded-lg" />
              ) : block.heading ? (
                <h2 key={index} className="mt-6 font-extrabold first:mt-0" style={{ fontSize: fontSize + 5 }}>
                  {block.text}
                </h2>
              ) : (
                <p key={index} className="mt-3 whitespace-pre-wrap" style={{ fontSize, lineHeight: 1.7 }}>
                  {block.text}
                </p>
              ),
            )}
          </article>
        </>
      )}

      {error ? (
        <p role="alert" className="mt-3 rounded-xl border border-line bg-surface px-4 py-3 text-sm font-semibold">
          {error}
        </p>
      ) : null}
      <div className="mt-4">
        <Dropzone accept={READER_ACCEPT} label="Open another file" hint="PDF or document" onFiles={open} />
      </div>
    </div>
  );
}

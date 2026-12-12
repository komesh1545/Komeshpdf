import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Copy, GripVertical, Plus, RotateCw, Trash2 } from "lucide-react";
import { Button } from "@/components/button";
import { Dropzone } from "@/components/dropzone";
import { assertSize, bytesToBlob, downloadBlob, formatBytes } from "@/lib/files";
import { exportEditedPdf, openPdf, pageCount, renderPageBlob } from "@/lib/pdf-process";

const fieldClass = "h-11 w-full rounded-lg border border-line bg-surface px-3 text-ink";

type Source = { id: string; name: string; data: ArrayBuffer };
type Page =
  | { id: string; kind: "pdf"; sourceId: string; pageIndex: number; rotation: number }
  | { id: string; kind: "blank" };

type Opened = Awaited<ReturnType<typeof openPdf>>;

function blankThumb() {
  const canvas = document.createElement("canvas");
  canvas.width = 140;
  canvas.height = 180;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const styles = getComputedStyle(document.documentElement);
  const surface = styles.getPropertyValue("--color-surface").trim() || "#fffcf6";
  const line = styles.getPropertyValue("--color-line").trim() || "#e4d9c8";
  const muted = styles.getPropertyValue("--color-muted").trim() || "#4e5864";
  ctx.fillStyle = surface;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = line;
  ctx.strokeRect(10, 10, 120, 160);
  ctx.fillStyle = muted;
  ctx.font = "16px Outfit, sans-serif";
  ctx.fillText("Blank", 42, 96);
  return canvas.toDataURL("image/jpeg", 0.8);
}

export function PdfEditor() {
  const [sources, setSources] = useState<Source[]>([]);
  const [pages, setPages] = useState<Page[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const [preview, setPreview] = useState<string | null>(null);
  const [watermark, setWatermark] = useState("");
  const [header, setHeader] = useState("");
  const [pageNumbers, setPageNumbers] = useState(false);
  const [clearMeta, setClearMeta] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; filename: string } | null>(null);
  const docs = useRef(new Map<string, Promise<Opened>>());
  const thumbCache = useRef<Record<string, string>>({});
  const dragId = useRef<string | null>(null);

  useEffect(() => {
    const cache = docs.current;
    const images = thumbCache.current;
    return () => {
      cache.forEach((pending) => {
        pending.then((doc) => doc.destroy()).catch(() => undefined);
      });
      Object.values(images).forEach((url) => {
        if (url.startsWith("blob:")) URL.revokeObjectURL(url);
      });
    };
  }, []);

  const selectedPage = pages.find((page) => page.id === selected) ?? pages[0] ?? null;

  useEffect(() => {
    if (!selected && pages[0]) setSelected(pages[0].id);
    if (selected && !pages.some((page) => page.id === selected)) setSelected(pages[0]?.id ?? null);
  }, [pages, selected]);

  useEffect(() => {
    let cancel = false;
    (async () => {
      for (const page of pages) {
        if (cancel) return;
        const key = page.kind === "blank" ? `b:${page.id}` : `${page.sourceId}:${page.pageIndex}:${page.rotation}`;
        if (thumbCache.current[key]) continue;
        if (page.kind === "blank") {
          thumbCache.current[key] = blankThumb();
          setThumbs({ ...thumbCache.current });
          continue;
        }
        const source = sources.find((item) => item.id === page.sourceId);
        if (!source) continue;
        let pending = docs.current.get(source.id);
        if (!pending) {
          pending = openPdf(source.data).catch((err) => {
            docs.current.delete(source.id);
            throw err;
          });
          docs.current.set(source.id, pending);
        }
        const pdf = await pending;
        if (cancel) return;
        const blob = await renderPageBlob(pdf, page.pageIndex, page.rotation, 180, 0.72);
        if (cancel) return;
        thumbCache.current[key] = URL.createObjectURL(blob);
        setThumbs({ ...thumbCache.current });
      }
    })().catch((err: unknown) => {
      if (!cancel) setError(err instanceof Error ? err.message : "Could not draw the pages.");
    });
    return () => {
      cancel = true;
    };
  }, [pages, sources]);

  useEffect(() => {
    let cancel = false;
    (async () => {
      if (!selectedPage || selectedPage.kind === "blank") {
        setPreview(null);
        return;
      }
      const source = sources.find((item) => item.id === selectedPage.sourceId);
      if (!source) return;
      let pending = docs.current.get(source.id);
      if (!pending) {
        pending = openPdf(source.data);
        docs.current.set(source.id, pending);
      }
      const pdf = await pending;
      const blob = await renderPageBlob(pdf, selectedPage.pageIndex, selectedPage.rotation, 1000, 0.86);
      if (cancel) return;
      const url = URL.createObjectURL(blob);
      setPreview((current) => {
        if (current) URL.revokeObjectURL(current);
        return url;
      });
    })().catch((err: unknown) => {
      if (!cancel) setError(err instanceof Error ? err.message : "Could not preview that page.");
    });
    return () => {
      cancel = true;
    };
  }, [selectedPage, sources]);

  const addFiles = async (list: File[]) => {
    setError(null);
    const nextSources: Source[] = [];
    const nextPages: Page[] = [];
    for (const file of list) {
      try {
        assertSize(file);
        const data = await file.arrayBuffer();
        const count = await pageCount(data);
        if (!count) throw new Error(`${file.name} has no pages.`);
        const id = crypto.randomUUID();
        nextSources.push({ id, name: file.name, data });
        for (let index = 0; index < count; index += 1) {
          nextPages.push({ id: crypto.randomUUID(), kind: "pdf", sourceId: id, pageIndex: index, rotation: 0 });
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : `Could not add ${file.name}.`);
      }
    }
    if (!nextSources.length) return;
    setSources((current) => [...current, ...nextSources]);
    setPages((current) => [...current, ...nextPages]);
    setSelected((current) => current ?? nextPages[0]?.id ?? null);
  };

  const updateSelected = (recipe: (page: Page) => Page | null) => {
    if (!selectedPage) return;
    setPages((current) => {
      const index = current.findIndex((page) => page.id === selectedPage.id);
      if (index < 0) return current;
      const next = current.slice();
      const updated = recipe(current[index]!);
      if (!updated) next.splice(index, 1);
      else next[index] = updated;
      return next;
    });
  };

  const move = (id: string, dir: -1 | 1) => {
    setPages((current) => {
      const index = current.findIndex((page) => page.id === id);
      const target = index + dir;
      if (index < 0 || target < 0 || target >= current.length) return current;
      const next = current.slice();
      const [item] = next.splice(index, 1);
      if (!item) return current;
      next.splice(target, 0, item);
      return next;
    });
  };

  const exportPdf = async () => {
    setBusy(true);
    setError(null);
    setMessage("Building the PDF…");
    try {
      const indexOf = new Map(sources.map((source, index) => [source.id, index]));
      const bytes = await exportEditedPdf({
        sources: sources.map((source) => source.data),
        pages: pages.map((page) =>
          page.kind === "blank"
            ? { kind: "blank" as const }
            : {
                kind: "pdf" as const,
                sourceIndex: indexOf.get(page.sourceId) ?? -1,
                pageIndex: page.pageIndex,
                rotation: page.rotation,
              },
        ),
        watermark,
        header,
        pageNumbers,
        clearMeta,
      });
      const blob = bytesToBlob(bytes, "application/pdf");
      const filename = "komeshpdf-edited.pdf";
      setOutput({ blob, filename });
      setMessage(`Downloaded ${pages.length} pages, ${formatBytes(blob.size)}.`);
      downloadBlob(blob, filename);
    } catch (err) {
      setMessage(null);
      setError(err instanceof Error ? err.message : "Could not build that PDF.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-4">
      <Dropzone
        accept="application/pdf,.pdf"
        multiple
        label={pages.length ? "Add another PDF" : "Drop a PDF to edit"}
        hint="Pages stay in this browser. Add more files to merge them in."
        onFiles={(list) => void addFiles(list)}
      />
      {pages.length ? (
        <div className="grid items-start gap-4 lg:grid-cols-[16rem_minmax(0,1fr)]">
          <div className="flex gap-2 overflow-x-auto pb-1 lg:grid lg:max-h-[36rem] lg:overflow-y-auto lg:overflow-x-hidden">
            {pages.map((page, index) => {
              const key = page.kind === "blank" ? `b:${page.id}` : `${page.sourceId}:${page.pageIndex}:${page.rotation}`;
              const active = page.id === selectedPage?.id;
              return (
                <div
                  key={page.id}
                  className={`w-24 shrink-0 rounded-lg border bg-surface p-1 ${active ? "border-primary" : "border-line"}`}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={() => {
                    const from = dragId.current;
                    if (!from || from === page.id) return;
                    setPages((current) => {
                      const next = current.slice();
                      const fromIndex = next.findIndex((item) => item.id === from);
                      const toIndex = next.findIndex((item) => item.id === page.id);
                      if (fromIndex < 0 || toIndex < 0) return current;
                      const [item] = next.splice(fromIndex, 1);
                      if (!item) return current;
                      next.splice(toIndex, 0, item);
                      return next;
                    });
                  }}
                >
                  <button type="button" className="block w-full" onClick={() => setSelected(page.id)}>
                    {thumbs[key] ? (
                      <img src={thumbs[key]} alt="" className="aspect-[3/4] w-full rounded-md object-contain" />
                    ) : (
                      <span className="grid aspect-[3/4] place-items-center text-xs text-muted">…</span>
                    )}
                    <span className="mt-1 block text-center text-xs text-muted">{index + 1}</span>
                  </button>
                  <button
                    type="button"
                    className="mx-auto mt-1 grid size-8 place-items-center text-muted"
                    draggable
                    aria-label={`Drag page ${index + 1}`}
                    onDragStart={() => {
                      dragId.current = page.id;
                    }}
                  >
                    <GripVertical className="size-4" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="space-y-4">
            <div className="overflow-hidden rounded-xl border border-line bg-surface">
              {selectedPage?.kind === "blank" ? (
                <div className="grid min-h-64 place-items-center text-muted">Blank A4 page</div>
              ) : preview ? (
                <img src={preview} alt="Selected page" className="mx-auto max-h-[32rem] w-full object-contain" />
              ) : (
                <div className="grid min-h-64 place-items-center text-sm text-muted">Preparing the page…</div>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="ghost"
                onClick={() =>
                  updateSelected((page) =>
                    page.kind === "pdf" ? { ...page, rotation: (page.rotation + 90) % 360 } : page,
                  )
                }
              >
                <RotateCw className="size-4" />
                Rotate
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  if (!selectedPage) return;
                  const copy: Page = { ...selectedPage, id: crypto.randomUUID() };
                  setPages((current) => {
                    const index = current.findIndex((page) => page.id === selectedPage.id);
                    const next = current.slice();
                    next.splice(index + 1, 0, copy);
                    return next;
                  });
                  setSelected(copy.id);
                }}
              >
                <Copy className="size-4" />
                Duplicate
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  const blank: Page = { id: crypto.randomUUID(), kind: "blank" };
                  setPages((current) => {
                    const index = selectedPage ? current.findIndex((page) => page.id === selectedPage.id) : current.length - 1;
                    const next = current.slice();
                    next.splice(index + 1, 0, blank);
                    return next;
                  });
                  setSelected(blank.id);
                }}
              >
                <Plus className="size-4" />
                Blank page
              </Button>
              <Button variant="ghost" onClick={() => selectedPage && move(selectedPage.id, -1)} aria-label="Move page up">
                <ChevronUp className="size-4" />
              </Button>
              <Button variant="ghost" onClick={() => selectedPage && move(selectedPage.id, 1)} aria-label="Move page down">
                <ChevronDown className="size-4" />
              </Button>
              <Button variant="danger" onClick={() => updateSelected(() => null)}>
                <Trash2 className="size-4" />
                Delete
              </Button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-medium">
                Header text
                <input className={fieldClass} value={header} maxLength={80} onChange={(event) => setHeader(event.target.value)} />
              </label>
              <label className="text-sm font-medium">
                Watermark
                <input
                  className={fieldClass}
                  value={watermark}
                  maxLength={60}
                  onChange={(event) => setWatermark(event.target.value)}
                />
              </label>
              <label className="flex min-h-11 items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={pageNumbers} onChange={(event) => setPageNumbers(event.target.checked)} />
                Page numbers
              </label>
              <label className="flex min-h-11 items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={clearMeta} onChange={(event) => setClearMeta(event.target.checked)} />
                Clear title and author
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => void exportPdf()} disabled={busy || !pages.length}>
                {busy ? "Building…" : `Download ${pages.length} page${pages.length === 1 ? "" : "s"}`}
              </Button>
              {output ? (
                <Button variant="ghost" onClick={() => downloadBlob(output.blob, output.filename)}>
                  Download again
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
      {error ? (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
      {message && !error ? (
        <p role="status" className="text-sm font-medium text-primary">
          {message}
        </p>
      ) : null}
    </div>
  );
}

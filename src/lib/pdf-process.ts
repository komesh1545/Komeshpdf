import { fileToJpegBytes } from "@/lib/image-process";

export type EditedPage =
  | { kind: "pdf"; sourceIndex: number; pageIndex: number; rotation: number }
  | { kind: "blank" };

export type PdfProxy = {
  numPages: number;
  getPage: (n: number) => Promise<PdfPage>;
  destroy: () => Promise<void>;
};

type PdfPage = {
  rotate: number;
  getViewport: (params: { scale: number; rotation?: number }) => { width: number; height: number };
  render: (params: {
    canvasContext: CanvasRenderingContext2D;
    viewport: { width: number; height: number };
  }) => { promise: Promise<void> };
  getTextContent: () => Promise<{ items: unknown[] }>;
  cleanup: () => void;
};

let pdfjsPromise: Promise<typeof import("pdfjs-dist")> | null = null;

function loadPdfjs() {
  if (!pdfjsPromise) {
    pdfjsPromise = (async () => {
      const pdfjs = await import("pdfjs-dist");
      const workerMod = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
      const workerSrc =
        typeof workerMod === "string" ? workerMod : (workerMod as { default: string }).default;
      pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;
      return pdfjs;
    })();
  }
  return pdfjsPromise;
}

export function friendlyPdfError(err: unknown): Error {
  const message = err instanceof Error ? err.message : "Could not read that PDF.";
  if (/password|encrypted/i.test(message)) {
    return new Error("This PDF is password-protected. Remove the password and try again.");
  }
  if (message.length > 180) return new Error("Could not read that PDF.");
  return new Error(message);
}

export async function openPdf(data: ArrayBuffer): Promise<PdfProxy> {
  try {
    const pdfjs = await loadPdfjs();
    const task = pdfjs.getDocument({ data: new Uint8Array(data.slice(0)) });
    return (await task.promise) as unknown as PdfProxy;
  } catch (err) {
    throw friendlyPdfError(err);
  }
}

async function loadDoc(data: ArrayBuffer) {
  const { PDFDocument } = await import("pdf-lib");
  try {
    const doc = await PDFDocument.load(data.slice(0));
    return { PDFDocument, doc };
  } catch (err) {
    throw friendlyPdfError(err);
  }
}

export async function pageCount(data: ArrayBuffer): Promise<number> {
  const { doc } = await loadDoc(data);
  return doc.getPageCount();
}

function canvasBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not encode that page."))),
      type,
      quality,
    );
  });
}

export async function renderPageBlob(
  pdf: PdfProxy,
  pageIndex: number,
  extraRotation: number,
  maxWidth: number,
  quality = 0.82,
): Promise<Blob> {
  const page = await pdf.getPage(pageIndex + 1);
  const extra = ((extraRotation % 360) + 360) % 360;
  const rotation = (page.rotate + extra) % 360;
  const base = page.getViewport({ scale: 1, rotation });
  const scale = Math.min(Math.max(maxWidth, 1) / base.width, 3);
  const viewport = page.getViewport({ scale, rotation });
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("Could not draw that page.");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport }).promise;
  page.cleanup();
  return canvasBlob(canvas, "image/jpeg", quality);
}

export async function mergePdfs(buffers: ArrayBuffer[]): Promise<Uint8Array> {
  if (buffers.length < 2) throw new Error("Choose at least two PDF files.");
  const { PDFDocument } = await import("pdf-lib");
  const out = await PDFDocument.create();
  for (const buf of buffers) {
    let src;
    try {
      src = await PDFDocument.load(buf.slice(0));
    } catch (err) {
      throw friendlyPdfError(err);
    }
    const pages = await out.copyPages(src, src.getPageIndices());
    pages.forEach((page) => out.addPage(page));
  }
  out.setCreator("Komeshpdf");
  return out.save();
}

export async function splitPdf(data: ArrayBuffer): Promise<Blob> {
  const { doc } = await loadDoc(data);
  const { PDFDocument } = await import("pdf-lib");
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  const indices = doc.getPageIndices();
  if (!indices.length) throw new Error("That PDF has no pages.");
  for (const index of indices) {
    const single = await PDFDocument.create();
    const [page] = await single.copyPages(doc, [index]);
    single.addPage(page);
    const bytes = await single.save();
    zip.file(`page-${index + 1}.pdf`, bytes);
  }
  return zip.generateAsync({ type: "blob" });
}

export async function pagesPdf(data: ArrayBuffer, indices: number[]): Promise<Uint8Array> {
  if (!indices.length) throw new Error("That leaves no pages.");
  const { doc } = await loadDoc(data);
  const { PDFDocument } = await import("pdf-lib");
  const out = await PDFDocument.create();
  const pages = await out.copyPages(doc, indices);
  pages.forEach((page) => out.addPage(page));
  out.setCreator("Komeshpdf");
  return out.save();
}

export async function rotatePdf(data: ArrayBuffer, delta: number): Promise<Uint8Array> {
  const { doc } = await loadDoc(data);
  const { degrees } = await import("pdf-lib");
  for (const page of doc.getPages()) {
    page.setRotation(degrees((page.getRotation().angle + delta) % 360));
  }
  doc.setCreator("Komeshpdf");
  return doc.save();
}

export function toWinAnsi(text: string): string {
  return text.replace(/[^\x20-\x7E]/g, " ").replace(/\s+/g, " ").trim();
}

export async function stampPdf(
  data: ArrayBuffer,
  opts: { watermark?: string; header?: string; numbers?: boolean },
): Promise<Uint8Array> {
  const { doc } = await loadDoc(data);
  const { StandardFonts, rgb, degrees } = await import("pdf-lib");
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const watermark = opts.watermark ? toWinAnsi(opts.watermark) : "";
  const header = opts.header ? toWinAnsi(opts.header) : "";
  if (opts.watermark && !watermark) {
    throw new Error("The watermark needs English letters. This stamp cannot draw other scripts.");
  }
  if (opts.header && !header) {
    throw new Error("The header needs English letters. This stamp cannot draw other scripts.");
  }
  const pages = doc.getPages();
  pages.forEach((page, index) => {
    const { width, height } = page.getSize();
    if (opts.numbers) {
      const label = `${index + 1} / ${pages.length}`;
      const labelWidth = font.widthOfTextAtSize(label, 11);
      page.drawText(label, {
        x: Math.max(24, (width - labelWidth) / 2),
        y: 28,
        size: 11,
        font,
        color: rgb(0.12, 0.16, 0.2),
      });
    }
    if (header) {
      page.drawText(header.slice(0, 80), {
        x: 36,
        y: Math.max(36, height - 36),
        size: 12,
        font,
        color: rgb(0.1, 0.16, 0.2),
      });
    }
    if (watermark) {
      page.drawText(watermark.slice(0, 60), {
        x: width * 0.12,
        y: height * 0.38,
        size: Math.max(28, Math.min(48, width / 12)),
        font,
        color: rgb(0.45, 0.5, 0.52),
        rotate: degrees(32),
        opacity: 0.28,
      });
    }
  });
  doc.setCreator("Komeshpdf");
  return doc.save();
}

export async function compressPdf(
  data: ArrayBuffer,
  quality: number,
  sharpness: number,
  onProgress?: (message: string) => void,
): Promise<Uint8Array> {
  const pdf = await openPdf(data);
  try {
    const { PDFDocument } = await import("pdf-lib");
    const out = await PDFDocument.create();
    for (let index = 0; index < pdf.numPages; index += 1) {
      onProgress?.(`Drawing page ${index + 1} of ${pdf.numPages}…`);
      const page = await pdf.getPage(index + 1);
      const base = page.getViewport({ scale: 1, rotation: page.rotate });
      const targetWidth = Math.min(base.width * sharpness, 1800);
      const blob = await renderPageBlob(pdf, index, 0, targetWidth, quality);
      const img = await out.embedJpg(new Uint8Array(await blob.arrayBuffer()));
      const dest = out.addPage([base.width, base.height]);
      dest.drawImage(img, { x: 0, y: 0, width: base.width, height: base.height });
    }
    out.setCreator("Komeshpdf");
    return out.save();
  } finally {
    await pdf.destroy();
  }
}

export async function pdfToImages(data: ArrayBuffer, onProgress?: (message: string) => void): Promise<Blob> {
  const pdf = await openPdf(data);
  try {
    if (!pdf.numPages) throw new Error("That PDF has no pages.");
    const blobs: Blob[] = [];
    for (let index = 0; index < pdf.numPages; index += 1) {
      onProgress?.(`Saving page ${index + 1} of ${pdf.numPages}…`);
      const page = await pdf.getPage(index + 1);
      const base = page.getViewport({ scale: 1, rotation: page.rotate });
      blobs.push(await renderPageBlob(pdf, index, 0, Math.min(base.width * 2, 1600), 0.9));
    }
    if (blobs.length === 1) return blobs[0]!;
    const { default: JSZip } = await import("jszip");
    const zip = new JSZip();
    for (let index = 0; index < blobs.length; index += 1) {
      zip.file(`page-${index + 1}.jpg`, await blobs[index]!.arrayBuffer());
    }
    return zip.generateAsync({ type: "blob" });
  } finally {
    await pdf.destroy();
  }
}

export async function imagesToPdf(files: File[], mode: "a4" | "original"): Promise<Uint8Array> {
  if (!files.length) throw new Error("Choose at least one image.");
  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.create();
  for (const file of files) {
    const jpeg = await fileToJpegBytes(file);
    const img = await doc.embedJpg(jpeg.bytes);
    if (mode === "original") {
      const page = doc.addPage([jpeg.width, jpeg.height]);
      page.drawImage(img, { x: 0, y: 0, width: jpeg.width, height: jpeg.height });
    } else {
      const pageW = 595.28;
      const pageH = 841.89;
      const margin = 28;
      const page = doc.addPage([pageW, pageH]);
      const maxW = pageW - margin * 2;
      const maxH = pageH - margin * 2;
      const scale = Math.min(maxW / img.width, maxH / img.height);
      const w = img.width * scale;
      const h = img.height * scale;
      page.drawImage(img, { x: (pageW - w) / 2, y: (pageH - h) / 2, width: w, height: h });
    }
  }
  doc.setCreator("Komeshpdf");
  return doc.save();
}

export async function exportEditedPdf(opts: {
  sources: ArrayBuffer[];
  pages: EditedPage[];
  watermark: string;
  header: string;
  pageNumbers: boolean;
  clearMeta: boolean;
}): Promise<Uint8Array> {
  if (!opts.pages.length) throw new Error("Add at least one page.");
  const { PDFDocument, degrees } = await import("pdf-lib");
  const loaded = [];
  for (const source of opts.sources) {
    try {
      loaded.push(await PDFDocument.load(source.slice(0)));
    } catch (err) {
      throw friendlyPdfError(err);
    }
  }
  const out = await PDFDocument.create();
  for (const item of opts.pages) {
    if (item.kind === "blank") {
      out.addPage([595.28, 841.89]);
      continue;
    }
    const src = loaded[item.sourceIndex];
    if (!src) throw new Error("A page is missing its file. Add the PDF again.");
    const [copied] = await out.copyPages(src, [item.pageIndex]);
    const angle = (copied.getRotation().angle + item.rotation) % 360;
    copied.setRotation(degrees(angle));
    out.addPage(copied);
  }
  if (opts.clearMeta) {
    out.setTitle("");
    out.setAuthor("");
    out.setSubject("");
    out.setKeywords([]);
    out.setCreator("");
    out.setProducer("");
  } else {
    out.setCreator("Komeshpdf");
  }
  const bytes = await out.save();
  if (!opts.pageNumbers && !opts.watermark.trim() && !opts.header.trim()) return bytes;
  const standalone = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(standalone).set(bytes);
  return stampPdf(standalone, {
    numbers: opts.pageNumbers,
    watermark: opts.watermark,
    header: opts.header,
  });
}

export type TextItem = { str: string; x: number; y: number };

export async function pageText(pdf: PdfProxy, pageIndex: number): Promise<string> {
  const page = await pdf.getPage(pageIndex + 1);
  const content = await page.getTextContent();
  const rows: TextItem[] = [];
  for (const item of content.items) {
    if (!item || typeof item !== "object" || !("str" in item)) continue;
    const record = item as { str?: string; transform?: number[] };
    if (!record.str || !record.transform) continue;
    rows.push({ str: record.str, x: record.transform[4] ?? 0, y: record.transform[5] ?? 0 });
  }
  rows.sort((a, b) => b.y - a.y || a.x - b.x);
  const lines: { y: number; text: string }[] = [];
  for (const row of rows) {
    const last = lines[lines.length - 1];
    if (last && Math.abs(last.y - row.y) < 3) last.text += ` ${row.str}`;
    else lines.push({ y: row.y, text: row.str });
  }
  const paragraphs: string[] = [];
  let buffer: string[] = [];
  let lastY: number | null = null;
  for (const line of lines) {
    const text = line.text.replace(/\s+/g, " ").trim();
    if (!text) continue;
    if (lastY != null && lastY - line.y > 16 && buffer.length) {
      paragraphs.push(buffer.join(" "));
      buffer = [];
    }
    buffer.push(text);
    lastY = line.y;
  }
  if (buffer.length) paragraphs.push(buffer.join(" "));
  page.cleanup();
  return paragraphs.join("\n\n");
}

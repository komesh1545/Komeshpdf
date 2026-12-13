import { openPdf, pageText, renderPageBlob, type PdfProxy } from "@/lib/pdf-process";

export type WordBlock =
  | { type: "text"; text: string; heading: boolean }
  | { type: "image"; bytes: Uint8Array; mime: string };

function decodeXml(value: string) {
  return value
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, num) => String.fromCodePoint(Number(num)))
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

function mimeFor(path: string) {
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "png") return "image/png";
  if (ext === "gif") return "image/gif";
  if (ext === "jpg" || ext === "jpeg") return "image/jpeg";
  if (ext === "webp") return "image/webp";
  return "";
}

export async function readDocx(data: ArrayBuffer): Promise<WordBlock[]> {
  const { default: JSZip } = await import("jszip");
  const zip = await JSZip.loadAsync(data);
  const xmlFile = zip.file("word/document.xml");
  if (!xmlFile) throw new Error("That file does not look like a .docx document.");
  let xml = await xmlFile.async("string");
  xml = xml.replace(/<w:tab\/>/g, "<w:t> </w:t>").replace(/<w:br\b[^>]*\/>/g, "<w:t>\n</w:t>");
  const rels = (await zip.file("word/_rels/document.xml.rels")?.async("string")) ?? "";
  const relMap = new Map<string, string>();
  for (const match of rels.matchAll(/Id="([^"]+)"[^>]*Target="([^"]+)"/g)) {
    relMap.set(match[1] ?? "", decodeURIComponent(match[2] ?? ""));
  }
  const blocks: WordBlock[] = [];
  const paragraphs = xml.match(/<w:p\b[\s\S]*?<\/w:p>/g) ?? [];
  for (const paragraph of paragraphs) {
    const text = [...paragraph.matchAll(/<w:t[^>]*>([\s\S]*?)<\/w:t>/g)]
      .map((match) => decodeXml(match[1] ?? ""))
      .join("")
      .replace(/\u00a0/g, " ")
      .trim();
    const heading = /<w:pStyle\b[^>]*w:val="Heading/i.test(paragraph);
    if (text) blocks.push({ type: "text", text, heading });
    for (const embed of paragraph.matchAll(/r:embed="([^"]+)"/g)) {
      const target = relMap.get(embed[1] ?? "") ?? "";
      if (!target) continue;
      const clean = target.replace(/\\/g, "/").replace(/^\/+/, "");
      const path = clean.startsWith("word/") ? clean : `word/${clean.replace(/^\.\//, "")}`;
      const media = zip.file(path);
      const mime = mimeFor(path);
      if (!media || !mime || mime === "image/webp") continue;
      const bytes = await media.async("uint8array");
      blocks.push({ type: "image", bytes, mime });
    }
  }
  return blocks;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  const pushLong = (word: string) => {
    let chunk = "";
    for (const char of word) {
      const next = chunk + char;
      if (ctx.measureText(next).width > maxWidth && chunk) {
        lines.push(chunk);
        chunk = char;
      } else chunk = next;
    }
    return chunk;
  };
  for (const paragraph of text.split("\n")) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (!words.length) {
      lines.push("");
      continue;
    }
    let current = "";
    for (const word of words) {
      if (ctx.measureText(word).width > maxWidth) {
        if (current) lines.push(current);
        current = pushLong(word);
        continue;
      }
      const next = current ? `${current} ${word}` : word;
      if (ctx.measureText(next).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else current = next;
    }
    if (current) lines.push(current);
  }
  return lines;
}

async function loadImage(bytes: Uint8Array, mime: string): Promise<HTMLImageElement | null> {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const url = URL.createObjectURL(new Blob([copy], { type: mime }));
  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("picture"));
      image.src = url;
    });
    return image;
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function wordToPdf(
  file: File,
  onProgress?: (message: string) => void,
): Promise<{ bytes: Uint8Array; pageCount: number; skippedPictures: number }> {
  onProgress?.("Reading the document…");
  const name = file.name.toLowerCase();
  let blocks: WordBlock[] = [];
  if (name.endsWith(".txt") || file.type.startsWith("text/")) {
    const text = await file.text();
    blocks = text
      .split(/\n{2,}/)
      .map((part) => part.trim())
      .filter(Boolean)
      .map((text) => ({ type: "text" as const, text, heading: false }));
  } else if (name.endsWith(".docx")) {
    blocks = await readDocx(await file.arrayBuffer());
  } else {
    throw new Error("Use a .docx or .txt file. Older .doc files need to be saved as .docx first.");
  }
  if (!blocks.length) throw new Error("No readable text or pictures were found in that file.");

  const cssW = 794;
  const cssH = 1123;
  const margin = 64;
  const maxW = cssW - margin * 2;
  const pages: HTMLCanvasElement[] = [];
  let canvas = document.createElement("canvas");
  let ctx: CanvasRenderingContext2D | null = null;
  let y = margin;

  const newPage = () => {
    canvas = document.createElement("canvas");
    canvas.width = cssW * 2;
    canvas.height = cssH * 2;
    ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not prepare a page.");
    ctx.scale(2, 2);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, cssW, cssH);
    ctx.fillStyle = "#1b2430";
    ctx.textBaseline = "top";
    pages.push(canvas);
    y = margin;
    return ctx;
  };

  const ensure = (height: number) => {
    if (!ctx || y + height > cssH - margin) return newPage();
    return ctx;
  };

  let skippedPictures = 0;
  for (const block of blocks) {
    if (pages.length > 80) throw new Error("That document is longer than 80 pages after layout. Split it and try again.");
    if (block.type === "text") {
      const draw = ensure(28);
      draw.font = block.heading ? "600 22px Outfit, sans-serif" : "16px Outfit, Nirmala UI, Noto Sans, sans-serif";
      const lineH = block.heading ? 30 : 24;
      for (const line of wrapLines(draw, block.text, maxW)) {
        const pageCtx = ensure(lineH);
        pageCtx.font = block.heading ? "600 22px Outfit, sans-serif" : "16px Outfit, Nirmala UI, Noto Sans, sans-serif";
        pageCtx.fillStyle = "#1b2430";
        if (line) pageCtx.fillText(line, margin, y);
        y += line ? lineH : 12;
      }
      y += 10;
    } else {
      const image = await loadImage(block.bytes, block.mime);
      if (!image) {
        skippedPictures += 1;
        continue;
      }
      let dw = maxW;
      let dh = (image.height * dw) / image.width;
      const room = cssH - margin * 2;
      if (dh > room) {
        dh = room;
        dw = (image.width * dh) / image.height;
      }
      const pageCtx = ensure(dh);
      pageCtx.drawImage(image, margin, y, dw, dh);
      y += dh + 16;
    }
  }

  if (!pages.length) throw new Error("Nothing could be placed on a page.");
  onProgress?.("Building the PDF…");
  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.create();
  for (const pageCanvas of pages) {
    const blob = await new Promise<Blob>((resolve, reject) => {
      pageCanvas.toBlob(
        (value) => (value ? resolve(value) : reject(new Error("Could not encode a page."))),
        "image/jpeg",
        0.92,
      );
    });
    const img = await doc.embedJpg(new Uint8Array(await blob.arrayBuffer()));
    const page = doc.addPage([595.28, 841.89]);
    page.drawImage(img, { x: 0, y: 0, width: 595.28, height: 841.89 });
  }
  doc.setCreator("Komeshpdf");
  doc.setTitle(file.name.replace(/\.[^.]+$/, ""));
  const bytes = await doc.save();
  return { bytes, pageCount: pages.length, skippedPictures };
}

async function pageImage(pdf: PdfProxy, pageIndex: number): Promise<{ bytes: Uint8Array; width: number; height: number }> {
  const page = await pdf.getPage(pageIndex + 1);
  const base = page.getViewport({ scale: 1, rotation: page.rotate });
  const blob = await renderPageBlob(pdf, pageIndex, 0, Math.min(base.width * 2, 1200), 0.8);
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const width = 600;
  const height = Math.max(1, Math.round((base.height / base.width) * width));
  return { bytes, width, height: Math.min(height, 820) };
}

export async function pdfToWord(data: ArrayBuffer, onProgress?: (message: string) => void): Promise<Blob> {
  const { Document, ImageRun, Packer, PageBreak, Paragraph, TextRun } = await import("docx");
  const pdf = await openPdf(data);
  try {
    const children: InstanceType<typeof Paragraph>[] = [];
    for (let index = 0; index < pdf.numPages; index += 1) {
      onProgress?.(`Reading page ${index + 1} of ${pdf.numPages}…`);
      if (index > 0) children.push(new Paragraph({ children: [new PageBreak()] }));
      const text = await pageText(pdf, index);
      if (text.replace(/\s/g, "").length >= 8) {
        for (const paragraph of text.split(/\n\n+/)) {
          const clean = paragraph.trim();
          if (!clean) continue;
          children.push(
            new Paragraph({
              spacing: { after: 160 },
              children: [new TextRun({ text: clean, size: 22 })],
            }),
          );
        }
      } else {
        const image = await pageImage(pdf, index);
        children.push(
          new Paragraph({
            children: [
              new ImageRun({
                type: "jpg",
                data: image.bytes,
                transformation: { width: image.width, height: image.height },
                altText: { description: `Page ${index + 1}`, name: `Page ${index + 1}` },
              }),
            ],
          }),
        );
      }
    }
    if (!children.length) throw new Error("That PDF has no pages.");
    const doc = new Document({
      creator: "Komeshpdf",
      title: "PDF conversion",
      sections: [{ children }],
    });
    return Packer.toBlob(doc);
  } finally {
    await pdf.destroy();
  }
}

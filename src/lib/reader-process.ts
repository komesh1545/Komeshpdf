import { readDocx } from "@/lib/office-process";

export type ReaderBlock =
  | { type: "text"; text: string; heading: boolean }
  | { type: "image"; url: string };

export const READER_ACCEPT =
  ".pdf,.docx,.odt,.pptx,.txt,.md,.csv,.log,.rtf,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.oasis.opendocument.text,application/vnd.openxmlformats-officedocument.presentationml.presentation,text/plain,text/markdown,text/csv,application/rtf";

function decodeXml(value: string) {
  return value
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, num: string) => String.fromCodePoint(Number(num)))
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

function stripTags(xml: string) {
  return decodeXml(xml.replace(/<[^>]+>/g, "")).replace(/\u00a0/g, " ").trim();
}

async function readOdt(data: ArrayBuffer): Promise<ReaderBlock[]> {
  const { default: JSZip } = await import("jszip");
  const zip = await JSZip.loadAsync(data);
  const file = zip.file("content.xml");
  if (!file) throw new Error("That file does not look like an .odt document.");
  const xml = await file.async("string");
  const blocks: ReaderBlock[] = [];
  for (const match of xml.matchAll(/<text:(h|p)\b[^>]*>([\s\S]*?)<\/text:\1>/g)) {
    const text = stripTags((match[2] ?? "").replace(/<text:s[^>]*\/>/g, " ").replace(/<text:tab[^>]*\/>/g, " "));
    if (text) blocks.push({ type: "text", text, heading: match[1] === "h" });
  }
  return blocks;
}

async function readPptx(data: ArrayBuffer): Promise<ReaderBlock[]> {
  const { default: JSZip } = await import("jszip");
  const zip = await JSZip.loadAsync(data);
  const slides = Object.keys(zip.files)
    .filter((name) => /^ppt\/slides\/slide\d+\.xml$/.test(name))
    .sort((a, b) => Number(a.match(/\d+/)?.[0] ?? 0) - Number(b.match(/\d+/)?.[0] ?? 0));
  if (!slides.length) throw new Error("That file does not look like a .pptx presentation.");
  const blocks: ReaderBlock[] = [];
  for (const [index, name] of slides.entries()) {
    const xml = (await zip.file(name)?.async("string")) ?? "";
    const lines = [...xml.matchAll(/<a:p\b[\s\S]*?<\/a:p>/g)]
      .map((para) =>
        [...para[0].matchAll(/<a:t>([\s\S]*?)<\/a:t>/g)].map((t) => decodeXml(t[1] ?? "")).join("").trim(),
      )
      .filter(Boolean);
    blocks.push({ type: "text", text: `Slide ${index + 1}`, heading: true });
    for (const line of lines) blocks.push({ type: "text", text: line, heading: false });
  }
  return blocks;
}

function readRtf(raw: string): ReaderBlock[] {
  const text = raw
    .replace(/\\par[d]?\b/g, "\n\n")
    .replace(/\\line\b/g, "\n")
    .replace(/\\'([0-9a-fA-F]{2})/g, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\{\\\*[^}]*\}/g, "")
    .replace(/\\[a-zA-Z]+-?\d* ?/g, "")
    .replace(/[{}]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return text
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => ({ type: "text" as const, text: part, heading: false }));
}

export async function readDocument(file: File): Promise<ReaderBlock[]> {
  const name = file.name.toLowerCase();
  let blocks: ReaderBlock[];
  if (name.endsWith(".docx")) {
    const word = await readDocx(await file.arrayBuffer());
    blocks = word.map((block) =>
      block.type === "text"
        ? { type: "text" as const, text: block.text, heading: block.heading }
        : {
            type: "image" as const,
            url: URL.createObjectURL(new Blob([new Uint8Array(block.bytes)], { type: block.mime })),
          },
    );
  } else if (name.endsWith(".odt")) {
    blocks = await readOdt(await file.arrayBuffer());
  } else if (name.endsWith(".pptx")) {
    blocks = await readPptx(await file.arrayBuffer());
  } else if (name.endsWith(".rtf")) {
    blocks = readRtf(await file.text());
  } else if (/\.(txt|md|csv|log)$/.test(name) || file.type.startsWith("text/")) {
    const text = await file.text();
    blocks = text
      .split(/\n{2,}/)
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => ({ type: "text" as const, text: part, heading: false }));
  } else if (name.endsWith(".doc")) {
    throw new Error("Old .doc files cannot be read here. Save the file as .docx in Word, then open it.");
  } else {
    throw new Error("Open a PDF, Word .docx, .odt, PowerPoint .pptx, .txt, .md, .csv or .rtf file.");
  }
  if (!blocks.length) throw new Error("No readable text was found in that file.");
  return blocks;
}

export function isPdf(file: File) {
  return file.name.toLowerCase().endsWith(".pdf") || file.type === "application/pdf";
}

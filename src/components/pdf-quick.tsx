import { useEffect, useState } from "react";
import { Button } from "@/components/button";
import { Dropzone } from "@/components/dropzone";
import { FileList, type ListedFile } from "@/components/file-list";
import type { Tool } from "@/lib/catalog";
import { assertSize, bytesToBlob, downloadBlob, formatBytes } from "@/lib/files";
import { parsePageSelection } from "@/lib/page-range";
import {
  compressPdf,
  imagesToPdf,
  mergePdfs,
  pageCount,
  pagesPdf,
  pdfToImages,
  rotatePdf,
  splitPdf,
  stampPdf,
} from "@/lib/pdf-process";

const fieldClass = "h-11 w-full rounded-lg border border-line bg-surface px-3 text-ink";

export function PdfQuick({ tool }: { tool: Tool }) {
  const multiple = tool.pdfOp === "merge" || tool.pdfOp === "img2pdf";
  const [files, setFiles] = useState<ListedFile[]>([]);
  const [pages, setPages] = useState<number | null>(null);
  const [range, setRange] = useState("");
  const [watermark, setWatermark] = useState("CONFIDENTIAL");
  const [degrees, setDegrees] = useState(90);
  const [quality, setQuality] = useState(0.6);
  const [sharpness, setSharpness] = useState(1.1);
  const [pageMode, setPageMode] = useState<"a4" | "original">("a4");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; filename: string } | null>(null);

  useEffect(() => {
    setFiles([]);
    setPages(null);
    setError(null);
    setMessage(null);
    setOutput(null);
  }, [tool.id]);

  useEffect(() => {
    const file = files[0]?.file;
    if (!file || multiple || tool.pdfOp === "img2pdf") {
      setPages(null);
      return;
    }
    let cancel = false;
    file
      .arrayBuffer()
      .then((data) => pageCount(data))
      .then((count) => {
        if (!cancel) setPages(count);
      })
      .catch((err: unknown) => {
        if (!cancel) setError(err instanceof Error ? err.message : "Could not read that PDF.");
      });
    return () => {
      cancel = true;
    };
  }, [files, multiple, tool.pdfOp]);

  const addFiles = (incoming: File[]) => {
    setError(null);
    try {
      incoming.forEach(assertSize);
    } catch (err) {
      setError(err instanceof Error ? err.message : "That file is too large.");
      return;
    }
    const next = incoming.map((file) => ({ id: crypto.randomUUID(), file }));
    setFiles((current) => (multiple ? [...current, ...next] : next));
  };

  const run = async () => {
    setBusy(true);
    setError(null);
    setMessage("Working…");
    try {
      if (!files.length) throw new Error("Choose a file first.");
      files.forEach((item) => assertSize(item.file));
      const op = tool.pdfOp;
      let blob: Blob;
      let filename = `komeshpdf-${tool.id}.pdf`;
      let summary = "Ready.";

      if (op === "merge") {
        const buffers = await Promise.all(files.map((item) => item.file.arrayBuffer()));
        const bytes = await mergePdfs(buffers);
        blob = bytesToBlob(bytes, "application/pdf");
        summary = `Merged ${files.length} files into ${formatBytes(blob.size)}.`;
      } else if (op === "img2pdf") {
        const bytes = await imagesToPdf(
          files.map((item) => item.file),
          pageMode,
        );
        blob = bytesToBlob(bytes, "application/pdf");
        summary = `${files.length} image${files.length === 1 ? "" : "s"} placed on ${pageMode === "a4" ? "A4" : "their own"} pages.`;
      } else if (op === "split") {
        blob = await splitPdf(await files[0]!.file.arrayBuffer());
        filename = "komeshpdf-split.zip";
        summary = "Each page is a PDF inside the ZIP.";
      } else if (op === "pdf2jpg") {
        setMessage("Reading pages…");
        blob = await pdfToImages(await files[0]!.file.arrayBuffer(), setMessage);
        const zipped = blob.type === "application/zip" || (pages ?? 0) > 1;
        filename = zipped ? "komeshpdf-pages.zip" : "komeshpdf-page.jpg";
        summary = zipped ? "Pages saved as JPG files inside a ZIP." : "Page saved as a JPG.";
      } else if (op === "compress") {
        const before = files[0]!.file.size;
        const bytes = await compressPdf(await files[0]!.file.arrayBuffer(), quality, sharpness, setMessage);
        blob = bytesToBlob(bytes, "application/pdf");
        filename = "komeshpdf-compressed.pdf";
        summary =
          blob.size < before
            ? `${formatBytes(before)} became ${formatBytes(blob.size)}. Text in the new file cannot be selected.`
            : `${formatBytes(before)} became ${formatBytes(blob.size)}. The new file is larger, so keep the original if you can.`;
      } else if (op === "rotate") {
        const bytes = await rotatePdf(await files[0]!.file.arrayBuffer(), degrees);
        blob = bytesToBlob(bytes, "application/pdf");
        summary = `Rotated every page by ${degrees}°.`;
      } else if (op === "watermark") {
        const bytes = await stampPdf(await files[0]!.file.arrayBuffer(), { watermark });
        blob = bytesToBlob(bytes, "application/pdf");
        summary = "Watermark added.";
      } else if (op === "numbers") {
        const bytes = await stampPdf(await files[0]!.file.arrayBuffer(), { numbers: true });
        blob = bytesToBlob(bytes, "application/pdf");
        summary = "Page numbers added.";
      } else if (op === "delete" || op === "extract") {
        const count = pages ?? (await pageCount(await files[0]!.file.arrayBuffer()));
        const indices = parsePageSelection(range, count, op === "extract" ? "keep" : "drop");
        const bytes = await pagesPdf(await files[0]!.file.arrayBuffer(), indices);
        blob = bytesToBlob(bytes, "application/pdf");
        summary = `${indices.length} page${indices.length === 1 ? "" : "s"} in the new PDF.`;
      } else {
        throw new Error("This tool is not ready.");
      }

      setOutput({ blob, filename });
      setMessage(summary);
      downloadBlob(blob, filename);
    } catch (err) {
      setMessage(null);
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid max-w-xl gap-4">
      <Dropzone
        accept={tool.pdfOp === "img2pdf" ? "image/*" : "application/pdf,.pdf"}
        multiple={multiple}
        label={multiple ? "Drop files" : "Drop a PDF"}
        hint={multiple ? "You can add more, then change the order." : "The file stays on this device."}
        onFiles={addFiles}
      />
      <FileList files={files} onChange={setFiles} />
      {pages ? <p className="text-sm text-muted">{pages} pages</p> : null}

      {tool.pdfOp === "compress" ? (
        <div className="grid gap-3">
          <label className="text-sm font-medium">
            Picture quality {Math.round(quality * 100)}%
            <input
              className="mt-2 w-full"
              type="range"
              min={35}
              max={85}
              value={Math.round(quality * 100)}
              onChange={(event) => setQuality(Number(event.target.value) / 100)}
            />
          </label>
          <label className="text-sm font-medium">
            Sharpness {sharpness.toFixed(1)}×
            <input
              className="mt-2 w-full"
              type="range"
              min={8}
              max={16}
              value={Math.round(sharpness * 10)}
              onChange={(event) => setSharpness(Number(event.target.value) / 10)}
            />
          </label>
        </div>
      ) : null}

      {tool.pdfOp === "rotate" ? (
        <div className="flex flex-wrap gap-2">
          {[90, 180, 270].map((value) => (
            <Button key={value} variant={degrees === value ? "primary" : "ghost"} onClick={() => setDegrees(value)}>
              {value === 270 ? "Left" : value === 180 ? "Upside down" : "Right"}
            </Button>
          ))}
        </div>
      ) : null}

      {tool.pdfOp === "watermark" ? (
        <label className="text-sm font-medium">
          Watermark text
          <input className={fieldClass} value={watermark} maxLength={60} onChange={(event) => setWatermark(event.target.value)} />
        </label>
      ) : null}

      {tool.pdfOp === "delete" || tool.pdfOp === "extract" ? (
        <label className="text-sm font-medium">
          {tool.pdfOp === "delete" ? "Pages to delete" : "Pages to keep"}
          <input
            className={fieldClass}
            value={range}
            placeholder="1-3, 5"
            onChange={(event) => setRange(event.target.value)}
          />
        </label>
      ) : null}

      {tool.pdfOp === "img2pdf" ? (
        <label className="text-sm font-medium">
          Page size
          <select className={fieldClass} value={pageMode} onChange={(event) => setPageMode(event.target.value as "a4" | "original")}>
            <option value="a4">A4, image fitted</option>
            <option value="original">Match the image pixels</option>
          </select>
        </label>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Button onClick={run} disabled={busy || !files.length}>
          {busy ? "Working…" : "Create file"}
        </Button>
        {output ? (
          <Button variant="ghost" onClick={() => downloadBlob(output.blob, output.filename)}>
            Download again
          </Button>
        ) : null}
      </div>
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

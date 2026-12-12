import { useEffect, useState } from "react";
import { Button } from "@/components/button";
import { Dropzone } from "@/components/dropzone";
import type { Tool } from "@/lib/catalog";
import { assertSize, bytesToBlob, downloadBlob, formatBytes } from "@/lib/files";
import { pdfToWord, wordToPdf } from "@/lib/office-process";

export function OfficeWorkspace({ tool }: { tool: Tool }) {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; filename: string } | null>(null);

  useEffect(() => {
    setFile(null);
    setStatus(null);
    setError(null);
    setOutput(null);
  }, [tool.id]);

  const run = async () => {
    if (!file) {
      setError("Choose a file first.");
      return;
    }
    setBusy(true);
    setError(null);
    setStatus("Working…");
    try {
      assertSize(file);
      if (tool.officeOp === "pdf2word") {
        const blob = await pdfToWord(await file.arrayBuffer(), setStatus);
        const filename = "komeshpdf.docx";
        setOutput({ blob, filename });
        setStatus(`Word file ready, ${formatBytes(blob.size)}. Scanned pages were inserted as pictures.`);
        downloadBlob(blob, filename);
      } else {
        const result = await wordToPdf(file, setStatus);
        const blob = bytesToBlob(result.bytes, "application/pdf");
        const filename = "komeshpdf.pdf";
        setOutput({ blob, filename });
        const extra = result.skippedPictures
          ? ` ${result.skippedPictures} picture${result.skippedPictures === 1 ? "" : "s"} could not be drawn.`
          : "";
        setStatus(`${result.pageCount} A4 page${result.pageCount === 1 ? "" : "s"}, ${formatBytes(blob.size)}.${extra}`);
        downloadBlob(blob, filename);
      }
    } catch (err) {
      setStatus(null);
      setError(err instanceof Error ? err.message : "Could not convert that file.");
    } finally {
      setBusy(false);
    }
  };

  const toWord = tool.officeOp === "pdf2word";
  return (
    <div className="grid max-w-xl gap-4">
      <Dropzone
        accept={toWord ? "application/pdf,.pdf" : ".docx,.txt,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"}
        label={toWord ? "Drop a PDF" : "Drop a Word file"}
        hint={toWord ? "Text is copied. A scan becomes a picture in the document." : "Use .docx or .txt. Old .doc files need Save as .docx."}
        onFiles={(files) => {
          const next = files[0];
          if (!next) return;
          setError(null);
          setFile(next);
        }}
      />
      {file ? <p className="truncate text-sm text-muted">{file.name}</p> : null}
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => void run()} disabled={busy || !file}>
          {busy ? "Working…" : toWord ? "Create Word file" : "Create PDF"}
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
      {status && !error ? (
        <p role="status" className="text-sm font-medium text-primary">
          {status}
        </p>
      ) : null}
    </div>
  );
}

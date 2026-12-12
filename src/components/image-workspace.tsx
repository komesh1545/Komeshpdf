import { useEffect, useMemo, useState } from "react";
import { RotateCw } from "lucide-react";
import { Button } from "@/components/button";
import { Dropzone } from "@/components/dropzone";
import { PHOTO_TOOLS, SIGNATURE_TOOLS, type Tool } from "@/lib/catalog";
import { formatBytes } from "@/lib/files";
import { processImage, type ImageFormat, type ImageResult } from "@/lib/image-process";

const fieldClass = "h-11 w-full rounded-lg border border-line bg-surface px-3 text-ink";

type StudioChoice = "custom" | string;

const PHOTO_TIPS = [
  "Keep your face in the middle. Cover mode centre-crops.",
  "Use a plain light wall. This tool does not remove the background.",
  "No sunglasses. Read the official notice before you submit.",
];

const SIGN_TIPS = [
  "Sign with a dark pen on white paper and photograph it straight.",
  "The whole signature is fitted inside the frame, not cropped.",
  "If the file is still too large, crop away extra paper and try again.",
];

function sizeLabel(spec: { minKb?: number; maxKb: number }) {
  return spec.minKb ? `${spec.minKb}–${spec.maxKb} KB` : `under ${spec.maxKb} KB`;
}

export function ImageWorkspace({ tool }: { tool: Tool }) {
  const preset = tool.spec;
  const mode = tool.customMode;
  const [file, setFile] = useState<File | null>(null);
  const [rotation, setRotation] = useState<0 | 90 | 180 | 270>(0);
  const [grayscale, setGrayscale] = useState(false);
  const [presetId, setPresetId] = useState<StudioChoice>("custom");
  const [width, setWidth] = useState(mode === "studio" ? 413 : 800);
  const [height, setHeight] = useState(mode === "studio" ? 531 : 800);
  const [maxKb, setMaxKb] = useState(mode === "compress" ? 50 : 100);
  const [fit, setFit] = useState<"cover" | "contain">("cover");
  const [format, setFormat] = useState<ImageFormat>("jpeg");
  const [result, setResult] = useState<ImageResult | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setFile(null);
    setResult(null);
    setPreviewUrl(null);
    setError(null);
    setRotation(0);
    setGrayscale(false);
    setPresetId("custom");
  }, [tool.id]);

  const activeSpec = useMemo(() => {
    if (preset) return preset;
    if (mode !== "studio" || presetId === "custom") return undefined;
    return [...PHOTO_TOOLS, ...SIGNATURE_TOOLS].find((item) => item.id === presetId)?.spec;
  }, [preset, mode, presetId]);

  useEffect(() => {
    if (!file) return;
    let cancel = false;
    const timer = window.setTimeout(() => {
      const spec = activeSpec;
      const jobFormat: ImageFormat = spec ? "jpeg" : format;
      const jobWidth = spec ? spec.width : mode === "compress" || mode === "convert" ? undefined : width;
      const jobHeight = spec ? spec.height : mode === "compress" || mode === "convert" ? undefined : height;
      setBusy(true);
      setError(null);
      processImage({
        file,
        width: jobWidth,
        height: jobHeight,
        maxKb: spec ? spec.maxKb : mode === "compress" || mode === "studio" ? maxKb : undefined,
        minKb: spec?.minKb,
        fit: spec ? spec.fit : mode === "convert" || mode === "compress" ? "contain" : fit,
        format: jobFormat,
        rotation,
        grayscale,
        lockPixels: mode !== "compress",
        quality: mode === "convert" ? 0.92 : undefined,
      })
        .then((next) => {
          if (cancel) return;
          const url = URL.createObjectURL(next.blob);
          setPreviewUrl((current) => {
            if (current) URL.revokeObjectURL(current);
            return url;
          });
          setResult(next);
        })
        .catch((err: unknown) => {
          if (cancel) return;
          setResult(null);
          setPreviewUrl((current) => {
            if (current) URL.revokeObjectURL(current);
            return null;
          });
          setError(err instanceof Error ? err.message : "Could not process that image.");
        })
        .finally(() => {
          if (!cancel) setBusy(false);
        });
    }, 120);
    return () => {
      cancel = true;
      window.clearTimeout(timer);
    };
  }, [file, rotation, grayscale, activeSpec, format, mode, width, height, maxKb, fit]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const frame = activeSpec ?? (mode === "resize" || (mode === "studio" && presetId === "custom")
    ? { width, height, fit }
    : result
      ? { width: result.width, height: result.height, fit: "contain" as const }
      : { width: 3, height: 4, fit: "cover" as const });

  const ext = (activeSpec ? "jpeg" : format) === "jpeg" ? "jpg" : activeSpec ? "jpg" : format;
  const tips = activeSpec?.role === "signature" ? SIGN_TIPS : activeSpec?.role === "photo" ? PHOTO_TIPS : null;

  let message: string | null = null;
  if (result && file) {
    const dims = `${result.width} × ${result.height} px`;
    const sizes = `${formatBytes(file.size)} → ${formatBytes(result.blob.size)}`;
    if (activeSpec && result.blob.size > activeSpec.maxKb * 1024) {
      message = `${dims}. ${sizes}. Still over the limit.`;
    } else if (result.underMin && activeSpec?.minKb) {
      message = `${dims}. ${sizes}. Some forms reject files under ${activeSpec.minKb} KB. A sharper photo may help.`;
    } else if (activeSpec) {
      message = `${dims}. ${sizes}. Inside the usual limit.`;
    } else {
      message = `${dims}. ${sizes}.`;
    }
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <div className="space-y-4">
        <Dropzone
          accept="image/*"
          label={file ? "Choose a different photo" : "Drop a photo"}
          hint="JPG, PNG or WebP. It stays on this device."
          onFiles={(files) => {
            const next = files[0];
            if (next) setFile(next);
          }}
        />
        {file ? <p className="truncate text-sm text-muted">{file.name}</p> : null}

        {mode === "studio" ? (
          <label className="block text-sm font-medium">
            Document preset
            <select className={fieldClass} value={presetId} onChange={(event) => setPresetId(event.target.value)}>
              <option value="custom">Custom size</option>
              <optgroup label="Photographs">
                {PHOTO_TOOLS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Signatures">
                {SIGNATURE_TOOLS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </optgroup>
            </select>
          </label>
        ) : null}

        {activeSpec ? (
          <ul className="flex flex-wrap gap-2 text-sm">
            <li className="rounded-full border border-line bg-surface px-3 py-1">
              {activeSpec.width} × {activeSpec.height} px
            </li>
            <li className="rounded-full border border-line bg-surface px-3 py-1">{sizeLabel(activeSpec)}</li>
            <li className="rounded-full border border-line bg-surface px-3 py-1">
              {activeSpec.fit === "cover" ? "Centre crop" : "Whole image"}
            </li>
          </ul>
        ) : null}

        {mode === "studio" && presetId === "custom" ? (
          <div className="grid grid-cols-2 gap-3">
            <NumberField label="Width" value={width} onChange={setWidth} />
            <NumberField label="Height" value={height} onChange={setHeight} />
            <NumberField label="Max KB" value={maxKb} onChange={setMaxKb} />
            <FitField fit={fit} onChange={setFit} />
          </div>
        ) : null}

        {mode === "compress" ? (
          <div className="grid gap-3">
            <NumberField label="Target KB" value={maxKb} onChange={setMaxKb} />
            <FormatField format={format} formats={["jpeg", "webp"]} onChange={setFormat} />
          </div>
        ) : null}

        {mode === "convert" ? <FormatField format={format} formats={["jpeg", "png", "webp"]} onChange={setFormat} /> : null}

        {mode === "resize" ? (
          <div className="grid grid-cols-2 gap-3">
            <NumberField label="Width" value={width} onChange={setWidth} />
            <NumberField label="Height" value={height} onChange={setHeight} />
            <FitField fit={fit} onChange={setFit} />
            <FormatField format={format} formats={["jpeg", "png", "webp"]} onChange={setFormat} />
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" onClick={() => setRotation((value) => ((value + 90) % 360) as 0 | 90 | 180 | 270)}>
            <RotateCw className="size-4" aria-hidden="true" />
            Rotate
          </Button>
          <label className="inline-flex h-11 items-center gap-2 rounded-lg border border-line bg-surface px-3 text-sm font-medium">
            <input
              type="checkbox"
              checked={grayscale}
              onChange={(event) => setGrayscale(event.target.checked)}
            />
            Black and white
          </label>
        </div>

        <Button
          disabled={!result || busy}
          onClick={() => {
            if (!result) return;
            const anchor = document.createElement("a");
            const url = URL.createObjectURL(result.blob);
            anchor.href = url;
            anchor.download = `komeshpdf-${tool.id}.${ext}`;
            anchor.click();
            setTimeout(() => URL.revokeObjectURL(url), 4000);
          }}
        >
          {busy ? "Preparing…" : "Download"}
        </Button>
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

      <div>
        <div className="mx-auto w-full max-w-sm">
          <div
            className="relative overflow-hidden rounded-xl border border-line bg-surface"
            style={{ aspectRatio: `${Math.max(frame.width, 1)} / ${Math.max(frame.height, 1)}` }}
          >
            {previewUrl ? (
              <img src={previewUrl} alt="Processed preview" className="h-full w-full object-contain" />
            ) : (
              <div className="grid h-full min-h-48 place-items-center px-6 text-center text-sm text-muted">
                {busy ? "Preparing preview…" : "The preview appears here."}
              </div>
            )}
            {activeSpec?.role === "photo" && previewUrl ? (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="h-[62%] w-[46%] rounded-full border-2 border-accent" />
              </div>
            ) : null}
          </div>
        </div>
        {tips ? (
          <ul className="mx-auto mt-4 max-w-sm list-disc space-y-1 pl-5 text-sm text-muted">
            {tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}

function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input
        className={fieldClass}
        type="number"
        min={16}
        max={8000}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

function FitField({ fit, onChange }: { fit: "cover" | "contain"; onChange: (fit: "cover" | "contain") => void }) {
  return (
    <label className="block text-sm font-medium">
      Fit
      <select className={fieldClass} value={fit} onChange={(event) => onChange(event.target.value as "cover" | "contain")}>
        <option value="cover">Centre crop</option>
        <option value="contain">Whole image</option>
      </select>
    </label>
  );
}

function FormatField({
  format,
  formats,
  onChange,
}: {
  format: ImageFormat;
  formats: ImageFormat[];
  onChange: (format: ImageFormat) => void;
}) {
  const labels: Record<ImageFormat, string> = { jpeg: "JPG", png: "PNG", webp: "WebP" };
  return (
    <label className="block text-sm font-medium">
      Format
      <select className={fieldClass} value={format} onChange={(event) => onChange(event.target.value as ImageFormat)}>
        {formats.map((item) => (
          <option key={item} value={item}>
            {labels[item]}
          </option>
        ))}
      </select>
    </label>
  );
}

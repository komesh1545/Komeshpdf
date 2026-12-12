import { assertSize } from "@/lib/files";

export type ImageFormat = "jpeg" | "png" | "webp";

export type ImageJob = {
  file: File;
  width?: number;
  height?: number;
  maxKb?: number;
  minKb?: number;
  maxEdge?: number;
  fit: "cover" | "contain";
  format: ImageFormat;
  rotation: 0 | 90 | 180 | 270;
  grayscale: boolean;
  lockPixels: boolean;
  quality?: number;
};

export type ImageResult = {
  blob: Blob;
  width: number;
  height: number;
  underMin: boolean;
};

const MIME: Record<ImageFormat, string> = {
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

function canvasToBlob(canvas: HTMLCanvasElement, format: ImageFormat, quality: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(
            new Error(
              format === "webp"
                ? "This browser cannot save WebP. Choose JPG."
                : "Could not encode that image.",
            ),
          );
          return;
        }
        resolve(blob);
      },
      MIME[format],
      quality,
    );
  });
}

function draw(bitmap: ImageBitmap, width: number, height: number, job: ImageJob) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { alpha: job.format !== "jpeg" });
  if (!ctx) throw new Error("Could not prepare the image.");
  if (job.format === "jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
  }
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.rotate((job.rotation * Math.PI) / 180);
  if (job.grayscale) ctx.filter = "grayscale(1)";
  const boxW = job.rotation % 180 === 0 ? bitmap.width : bitmap.height;
  const boxH = job.rotation % 180 === 0 ? bitmap.height : bitmap.width;
  const scale = job.fit === "cover" ? Math.max(width / boxW, height / boxH) : Math.min(width / boxW, height / boxH);
  ctx.drawImage(
    bitmap,
    (-bitmap.width * scale) / 2,
    (-bitmap.height * scale) / 2,
    bitmap.width * scale,
    bitmap.height * scale,
  );
  ctx.restore();
  return canvas;
}

export async function processImage(job: ImageJob): Promise<ImageResult> {
  assertSize(job.file);
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(job.file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("This browser could not read that image. Save it as a JPG and try again.");
  }

  try {
    const oriented =
      job.rotation % 180 === 0
        ? { w: bitmap.width, h: bitmap.height }
        : { w: bitmap.height, h: bitmap.width };
    let width = job.width && job.width > 0 ? Math.round(job.width) : oriented.w;
    let height = job.height && job.height > 0 ? Math.round(job.height) : oriented.h;
    if (job.maxEdge && Math.max(width, height) > job.maxEdge) {
      const scale = job.maxEdge / Math.max(width, height);
      width = Math.max(1, Math.round(width * scale));
      height = Math.max(1, Math.round(height * scale));
    }
    if (width < 16 || height < 16) throw new Error("Width and height need to be at least 16 pixels.");
    if (width > 8000 || height > 8000) throw new Error("Keep each side under 8000 pixels.");

    const encode = (w: number, h: number, quality: number) =>
      canvasToBlob(draw(bitmap, w, h, job), job.format, quality);

    const start = job.quality ?? 0.92;
    let blob = await encode(width, height, start);
    const max = job.maxKb ? job.maxKb * 1024 : undefined;

    if (max && job.format !== "png" && blob.size > max) {
      let quality = Math.min(start, 0.86);
      while (blob.size > max && quality >= 0.34) {
        blob = await encode(width, height, quality);
        quality = Math.round((quality - 0.06) * 100) / 100;
      }
    }

    if (max && !job.lockPixels && job.format !== "png") {
      let guard = 0;
      while (blob.size > max && guard < 8 && width > 80 && height > 80) {
        width = Math.max(80, Math.round(width * 0.85));
        height = Math.max(80, Math.round(height * 0.85));
        blob = await encode(width, height, 0.82);
        let quality = 0.74;
        while (blob.size > max && quality >= 0.4) {
          blob = await encode(width, height, quality);
          quality = Math.round((quality - 0.08) * 100) / 100;
        }
        guard += 1;
      }
    }

    if (max && blob.size > max) {
      const got = Math.max(1, Math.round(blob.size / 1024));
      throw new Error(
        job.lockPixels
          ? `Could not get under ${job.maxKb} KB at ${width} × ${height} pixels. Closest try was ${got} KB. Use a plainer photo.`
          : `Could not get under ${job.maxKb} KB. Closest try was ${got} KB.`,
      );
    }

    let underMin = false;
    if (job.minKb && job.format !== "png" && blob.size < job.minKb * 1024) {
      const boosted = await encode(width, height, 0.97);
      if (!max || boosted.size <= max) blob = boosted;
      underMin = blob.size < job.minKb * 1024;
    }

    return { blob, width, height, underMin };
  } finally {
    bitmap.close();
  }
}

export async function fileToJpegBytes(file: File): Promise<{ bytes: Uint8Array; width: number; height: number }> {
  const result = await processImage({
    file,
    fit: "contain",
    format: "jpeg",
    rotation: 0,
    grayscale: false,
    lockPixels: true,
    quality: 0.9,
    maxEdge: 2000,
  });
  return {
    bytes: new Uint8Array(await result.blob.arrayBuffer()),
    width: result.width,
    height: result.height,
  };
}

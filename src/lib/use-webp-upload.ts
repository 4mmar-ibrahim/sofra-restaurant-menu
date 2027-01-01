"use client";

import { useRef, useState } from "react";
import { useToast } from "@/components/ui/toast";

interface DecodedSource {
  source: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
}

async function decodeImageFile(file: File): Promise<DecodedSource> {
  // Primary path: standard <img> decode (supports JPG, PNG, WebP, GIF, SVG, AVIF, and HEIC natively on iOS Safari)
  try {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.decoding = "sync";
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Image load failed"));
      image.src = objectUrl;
    });
    if (typeof image.decode === "function") {
      await image.decode().catch(() => {});
    }
    if (image.naturalWidth > 0 && image.naturalHeight > 0) {
      return {
        source: image,
        width: image.naturalWidth,
        height: image.naturalHeight,
        cleanup: () => URL.revokeObjectURL(objectUrl),
      };
    }
    URL.revokeObjectURL(objectUrl);
  } catch {
    // Fall through to createImageBitmap
  }

  // Secondary path: createImageBitmap (handles some formats/EXIF orientations better across browsers)
  if (typeof createImageBitmap === "function") {
    const bitmap = await createImageBitmap(file);
    if (bitmap.width > 0 && bitmap.height > 0) {
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    }
    bitmap.close();
  }

  throw new Error("Unsupported image format");
}

function mightHaveTransparency(file: File): boolean {
  const type = (file.type || "").toLowerCase();
  const name = (file.name || "").toLowerCase();
  return (
    type === "image/png" ||
    type === "image/svg+xml" ||
    type === "image/gif" ||
    type === "image/x-icon" ||
    type === "image/vnd.microsoft.icon" ||
    name.endsWith(".png") ||
    name.endsWith(".svg") ||
    name.endsWith(".gif") ||
    name.endsWith(".ico")
  );
}

async function encodeOptimizedImage(file: File, maxEdge: number): Promise<string> {
  const decoded = await decodeImageFile(file);
  try {
    const scale = Math.min(1, maxEdge / Math.max(decoded.width, decoded.height));
    const width = Math.max(1, Math.round(decoded.width * scale));
    const height = Math.max(1, Math.round(decoded.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas unavailable");

    context.drawImage(decoded.source, 0, 0, width, height);

    // 1. Prefer WebP when the browser genuinely supports encoding WebP (Chrome, Edge, Firefox, Android)
    const webp = canvas.toDataURL("image/webp", 0.82);
    if (webp.startsWith("data:image/webp;base64,")) {
      return webp;
    }

    // 2. On iOS Safari / browsers without WebP encoding, keep PNG for likely-transparent graphics if compact
    if (mightHaveTransparency(file)) {
      const png = canvas.toDataURL("image/png");
      if (png.startsWith("data:image/png;base64,") && png.length <= 1_400_000) {
        return png;
      }
    }

    // 3. Universal fallback: JPEG (compact, fast, supported on every iPhone/Android/desktop browser)
    const jpegCanvas = document.createElement("canvas");
    jpegCanvas.width = width;
    jpegCanvas.height = height;
    const jpegCtx = jpegCanvas.getContext("2d");
    if (!jpegCtx) throw new Error("Canvas unavailable");
    jpegCtx.fillStyle = "#ffffff";
    jpegCtx.fillRect(0, 0, width, height);
    jpegCtx.drawImage(decoded.source, 0, 0, width, height);

    const jpeg = jpegCanvas.toDataURL("image/jpeg", 0.84);
    if (jpeg.startsWith("data:image/jpeg;base64,")) {
      return jpeg;
    }

    // 4. Last-resort PNG fallback
    const finalPng = canvas.toDataURL("image/png");
    if (finalPng.startsWith("data:image/png;base64,")) {
      return finalPng;
    }

    throw new Error("Image encoding unavailable");
  } finally {
    decoded.cleanup();
  }
}

export function useWebpUpload() {
  const { showToast } = useToast();
  const busy = useRef(false);
  const [isConvertingImage, setIsConvertingImage] = useState(false);

  async function convertUpload(
    input: HTMLInputElement,
    maxEdge: number,
    maxBytes = 15 * 1024 * 1024,
  ) {
    const file = input.files?.[0];
    input.value = "";
    if (!file || busy.current) return;
    if (file.size > maxBytes) {
      const maxMb = Math.max(1, Math.round(maxBytes / (1024 * 1024)));
      showToast({
        title: "حجم الصورة أكبر من الحد المسموح",
        description: `الحد الأقصى قبل الضغط هو ${maxMb} ميجابايت.`,
        type: "error",
      });
      return;
    }

    busy.current = true;
    setIsConvertingImage(true);
    try {
      return await encodeOptimizedImage(file, maxEdge);
    } catch {
      showToast({
        title: "تعذّر قراءة الصورة",
        description: "جرّب رفع الصورة من جديد أو بصيغة JPG أو PNG أو WebP.",
        type: "error",
      });
    } finally {
      busy.current = false;
      setIsConvertingImage(false);
    }
  }

  return { convertUpload, isConvertingImage };
}

"use client";

import { useRef, useState } from "react";
import { useToast } from "@/components/ui/toast";

async function encodeWebp(file: File, maxEdge: number): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = objectUrl;
    await image.decode();

    const scale = Math.min(1, maxEdge / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image conversion unavailable");

    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const result = canvas.toDataURL("image/webp", 0.82);
    if (!result.startsWith("data:image/webp;base64,")) {
      throw new Error("WebP encoding unavailable");
    }
    return result;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function useWebpUpload() {
  const { showToast } = useToast();
  const busy = useRef(false);
  const [isConvertingImage, setIsConvertingImage] = useState(false);

  async function convertUpload(input: HTMLInputElement, maxEdge: number, maxBytes = 5 * 1024 * 1024) {
    const file = input.files?.[0];
    input.value = "";
    if (!file || busy.current) return;
    if (file.size > maxBytes) {
      showToast({ title: "حجم الصورة أكبر من الحد المسموح", type: "error" });
      return;
    }

    busy.current = true;
    setIsConvertingImage(true);
    try {
      return await encodeWebp(file, maxEdge);
    } catch {
      showToast({ title: "تعذّر تحويل الصورة", description: "اختار صورة صالحة زي JPG أو PNG أو WebP.", type: "error" });
    } finally {
      busy.current = false;
      setIsConvertingImage(false);
    }
  }

  return { convertUpload, isConvertingImage };
}

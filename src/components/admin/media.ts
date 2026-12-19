import { adminRequest } from "@/cloudflare/admin-client";

export type Photo = { src: string; file?: File; stored?: string };
export const imageTypes = ["image/jpeg", "image/png", "image/webp"];
export function validateFile(file: File) {
  if (!imageTypes.includes(file.type) || !file.size || file.size > 12 * 1024 * 1024)
    throw new Error("Choose a JPG, PNG or WebP image up to 12 MB.");
}

async function optimize(file: File, limit = 2560, quality = 0.94) {
  validateFile(file);
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, limit / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image editing unavailable.");
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("Image encoding failed."))),
        "image/webp",
        quality,
      ),
    );
  } finally {
    bitmap.close();
  }
}

export async function savePhotos(photos: Photo[], folder: "categories" | "products") {
  const urls: string[] = [];
  for (const photo of photos) {
    if (!photo.file) {
      urls.push(photo.src);
      continue;
    }
    if (!photo.stored) {
      const blob = await optimize(photo.file).catch(() => {
        throw new Error("Cannot read this image. Try another JPG, PNG or WebP.");
      });
      const uploaded = await adminRequest<{ url: string }>("upload/" + folder, blob);
      photo.stored = uploaded.url;
      // Preview generation never blocks the original upload. Missing previews
      // simply use the full-resolution image.
      try {
        const preview = await optimize(photo.file, 640, 0.88);
        await adminRequest("preview/" + uploaded.url.slice(7), preview);
      } catch {
        // A retry is not required to publish a valid original.
      }
    }
    urls.push(photo.stored);
  }
  return urls;
}

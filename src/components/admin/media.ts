import { adminRequest } from "@/cloudflare/admin-client";
import { supabase } from "@/integrations/supabase/client";

export type Photo = { src: string; file?: File; stored?: string };
export const imageTypes = ["image/jpeg", "image/png", "image/webp"];
export function validateFile(file: File) {
  if (!imageTypes.includes(file.type) || !file.size || file.size > 12 * 1024 * 1024)
    throw new Error("Choose a JPG, PNG or WebP image up to 12 MB.");
}

async function optimize(file: File) {
  validateFile(file);
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1920 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image editing unavailable.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("Image encoding failed."))),
        "image/webp",
        0.86,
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
      if (uploaded) {
        photo.stored = uploaded.url;
        urls.push(uploaded.url);
        continue;
      }
      const path =
        folder + "/" + crypto.randomUUID() + (blob.type === "image/webp" ? ".webp" : ".png");
      const media = supabase.storage.from("media");
      const { error } = await media.upload(path, blob, {
        cacheControl: "31536000",
        contentType: blob.type,
        upsert: false,
      });
      if (error)
        throw new Error("Photo upload failed. Check your connection and media bucket permissions.");
      photo.stored = media.getPublicUrl(path).data.publicUrl;
    }
    urls.push(photo.stored);
  }
  return urls;
}

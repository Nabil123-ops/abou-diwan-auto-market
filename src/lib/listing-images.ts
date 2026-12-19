// OLX also publishes WebP thumbnails for these IDs. Some JPEG variants return 403.
export function listingImageUrl(src: string) {
  return src.replace(
    /^(https:\/\/images-prod\.olx-dubizzle\.com\/thumbnails\/\d+-800x600)\.jpeg$/,
    "$1.webp",
  );
}

// Some OLX galleries were imported with the last photo (often the dash)
// first. Restore the sequence for those galleries only, without mutating data.
export function listingPhotos(images: string[]) {
  const [first, ...rest] = images;
  if (!first || !rest.length) return images;
  const id = (src: string) =>
    Number(
      src.match(/^https:\/\/images-prod\.olx-dubizzle\.com\/thumbnails\/(\d+)-800x600\.jpeg$/)?.[1],
    );
  const firstId = id(first);
  // The cover can be out of sequence, followed by the remaining shots in order.
  const ids = rest.map(id);
  const wrapped = ids.every((value, i) => value < firstId && (i < 2 || value > ids[i - 1]!));
  if (!wrapped || (ids.length > 1 && ids[0]! >= ids.at(-1)!)) return images;
  return [...rest, first];
}

// Same-origin lightweight R2 variants. The Worker falls back to the master when absent.
export function previewImageUrl(src: string) {
  return /^\/media\/(products|categories|import)\/[a-zA-Z0-9_-]+\.(webp|png|jpe?g)$/.test(src)
    ? src + "?preview=640"
    : src;
}

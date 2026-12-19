import { describe, expect, it } from "vitest";
import { listingImageUrl, listingPhotos, previewImageUrl } from "@/lib/listing-images";

const photo = (id: number) => `https://images-prod.olx-dubizzle.com/thumbnails/${id}-800x600.jpeg`;
describe("Listing images", () => {
  it("uses the matching WebP for OLX without changing other URLs", () => {
    expect(listingImageUrl(photo(12))).toBe(photo(12).replace(".jpeg", ".webp"));
    const own = "https://example.com/12-800x600.jpeg";
    expect(listingImageUrl(own)).toBe(own);
  });
  it("uses a bounded same-origin preview only for R2 catalog photos", () => {
    expect(previewImageUrl("/media/import/photo.jpeg")).toBe(
      "/media/import/photo.jpeg?preview=640",
    );
    expect(previewImageUrl("/media/products/new.webp")).toBe(
      "/media/products/new.webp?preview=640",
    );
    expect(previewImageUrl("/showroom/lineup.webp")).toBe("/showroom/lineup.webp");
    expect(previewImageUrl("https://example.com/photo.jpg")).toBe("https://example.com/photo.jpg");
    expect(previewImageUrl("/media/preview/private.webp")).toBe("/media/preview/private.webp");
  });
  it("restores wrapped imports without mutating the listing", () => {
    const original = [photo(3), photo(1), photo(2)];
    expect(listingPhotos(original)).toEqual([photo(1), photo(2), photo(3)]);
    expect(original[0]).toBe(photo(3));
  });
  it("keeps the cover in front of a sorted sequence of detail shots", () => {
    const photos = [photo(9), photo(3), photo(1), photo(2), photo(4)];
    expect(listingPhotos(photos)).toEqual([...photos.slice(1), photo(9)]);
  });
  it("preserves empty, custom and manually arranged galleries", () => {
    for (const gallery of [
      [],
      ["store.webp", photo(2)],
      [photo(1), photo(2)],
      [photo(4), photo(3), photo(2)],
    ])
      expect(listingPhotos(gallery)).toEqual(gallery);
  });
});

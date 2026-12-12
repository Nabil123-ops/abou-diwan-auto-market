import { useEffect, useRef, useState } from "react";
import { Upload, X, ArrowLeft, ArrowRight } from "lucide-react";
import { listingImageUrl } from "@/lib/site";
import { type Photo, imageTypes, validateFile } from "./media";

export function Photos({
  photos,
  change,
  single = false,
}: {
  photos: Photo[];
  change: (items: Photo[]) => void;
  single?: boolean;
}) {
  const previews = useRef(new Set<string>());
  const [error, setError] = useState("");
  useEffect(() => {
    const urls = previews.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);
  function move(i: number, j: number) {
    const next = [...photos];
    next.splice(j, 0, ...next.splice(i, 1));
    change(next);
  }
  return (
    <div className="space-y-3">
      <label className="relative flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-black/25 bg-secondary/60 p-5 text-center text-sm font-semibold hover:border-accent focus-within:ring-2 focus-within:ring-accent">
        <Upload size={20} className="text-accent" />
        {single ? "Upload category cover" : "Upload photos"}
        <span className="text-xs font-normal text-muted-foreground">
          JPG, PNG or WebP · Up to 12 MB each
        </span>
        <input
          type="file"
          aria-label={single ? "Upload category cover" : "Upload photos"}
          className="absolute inset-0 size-full cursor-pointer opacity-0"
          multiple={!single}
          accept={imageTypes.join(",")}
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            e.target.value = "";
            if (!files.length) return;
            try {
              files.forEach(validateFile);
              const next = files.map((file) => {
                const src = URL.createObjectURL(file);
                previews.current.add(src);
                return { file, src };
              });
              change(single ? next : [...photos, ...next]);
              setError("");
            } catch (err) {
              setError((err as Error).message);
            }
          }}
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {photos.map(({ src }, i) => (
          <div key={src} className="relative overflow-hidden rounded-lg bg-secondary">
            <img
              className="aspect-[4/3] w-full object-cover"
              src={listingImageUrl(src)}
              referrerPolicy="no-referrer"
              alt={`Photo ${i + 1}`}
            />
            <button
              type="button"
              className="absolute top-1 right-1 grid size-8 place-items-center rounded-full bg-black/75 text-white"
              aria-label={`Remove photo ${i + 1}`}
              onClick={() => change(photos.filter((_, j) => i !== j))}
            >
              <X size={16} />
            </button>
            {!single && (
              <div className="flex items-center justify-between text-xs font-semibold">
                <button
                  type="button"
                  className="p-2 disabled:opacity-25"
                  aria-label={`Move photo ${i + 1} left`}
                  disabled={!i}
                  onClick={() => move(i, i - 1)}
                >
                  <ArrowLeft size={15} />
                </button>
                {i === 0 ? "Cover" : i + 1}
                <button
                  type="button"
                  className="p-2 disabled:opacity-25"
                  aria-label={`Move photo ${i + 1} right`}
                  disabled={i === photos.length - 1}
                  onClick={() => move(i, i + 1)}
                >
                  <ArrowRight size={15} />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

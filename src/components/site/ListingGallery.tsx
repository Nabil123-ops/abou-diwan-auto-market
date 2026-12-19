import { useState } from "react";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@/components/ui/dialog";
import { ListingPhoto, PhotoUnavailable } from "./ListingPhoto";

export function ListingGallery({ photos, title }: { photos: string[]; title: string }) {
  const [selected, setSelected] = useState<string>();
  const [failed, setFailed] = useState<string[]>([]);
  const images = [...new Set(photos)].filter((url) => url && !failed.includes(url));
  const current = selected && images.includes(selected) ? selected : images[0];
  if (!current) return <PhotoUnavailable />;
  const index = images.indexOf(current);
  function step(offset: number) {
    setSelected(images[(index + offset + images.length) % images.length]);
  }
  function exclude(url: string) {
    setFailed((previous) => [...previous, url]);
  }

  return (
    <div className="min-w-0">
      <Dialog>
        <DialogTrigger
          className="group relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden rounded-xl photo-stage"
          aria-label="Open full-screen gallery"
        >
          <ListingPhoto
            src={current}
            alt={title}
            lazy={false}
            onFailure={() => exclude(current)}
            className="size-full object-contain p-2 sm:p-3"
          />
          <span className="absolute right-4 bottom-4 flex items-center gap-3 rounded-full bg-black/75 px-4 py-2 text-xs font-semibold text-white">
            <Expand size={16} />
            {index + 1} / {images.length}
          </span>
        </DialogTrigger>
        <DialogContent
          aria-describedby={undefined}
          className="h-dvh max-w-none place-items-center border-none bg-ink/95 p-0 text-white sm:rounded-none [&>button:last-child]:p-3"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") step(1);
            if (e.key === "ArrowLeft") step(-1);
          }}
        >
          <DialogTitle className="sr-only">{title} gallery</DialogTitle>
          <ListingPhoto
            src={current}
            alt={title}
            lazy={false}
            onFailure={() => exclude(current)}
            className="max-h-[90dvh] max-w-[96vw] object-contain"
          />
          {images.length > 1 && (
            <>
              <button
                className="circle-control absolute left-3 bg-black/60"
                onClick={() => step(-1)}
                aria-label="Previous photo"
              >
                <ChevronLeft />
              </button>
              <button
                className="circle-control absolute right-3 bg-black/60"
                onClick={() => step(1)}
                aria-label="Next photo"
              >
                <ChevronRight />
              </button>
              <p
                aria-live="polite"
                className="absolute bottom-4 rounded-full bg-black/60 px-4 py-1 text-sm"
              >
                {index + 1} / {images.length}
              </p>
            </>
          )}
        </DialogContent>
      </Dialog>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-8">
          {images.map((url, i) => (
            <button
              key={url}
              onClick={() => setSelected(url)}
              aria-label={`Photo ${i + 1}`}
              aria-pressed={url === current}
              className="aspect-square w-full overflow-hidden photo-stage rounded-md border-2 border-transparent opacity-70 transition hover:opacity-100 aria-pressed:border-accent aria-pressed:opacity-100"
            >
              <ListingPhoto
                src={url}
                mode="preview"
                onFailure={() => exclude(url)}
                className="size-full object-contain"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

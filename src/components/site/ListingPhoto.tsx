import { useState } from "react";
import { ImageOff } from "lucide-react";
import { listingImageUrl, previewImageUrl } from "@/lib/listing-images";

export function PhotoUnavailable() {
  return (
    <div className="grid aspect-[4/3] w-full place-items-center rounded-xl bg-secondary">
      <span className="flex items-center gap-2 text-sm text-muted-foreground">
        <ImageOff size={17} />
        Photo unavailable
      </span>
    </div>
  );
}

export function ListingPhoto({
  src,
  alt = "",
  className,
  lazy = true,
  onFailure,
  mode = "original",
}: {
  src: string;
  alt?: string;
  className: string;
  lazy?: boolean;
  mode?: "original" | "preview" | "adaptive";
  onFailure: () => void;
}) {
  const [failed, setFailed] = useState<string>();
  const preferred = listingImageUrl(src);
  const preview = previewImageUrl(preferred);
  const variant = mode !== "original" && preview !== preferred && failed !== preview;
  const url = variant ? preview : failed === preferred ? src : preferred;
  const srcSet = mode === "adaptive" && variant ? `${preview} 1x, ${preferred} 2x` : undefined;
  return (
    <img
      src={url}
      srcSet={srcSet}
      decoding="async"
      fetchPriority={lazy ? "auto" : "high"}
      alt={alt}
      loading={lazy ? "lazy" : "eager"}
      referrerPolicy="no-referrer"
      className={className}
      onError={() => {
        if (variant) setFailed(preview);
        else if (url !== src) setFailed(url);
        else onFailure();
      }}
    />
  );
}

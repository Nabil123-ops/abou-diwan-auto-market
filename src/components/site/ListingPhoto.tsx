import { useState } from "react";
import { ImageOff } from "lucide-react";
import { listingImageUrl } from "@/lib/site";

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
}: {
  src: string;
  alt?: string;
  className: string;
  lazy?: boolean;
  onFailure: () => void;
}) {
  const [failed, setFailed] = useState<string>();
  const preferred = listingImageUrl(src);
  const url = failed === preferred ? src : preferred;
  return (
    <img
      src={url}
      alt={alt}
      loading={lazy ? "lazy" : "eager"}
      referrerPolicy="no-referrer"
      className={className}
      onError={() => {
        if (url !== src) setFailed(url);
        else onFailure();
      }}
    />
  );
}

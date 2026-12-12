import { useEffect, useState, type ReactNode } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { SavedContext, useSaved } from "@/hooks/use-saved";

const storageKey = "abou-diwan:saved";

export function SavedBikes({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    function read() {
      try {
        const value = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
        if (Array.isArray(value)) setIds(value.filter((id) => typeof id === "string"));
      } catch {
        /* Keep a session-only list if storage is unavailable. */
      }
    }
    read();
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, []);
  function toggle(id: string) {
    const next = ids.includes(id) ? ids.filter((x) => x !== id) : [id, ...ids];
    setIds(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      toast.info("Saved choices will last until you refresh this page.");
    }
  }
  return <SavedContext.Provider value={{ ids, toggle }}>{children}</SavedContext.Provider>;
}

export function SaveBike({ id, title }: { id: string; title: string }) {
  const { ids, toggle } = useSaved();
  const saved = ids.includes(id);
  return (
    <button
      aria-pressed={saved}
      aria-label={`Save ${title}`}
      onClick={() => toggle(id)}
      className="grid size-10 shrink-0 place-items-center rounded-full border border-black/10 bg-white text-ink shadow-sm transition hover:scale-105 hover:text-accent aria-pressed:text-accent"
    >
      <Heart size={18} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}

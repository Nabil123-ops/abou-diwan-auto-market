import logo from "@/assets/logo.png.asset.json";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <img
      src={logo.url}
      alt="ETS Joseph Abou Diwan logo"
      className={cn("aspect-square rounded-full object-cover ring-2 ring-ink-foreground/20", className)}
    />
  );
}

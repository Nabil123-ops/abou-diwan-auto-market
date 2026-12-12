import { cn } from "@/lib/utils";
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from "./Icons";
import { whatsappLink, type Settings } from "@/lib/site";

export function SocialLinks({ settings: s, className }: { settings: Settings; className?: string }) {
  const items = [
    { href: s["instagram"], label: "Instagram", Icon: InstagramIcon },
    { href: s["tiktok"], label: "TikTok", Icon: TikTokIcon },
    { href: s["facebook"], label: "Facebook", Icon: FacebookIcon },
    { href: whatsappLink(s["whatsapp"], "Hello Ets. Joseph Abou Diwan"), label: "WhatsApp", Icon: WhatsAppIcon },
  ].filter((i) => i.href);
  return (
    <div className={cn("flex gap-3", className)}>
      {items.map(({ href, label, Icon }) => (
        <a key={label} href={href!} target="_blank" rel="noreferrer" aria-label={label} className="flex h-11 w-11 items-center justify-center rounded-full border border-metal transition-colors hover:bg-ink-foreground hover:text-ink">
          <Icon className="h-5 w-5" />
        </a>
      ))}
    </div>
  );
}

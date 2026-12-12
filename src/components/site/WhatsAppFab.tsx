import { useQuery } from "@tanstack/react-query";
import { settingsQuery, whatsappLink } from "@/lib/site";
import { WhatsAppIcon } from "./Icons";

export function WhatsAppFab() {
  const { data: s = {} } = useQuery(settingsQuery());
  const href = whatsappLink(s["whatsapp"], "Hello Ets. Joseph Abou Diwan, I have a question.");
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp" className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-ink text-ink-foreground shadow-2xl ring-1 ring-metal transition-transform hover:scale-105">
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}

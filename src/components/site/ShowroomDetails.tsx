import { ArrowUpRight, Clock, MapPin, Phone } from "lucide-react";
import { type Settings, whatsappLink } from "@/lib/site";
import { WhatsAppIcon } from "./Icons";
import { SocialLinks } from "./SocialLinks";

export function ContactActions({
  settings: s,
  message = "Hello, I have a question about your showroom.",
  dark = false,
}: {
  settings: Settings;
  message?: string;
  dark?: boolean;
}) {
  const wa = whatsappLink(s["whatsapp"], message);
  return (
    <div className="flex flex-wrap items-center gap-3">
      {wa && (
        <a href={wa} target="_blank" rel="noreferrer" className="action action-red">
          <WhatsAppIcon />
          WhatsApp
        </a>
      )}
      {s["phone"] && (
        <a
          href={"tel:" + s["phone"]}
          className={
            "action " + (dark ? "action-outline" : "border bg-white text-ink hover:bg-secondary")
          }
        >
          <Phone />
          {s["phone"]}
        </a>
      )}
    </div>
  );
}

export function ShowroomDetails({ settings: s }: { settings: Settings }) {
  const coords = s["maps"]?.match(/q=([-\d.]+),([-\d.]+)/);
  return (
    <div className="space-y-7">
      <div className="flex items-start gap-4">
        <span className="detail-icon">
          <MapPin />
        </span>
        <div>
          <h2 className="race-title text-3xl">Visit the showroom</h2>
          <p className="mt-1 text-muted-foreground">{s["address"]}</p>
          {s["maps"] && (
            <a className="text-link mt-3" href={s["maps"]} target="_blank" rel="noreferrer">
              Get directions
              <ArrowUpRight />
            </a>
          )}
        </div>
      </div>
      {s["hours"] && (
        <div className="flex items-start gap-4 border-t pt-7">
          <span className="detail-icon">
            <Clock />
          </span>
          <div>
            <h2 className="race-title text-3xl">Opening hours</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-7 text-muted-foreground">
              {s["hours"]}
            </p>
          </div>
        </div>
      )}
      {coords && (
        <iframe
          title="Map of the Mansourieh showroom"
          className="aspect-[2/1] w-full rounded-2xl border bg-secondary grayscale transition hover:grayscale-0"
          loading="lazy"
          src={`https://maps.google.com/maps?q=${coords[1]},${coords[2]}&z=16&output=embed`}
        />
      )}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-6">
        <span className="kicker">Follow us</span>
        <SocialLinks settings={s} />
      </div>
    </div>
  );
}

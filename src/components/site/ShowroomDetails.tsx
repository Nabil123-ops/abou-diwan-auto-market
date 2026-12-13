import { useState } from "react";
import { ArrowUpRight, MapPin, Phone } from "lucide-react";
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
  const [mapVisible, showMap] = useState(false);
  const coords = s["maps"]?.match(/q=([-\d.]+),([-\d.]+)/);
  return (
    <div className="page-width section-space grid items-center gap-10 md:grid-cols-[1fr_1.2fr] lg:gap-[7vw]">
      <div>
        <p className="eyeline text-[var(--accent-deep)]">Plan your visit</p>
        <h2 className="display mt-4 text-4xl lg:text-5xl">
          Our <em>showroom</em>
        </h2>
        <p className="mt-5 flex gap-2 items-center text-sm">
          <MapPin size={17} />
          {s["address"]}
        </p>
        {s["maps"] && (
          <a
            className="subtle-link text-[var(--accent-deep)]"
            href={s["maps"]}
            target="_blank"
            rel="noreferrer"
          >
            Get directions <ArrowUpRight size={17} />
          </a>
        )}
        {s["hours"] && (
          <div className="mt-5 border-t py-6">
            <h3 className="mb-3 text-lg font-semibold tracking-tight">Opening hours</h3>
            {s["hours"].split("\n").map((line, i) => {
              const parts = line.split(/:\s+/);
              return (
                <p key={i} className="flex justify-between gap-4 py-1.5 text-sm">
                  <span>{parts.shift()}</span>
                  <span className="text-muted-foreground tabular-nums">{parts.join(": ")}</span>
                </p>
              );
            })}
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-5">
          <span className="text-sm font-semibold">Follow us</span>
          <SocialLinks settings={s} />
        </div>
      </div>
      {coords && mapVisible ? (
        <iframe
          title="Map of the Mansourieh motorcycle showroom"
          className="min-h-72 size-full rounded-md border bg-secondary grayscale transition duration-500 hover:grayscale-0 focus:grayscale-0"
          loading="lazy"
          src={`https://maps.google.com/maps?q=${coords[1]},${coords[2]}&z=16&output=embed`}
        />
      ) : (
        <div className="relative isolate grid min-h-72 size-full place-items-center overflow-hidden rounded-md bg-ink">
          <img
            className="absolute inset-0 -z-10 size-full object-cover opacity-65"
            loading="lazy"
            src="/showroom/used-motorcycles.webp"
            alt="Classic motorcycle in the showroom"
          />
          {coords && (
            <button
              type="button"
              className="action action-red rounded-sm"
              onClick={() => showMap(true)}
            >
              <MapPin />
              Show interactive map
            </button>
          )}
        </div>
      )}
    </div>
  );
}

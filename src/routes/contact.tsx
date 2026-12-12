import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Clock, MapPin, Phone } from "lucide-react";
import { settingsQuery } from "@/lib/site";
import { PageHero } from "@/components/site/PageHero";
import { SocialLinks } from "@/components/site/SocialLinks";
import { InquiryForm } from "@/components/site/InquiryForm";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact us — Ets. Joseph Abou Diwan" },
      {
        name: "description",
        content: "Call, WhatsApp or visit Ets. Joseph Abou Diwan in Mansourieh, Lebanon.",
      },
      { property: "og:title", content: "Contact us — Ets. Joseph Abou Diwan" },
      {
        property: "og:description",
        content: "Call, WhatsApp or visit Ets. Joseph Abou Diwan in Mansourieh, Lebanon.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(settingsQuery()),
  component: Contact,
});

function Contact() {
  const { data: s } = useSuspenseQuery(settingsQuery());
  const coords = (s["maps"] ?? "").match(/q=([-\d.]+),([-\d.]+)/);
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Let's talk bikes"
        text="Message us, call, or stop by the showroom."
      />
      <div className="page-width grid gap-12 py-16 lg:grid-cols-2">
        <div className="space-y-8">
          <div className="flex gap-4">
            <MapPin className="h-6 w-6 shrink-0 text-accent" />
            <div>
              <p className="font-display text-xl">Showroom</p>
              <p className="text-muted-foreground">{s["address"]}</p>
              {s["maps"] && (
                <a className="underline" href={s["maps"]} target="_blank" rel="noreferrer">
                  Open in Google Maps
                </a>
              )}
            </div>
          </div>
          <div className="flex gap-4">
            <Clock className="h-6 w-6 shrink-0 text-accent" />
            <div>
              <p className="font-display text-xl">Opening hours</p>
              <p className="whitespace-pre-line text-muted-foreground">{s["hours"]}</p>
            </div>
          </div>
          {s["phone"] && (
            <div className="flex gap-4">
              <Phone className="h-6 w-6 shrink-0 text-accent" />
              <div>
                <p className="font-display text-xl">Phone & WhatsApp</p>
                <a href={`tel:${s["phone"]}`} className="text-muted-foreground underline">
                  {s["phone"]}
                </a>
              </div>
            </div>
          )}
          <SocialLinks settings={s} />
          {coords && (
            <iframe
              title="Map"
              className="aspect-video w-full rounded-xl border border-border grayscale"
              loading="lazy"
              src={`https://maps.google.com/maps?q=${coords[1]},${coords[2]}&z=16&output=embed`}
            />
          )}
        </div>
        <InquiryForm kind="contact" submitLabel="Send message" />
      </div>
    </>
  );
}

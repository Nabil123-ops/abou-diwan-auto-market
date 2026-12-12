import { createFileRoute } from "@tanstack/react-router";
import { Gauge, Wrench, Disc3, CircleDot, Zap } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { InquiryForm } from "@/components/site/InquiryForm";

const SERVICES = [
  { Icon: Gauge, t: "Diagnostics", d: "Full electronic and mechanical check-up." },
  { Icon: Wrench, t: "Routine maintenance", d: "Oil, filters, chain, valves and tune-ups." },
  { Icon: Disc3, t: "Brakes", d: "Pads, discs, fluid and caliper service." },
  { Icon: CircleDot, t: "Tires", d: "Fitting, balancing and puncture repair." },
  { Icon: Zap, t: "Electrical", d: "Batteries, wiring, lights and starters." },
];

export const Route = createFileRoute("/repairs")({
  head: () => ({
    meta: [
      { title: "Motorcycle repairs — Ets. Joseph Abou Diwan" },
      {
        name: "description",
        content:
          "Book diagnostics, maintenance, brakes, tires and electrical repairs at our workshop.",
      },
      { property: "og:title", content: "Motorcycle repairs — Ets. Joseph Abou Diwan" },
      {
        property: "og:description",
        content:
          "Book diagnostics, maintenance, brakes, tires and electrical repairs at our workshop.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <>
      <PageHero
        eyebrow="Workshop"
        title="Repairs & service"
        text="Experienced mechanics, genuine parts and honest advice."
        image="/showroom/service.webp"
      />
      <section className="page-width py-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {SERVICES.map(({ Icon, t, d }) => (
            <div key={t} className="rounded-xl border border-border bg-card p-6 shadow-sm">
              <Icon className="h-8 w-8 text-accent" />
              <h3 className="mt-4 font-display text-xl">{t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </section>
      <div className="mx-auto max-w-3xl px-6 pb-20">
        <h2 className="mb-6 race-title text-4xl">Book a repair</h2>
        <InquiryForm
          kind="repair"
          submitLabel="Request appointment"
          messageLabel="Describe the issue"
          extra={[
            { name: "service", label: "Service", options: SERVICES.map((s) => s.t) },
            { name: "date", label: "Preferred date", type: "date" },
            { name: "make", label: "Make" },
            { name: "model", label: "Model & year" },
          ]}
        />
      </div>
    </>
  ),
});

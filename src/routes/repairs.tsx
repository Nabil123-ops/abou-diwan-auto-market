import { useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { settingsQuery } from "@/lib/site";
import { ContactActions } from "@/components/site/ShowroomDetails";
import { pageHead } from "@/lib/seo";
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
  head: ({ loaderData }) => pageHead("/repairs", loaderData),
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(settingsQuery()),
  component: Repairs,
});
function Repairs() {
  const { data: s } = useSuspenseQuery(settingsQuery());
  const [service, setService] = useState("Diagnostics");
  return (
    <>
      <PageHero
        eyebrow="Workshop"
        title="Repairs & service"
        text="Book motorcycle maintenance, diagnostics or repairs at our workshop in Mansourieh, Lebanon."
        image="/showroom/service.webp"
      />
      <section className="service-layout page-width">
        <aside>
          <p className="kicker">
            <span className="slashes" />
            Workshop services
          </p>
          <h2 className="race-title mt-4 text-4xl sm:text-5xl">Choose a service</h2>
          <div className="my-7 space-y-2">
            {SERVICES.map(({ Icon, t, d }) => (
              <button
                type="button"
                key={t}
                aria-pressed={service === t}
                className="flex w-full items-center gap-4 rounded-xl border bg-white p-4 text-left transition hover:border-accent aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
                onClick={() => {
                  setService(t);
                  if (window.innerWidth < 1024)
                    document.getElementById("appointment")?.scrollIntoView();
                }}
              >
                <Icon className="size-6 shrink-0 text-accent" />
                <span>
                  <strong className="block">{t}</strong>
                  <span className="mt-1 block text-sm opacity-75">{d}</span>
                </span>
              </button>
            ))}
          </div>
          <ContactActions
            settings={s}
            message={"Hello, I’d like to ask about " + service.toLowerCase() + " for my bike."}
          />
        </aside>
        <div id="appointment" className="raised-form">
          <InquiryForm
            kind="repair"
            header={
              <>
                <h2 className="race-title text-4xl">Book a repair</h2>
                <p className="text-sm text-muted-foreground">
                  Choose a preferred date. Our team will contact you to confirm the appointment.
                </p>
              </>
            }
            submitLabel="Request appointment"
            messageLabel="Describe the issue"
            extra={[
              {
                name: "service",
                label: "Service",
                options: SERVICES.map((s) => s.t),
                value: service,
                onChange: setService,
              },
              { name: "date", label: "Preferred date", type: "date" },
              { name: "make", label: "Make" },
              { name: "model", label: "Model & year" },
            ]}
          />
        </div>
      </section>
    </>
  );
}

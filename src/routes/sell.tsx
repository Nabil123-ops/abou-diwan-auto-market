import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site/PageHero";
import { InquiryForm } from "@/components/site/InquiryForm";

export const Route = createFileRoute("/sell")({
  head: () => ({
    meta: [
      { title: "Sell your motorcycle — Ets. Joseph Abou Diwan" },
      {
        name: "description",
        content: "Get a fair, fast offer for your motorcycle from Ets. Joseph Abou Diwan.",
      },
      { property: "og:title", content: "Sell your motorcycle — Ets. Joseph Abou Diwan" },
      {
        property: "og:description",
        content: "Get a fair, fast offer for your motorcycle from Ets. Joseph Abou Diwan.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <>
      <PageHero
        eyebrow="We buy"
        title="Sell your motorcycle"
        text="Tell us about your bike and we'll come back with a fair offer — usually the same day."
        image="/showroom/lineup.webp"
      />
      <div className="mx-auto max-w-3xl px-6 py-16">
        <InquiryForm
          kind="offer"
          submitLabel="Request an offer"
          messageLabel="Condition notes (scratches, service history, modifications)"
          extra={[
            { name: "make", label: "Make", required: true },
            { name: "model", label: "Model", required: true },
            { name: "year", label: "Year", type: "number", required: true },
            { name: "mileage", label: "Mileage (km)", type: "number" },
            {
              name: "condition",
              label: "Condition",
              options: ["Excellent", "Good", "Fair", "Needs work"],
            },
            { name: "asking", label: "Asking price (USD)", type: "number" },
          ]}
        />
        <p className="mt-4 text-center text-sm text-muted-foreground">
          Have photos? Send them to us on WhatsApp after submitting.
        </p>
      </div>
    </>
  ),
});

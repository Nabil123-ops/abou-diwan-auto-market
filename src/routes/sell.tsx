import { useSuspenseQuery } from "@tanstack/react-query";
import { settingsQuery } from "@/lib/site";
import { ContactActions } from "@/components/site/ShowroomDetails";
import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site/PageHero";
import { InquiryForm } from "@/components/site/InquiryForm";

export const Route = createFileRoute("/sell")({
  head: ({ loaderData }) => pageHead("/sell", loaderData),
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(settingsQuery()),
  component: Sell,
});
function Sell() {
  const { data: s } = useSuspenseQuery(settingsQuery());
  return (
    <>
      <PageHero
        eyebrow="Sell or trade in"
        title="Sell your motorcycle"
        text="Selling a motorcycle in Lebanon? Start with a few details and our Mansourieh team will contact you about an offer."
        image="/showroom/lineup.webp"
      >
        <a className="action action-red mt-6 lg:hidden" href="#offer">
          Request an offer ↓
        </a>
      </PageHero>
      <section className="service-layout page-width">
        <aside>
          <p className="kicker">
            <span className="slashes" />
            How it works
          </p>
          <h2 className="race-title mt-4 text-4xl sm:text-5xl">From details to offer</h2>
          <ol className="my-6 divide-y">
            {[
              [
                "Tell us about your bike",
                "Include the make, model, year and any service history or modifications.",
              ],
              [
                "Share photos",
                "Send both sides of the bike, the odometer and any visible damage on WhatsApp.",
              ],
              [
                "Arrange an inspection",
                "Our team will get in touch to discuss the bike and a visit to our Mansourieh showroom.",
              ],
            ].map(([title, body], i) => (
              <li className="flex gap-5 py-5" key={title}>
                <span className="race-title text-3xl text-accent">0{i + 1}</span>
                <div>
                  <h3 className="font-bold">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{body}</p>
                </div>
              </li>
            ))}
          </ol>
          <ContactActions
            settings={s}
            message="Hello, I’d like to send photos of my bike for an offer."
          />
        </aside>
        <div id="offer" className="raised-form">
          <InquiryForm
            kind="offer"
            header={<h2 className="race-title text-4xl">Request an offer</h2>}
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
        </div>
      </section>
    </>
  );
}

import { pageHead } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";
import { settingsQuery } from "@/lib/site";
import { PageHero } from "@/components/site/PageHero";
import { ContactActions, ShowroomDetails } from "@/components/site/ShowroomDetails";
import { InquiryForm } from "@/components/site/InquiryForm";

export const Route = createFileRoute("/contact")({
  head: ({ loaderData }) => pageHead("/contact", loaderData),
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(settingsQuery()),
  component: Contact,
});

function Contact() {
  const { data: s } = useSuspenseQuery(settingsQuery());
  return (
    <>
      <PageHero
        eyebrow="Mansourieh · Lebanon"
        title="Let’s talk bikes"
        text="Ask about a listing, arrange a viewing or speak directly with the workshop."
      >
        <div className="mt-7">
          <ContactActions settings={s} dark />
        </div>
      </PageHero>
      <section className="service-layout page-width">
        <div className="order-last lg:order-first">
          <ShowroomDetails settings={s} />
        </div>
        <div className="raised-form">
          <InquiryForm
            kind="contact"
            submitLabel="Send message"
            messageLabel="How can we help?"
            header={<h2 className="race-title text-4xl">Send a message</h2>}
          />
        </div>
      </section>
      <div className="bg-secondary">
        <div className="page-width grid divide-y py-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {(
            [
              { to: "/inventory", label: "Browse inventory" },
              { to: "/sell", label: "Sell your bike" },
              { to: "/repairs", label: "Book a repair" },
            ] as const
          ).map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className="group flex items-center justify-between gap-3 py-6 sm:px-6"
            >
              <span className="race-title text-2xl lg:text-3xl">{label}</span>
              <ArrowUpRight className="text-accent transition-transform group-hover:translate-x-1" />
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}

import { pageHead } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowUpRight, Phone } from "lucide-react";
import { settingsQuery, whatsappLink } from "@/lib/site";
import { ShowroomDetails } from "@/components/site/ShowroomDetails";
import { WhatsAppIcon } from "@/components/site/Icons";
import { InquiryForm } from "@/components/site/InquiryForm";

export const Route = createFileRoute("/contact")({
  head: ({ loaderData }) => pageHead("/contact", loaderData),
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(settingsQuery()),
  component: Contact,
});

function Contact() {
  const { data: s } = useSuspenseQuery(settingsQuery());
  const chat = whatsappLink(
    s["whatsapp"],
    "Hello Ets. Joseph Abou Diwan, I’d like to visit the showroom.",
  );
  return (
    <div className="showroom-page">
      <section className="dark-feature contact-feature">
        <img className="feature-image" src="/showroom/lineup.webp" fetchPriority="high" alt="" />
        <div className="page-width grid items-center gap-10 py-12 lg:grid-cols-2 lg:gap-[7vw] lg:py-[5vw]">
          <div className="animate-fade-up">
            <p className="eyeline">Contact · Mansourieh, Lebanon</p>
            <h1 className="display feature-title">
              Let’s talk <em className="lg:block">motorcycles.</em>
            </h1>
            <p className="feature-copy">
              Ask about a bike you’ve seen, plan a visit to the showroom or speak with our workshop
              team.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              {chat && (
                <a
                  href={chat}
                  target="_blank"
                  rel="noreferrer"
                  className="action action-red rounded-sm"
                >
                  <WhatsAppIcon />
                  WhatsApp
                </a>
              )}
              {s["phone"] && (
                <a href={"tel:" + s["phone"]} className="subtle-link">
                  <Phone size={16} />
                  {s["phone"]}
                </a>
              )}
            </div>
            <a className="subtle-link mt-4 text-[var(--accent-bright)] lg:mt-12" href="#visit">
              Hours & directions <ArrowDown size={16} />
            </a>
          </div>
          <div className="contact-form text-foreground">
            <InquiryForm
              kind="contact"
              submitLabel="Send message"
              messageLabel="How can we help?"
              header={
                <h2 className="display text-3xl sm:text-4xl">
                  Send a <em>message</em>
                </h2>
              }
            />
          </div>
        </div>
      </section>
      <section id="visit" className="bg-[var(--paper)]">
        <ShowroomDetails settings={s} />
      </section>
      <nav
        aria-label="Showroom services"
        className="page-width grid divide-y py-6 sm:grid-cols-3 sm:divide-x sm:divide-y-0"
      >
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
            className="group flex items-center justify-between gap-3 py-5 sm:px-5"
          >
            <span className="text-lg font-medium tracking-tight lg:text-2xl">{label}</span>
            <ArrowUpRight className="size-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
          </Link>
        ))}
      </nav>
    </div>
  );
}

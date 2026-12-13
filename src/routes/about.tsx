import { pageHead } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";
import { settingsQuery } from "@/lib/site";

export const Route = createFileRoute("/about")({
  head: ({ loaderData }) => pageHead("/about", loaderData),
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(settingsQuery()),
  component: About,
});
function About() {
  const { data: s } = useSuspenseQuery(settingsQuery());
  return (
    <div className="showroom-page">
      <section className="dark-feature story-feature">
        <img
          className="feature-image"
          src="/showroom/lineup.webp"
          alt="A row of classic and modern motorcycles"
          fetchPriority="high"
        />
        <div className="page-width animate-fade-up">
          <p className="eyeline">About us · Mansourieh, Lebanon</p>
          <h1 className="display feature-title">
            Ets. Joseph <em className="block">Abou Diwan</em>
          </h1>
          <p className="feature-copy">
            A motorcycle showroom and workshop in Mansourieh, serving riders across Lebanon since
            2006.
          </p>
          <Link to="/contact" className="action action-red rounded-sm mt-8">
            Plan a visit <ArrowUpRight />
          </Link>
        </div>
      </section>
      <section className="bg-[var(--paper)]">
        <div className="page-width section-space grid items-center gap-10 md:grid-cols-2 lg:gap-[8vw]">
          <div className="relative order-last md:order-first">
            <img
              className="aspect-[5/4] w-full rounded-sm object-cover lg:aspect-[6/5]"
              src="/showroom/workshop.webp"
              alt="A mechanic working on a motorcycle engine"
              loading="lazy"
            />
          </div>
          <div>
            <p className="eyeline text-[var(--accent-deep)]">Our story</p>
            <h2 className="display mt-5 text-5xl lg:text-6xl">
              Since <em>2006</em>
            </h2>
            <p className="mt-6 whitespace-pre-line leading-7 text-muted-foreground">{s["about"]}</p>
            <p className="mt-4 whitespace-pre-line leading-7 text-muted-foreground">
              {s["story"] ||
                "If you’re choosing a bike, tell us where you ride most. A daily trip through Beirut traffic calls for different things than a weekend ride in the mountains. We’ll help you compare the bikes in the showroom, from seat height to engine size."}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-7">
              <Link to="/contact" className="subtle-link">
                Contact our team <ArrowUpRight size={17} />
              </Link>
              {s["maps"] && (
                <a
                  href={s["maps"]}
                  className="subtle-link text-[var(--accent-deep)]"
                  target="_blank"
                  rel="noreferrer"
                >
                  Get directions <ArrowUpRight size={17} />
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
      <section className="page-width section-space">
        <h2 className="display mb-9 text-4xl sm:text-5xl">
          Inside the <em>showroom</em>
        </h2>
        <div className="grid gap-7 sm:grid-cols-3">
          {(
            [
              {
                to: "/inventory",
                title: "Find a motorcycle",
                image: "new-motorcycles",
                text: "Compare new and used bikes by make, mileage and price. Save your favorites before you visit.",
              },
              {
                to: "/sell",
                title: "Sell or trade in",
                image: "used-motorcycles",
                text: "Share your motorcycle’s details and condition to request an offer or discuss a trade-in.",
              },
              {
                to: "/repairs",
                title: "Service & repairs",
                image: "service",
                text: "Choose a service and a preferred date. Our workshop will contact you to confirm your appointment.",
              },
            ] as const
          ).map(({ to, title, image, text }) => (
            <Link key={to} to={to} className="group">
              <div className="overflow-hidden rounded-sm">
                <img
                  src={`/showroom/${image}.webp`}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover object-right transition-transform duration-700 group-hover:scale-105"
                  alt=""
                />
              </div>
              <h3 className="mt-5 flex items-center justify-between gap-2 text-xl font-medium tracking-tight lg:text-2xl">
                {title}
                <ArrowUpRight className="size-5 shrink-0" />
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

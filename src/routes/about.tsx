import { pageHead } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";
import { settingsQuery } from "@/lib/site";
import { PageHero } from "@/components/site/PageHero";

export const Route = createFileRoute("/about")({
  head: ({ loaderData }) => pageHead("/about", loaderData),
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(settingsQuery()),
  component: About,
});
function About() {
  const { data: s } = useSuspenseQuery(settingsQuery());
  return (
    <>
      <PageHero
        eyebrow="Our story · Mansourieh"
        title="Since 2006"
        text="Motorcycle sales, trade-ins and workshop service for riders across Lebanon."
      />
      <section className="page-width section-space grid items-center gap-10 md:grid-cols-2 lg:gap-20">
        <div className="relative">
          <img
            className="aspect-[5/4] w-full rounded-2xl object-cover"
            src="/showroom/workshop.webp"
            alt="Motorcycle engine service"
          />
          <span className="race-title absolute bottom-4 left-4 rounded-lg bg-white px-5 py-2 text-2xl">
            Mansourieh <span className="text-accent">/</span> Lebanon
          </span>
        </div>
        <div>
          <p className="kicker">
            <span className="slashes" />
            Showroom & workshop
          </p>
          <h2 className="race-title mt-5 text-5xl lg:text-6xl">Ets. Joseph Abou Diwan</h2>
          <p className="mt-6 whitespace-pre-line leading-relaxed text-muted-foreground">
            {s["about"]}
          </p>
          {s["story"] && (
            <p className="mt-4 whitespace-pre-line leading-relaxed text-muted-foreground">
              {s["story"]}
            </p>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Link to="/contact" className="action action-red">
              Visit us
              <ArrowUpRight />
            </Link>
            {s["maps"] && (
              <a href={s["maps"]} className="text-link" target="_blank" rel="noreferrer">
                Directions
                <ArrowUpRight />
              </a>
            )}
          </div>
        </div>
      </section>
      <section className="bg-ink text-white">
        <div className="page-width section-space grid gap-4 sm:grid-cols-3">
          {(
            [
              { to: "/inventory", title: "Find a bike", image: "new-motorcycles" },
              { to: "/sell", title: "Sell your bike", image: "used-motorcycles" },
              { to: "/repairs", title: "Service & repairs", image: "spare-parts" },
            ] as const
          ).map(({ to, title, image }) => (
            <Link
              key={to}
              to={to}
              className="group relative isolate flex aspect-[2/1] items-end justify-between overflow-hidden rounded-xl p-6 sm:aspect-square"
            >
              <img
                src={`/showroom/${image}.webp`}
                loading="lazy"
                className="absolute inset-0 -z-20 size-full object-cover transition-transform duration-500 group-hover:scale-105"
                alt=""
              />
              <span className="absolute inset-0 -z-10 bg-linear-to-t from-black via-black/25 to-transparent" />
              <h3 className="race-title text-3xl">{title}</h3>
              <ArrowUpRight />
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

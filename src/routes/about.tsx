import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { settingsQuery } from "@/lib/site";
import { PageHero } from "@/components/site/PageHero";
import { Logo } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About us — Since 2006 — Ets. Joseph Abou Diwan" },
      {
        name: "description",
        content: "The story of Ets. Joseph Abou Diwan, helping riders in Lebanon since 2006.",
      },
      { property: "og:title", content: "About us — Since 2006 — Ets. Joseph Abou Diwan" },
      {
        property: "og:description",
        content: "The story of Ets. Joseph Abou Diwan, helping riders in Lebanon since 2006.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(settingsQuery()),
  component: About,
});

function About() {
  const { data: s } = useSuspenseQuery(settingsQuery());
  return (
    <>
      <PageHero eyebrow="About us" title="Since 2006" image="/showroom/lineup.webp" />
      <section className="page-width grid items-center gap-12 py-20 md:grid-cols-[1fr_2fr]">
        <Logo className="mx-auto w-56 sm:w-72" />
        <div>
          <p className="whitespace-pre-line text-xl leading-relaxed">{s["about"]}</p>
          {s["story"] && (
            <p className="mt-6 whitespace-pre-line leading-relaxed text-muted-foreground">
              {s["story"]}
            </p>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            {s["maps"] && (
              <Button asChild size="lg" className="h-12 font-display tracking-widest">
                <a href={s["maps"]} target="_blank" rel="noreferrer">
                  Directions
                </a>
              </Button>
            )}
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 font-display tracking-widest"
            >
              <Link to="/contact">Contact</Link>
            </Button>
          </div>
        </div>
      </section>
      <section className="page-width grid gap-4 pb-20 md:grid-cols-2">
        <img
          src="/showroom/lineup.webp"
          alt="Showroom"
          loading="lazy"
          className="aspect-[4/3] w-full rounded-xl object-cover object-right"
        />
        <img
          src="/showroom/service.webp"
          alt="Workshop"
          loading="lazy"
          className="aspect-[4/3] w-full rounded-xl object-cover object-right"
        />
      </section>
    </>
  );
}

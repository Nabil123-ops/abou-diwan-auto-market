import type { ReactNode } from "react";

export function PageHero({
  eyebrow,
  title,
  text,
  image = "/showroom/lineup.webp",
  children,
}: {
  eyebrow: string;
  title: string;
  text?: string;
  image?: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-ink py-12 text-white lg:py-18">
      <img
        src={image}
        alt=""
        className="absolute inset-0 -z-10 size-full object-cover object-[75%_center] opacity-65"
      />
      <div className="absolute inset-0 -z-10 bg-hero-fade" />
      <div className="page-width animate-fade-up">
        <p className="kicker">
          <span className="slashes" />
          {eyebrow}
        </p>
        <h1 className="race-title mt-4 max-w-3xl text-5xl sm:text-7xl">
          {title}
          <span className="text-accent">.</span>
        </h1>
        {text && <p className="mt-4 max-w-xl leading-relaxed text-white/80 sm:text-lg">{text}</p>}
        {children}
      </div>
    </section>
  );
}

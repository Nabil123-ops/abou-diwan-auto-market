import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";

const slides = [
  {
    image: "sport",
    top: "Find your next",
    bottom: "Motorcycle",
    text: "New and used motorcycles, ATVs, accessories and expert repairs in Mansourieh, Lebanon.",
    action: "Explore inventory",
    to: "/inventory",
  },
  {
    image: "lineup",
    top: "Sell your",
    bottom: "Motorcycle",
    text: "Tell us about your bike, its mileage and condition. Our team will get back to you with an offer.",
    action: "Request an offer",
    to: "/sell",
  },
  {
    image: "service",
    top: "Service &",
    bottom: "Repairs",
    text: "From routine maintenance to electrical diagnostics, book a visit to our Mansourieh workshop.",
    action: "Book a repair",
    to: "/repairs",
  },
] as const;

export function ShowroomHero({ title }: { title: string | undefined }) {
  const [index, setIndex] = useState(0);
  const slide = slides[index]!;
  const customTitle =
    index === 0 && title?.trim() && title.trim().toLowerCase() !== "find your next motorcycle.";
  function step(offset: number) {
    setIndex((i) => (i + offset + slides.length) % slides.length);
  }
  return (
    <section
      aria-label="Showroom highlights"
      aria-roledescription="carousel"
      className="showcase relative isolate overflow-hidden bg-ink text-white"
    >
      <div className="hero-art" key={slide.image}>
        <img
          src={`/showroom/${slide.image}.webp`}
          alt=""
          fetchPriority="high"
          className="size-full object-cover"
        />
      </div>
      <div className="page-width relative flex flex-col">
        <div className="hero-body flex flex-1 flex-col justify-center">
          <p className="kicker">
            <span className="slashes" />
            Since 2006 <span className="size-1 rounded-full bg-white/55" /> Mansourieh, Lebanon
          </p>
          <div aria-live="polite" aria-atomic="true">
            <div className="animate-fade-up" key={slide.to}>
              <h1 className="race-title hero-heading">
                {customTitle ? (
                  title
                ) : (
                  <>
                    {slide.top}
                    <br />
                    <span>{slide.bottom}</span>
                    <b className="text-accent">.</b>
                  </>
                )}
              </h1>
              <p className="hero-description">{slide.text}</p>
            </div>
          </div>
          <div className="mt-7 flex flex-wrap gap-3 lg:mt-9">
            <Link to={slide.to} className="action action-red">
              {slide.action}
              <ArrowRight />
            </Link>
            <Link to={index === 0 ? "/sell" : "/contact"} className="action action-outline">
              {index === 0 ? "Sell your bike" : "Contact us"}
              <ArrowUpRight />
            </Link>
          </div>
        </div>
        <div className="hero-controls flex items-center justify-between">
          <div className="flex items-center gap-4 text-xs font-semibold tabular-nums">
            <span>0{index + 1}</span>
            <div className="flex w-28 items-center gap-1 sm:w-40">
              {slides.map((s, i) => (
                <button
                  key={s.to}
                  aria-label={s.action}
                  aria-pressed={index === i}
                  onClick={() => setIndex(i)}
                  className="group flex h-11 flex-1 items-center"
                >
                  <span
                    className={`h-0.5 w-full transition-colors ${index === i ? "bg-accent" : "bg-white/35 group-hover:bg-white"}`}
                  />
                </button>
              ))}
            </div>
            <span className="text-ink-muted">0{slides.length}</span>
          </div>
          <a
            href="#categories"
            className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-2 text-[10px] font-semibold tracking-[.2em] text-white/80 uppercase hover:text-white md:flex"
          >
            <ArrowDown size={14} />
            Scroll to explore
          </a>
          <div className="flex gap-2">
            <button
              className="circle-control"
              onClick={() => step(-1)}
              aria-label="Previous highlight"
            >
              <ArrowLeft />
            </button>
            <button className="circle-control" onClick={() => step(1)} aria-label="Next highlight">
              <ArrowRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

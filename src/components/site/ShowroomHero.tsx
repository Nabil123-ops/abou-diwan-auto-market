import { Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";

const slides = [
  {
    image: "sport",
    label: "Showroom",
    top: "ETS Joseph",
    bottom: "Abou Diwan",
    text: "Find your next motorcycle at the showroom in Mansourieh, Lebanon. Explore new and used bikes, compare models and arrange a viewing.",
    action: "Browse inventory",
    to: "/inventory",
  },
  {
    image: "lineup",
    label: "Trade-in",
    top: "Sell your",
    bottom: "motorcycle.",
    text: "Considering a trade-in or a direct sale? Send us your bike’s year, mileage and condition to start the conversation.",
    action: "Request an offer",
    to: "/sell",
  },
  {
    image: "service",
    label: "Workshop",
    top: "Motorcycle",
    bottom: "service & repair.",
    text: "Tell our Mansourieh workshop what your bike needs, from an oil change to electrical diagnostics.",
    action: "Book a repair",
    to: "/repairs",
  },
] as const;

export function ShowroomHero({ title }: { title: string | undefined }) {
  const [index, setIndex] = useState(0);
  const start = useRef<number | null>(null);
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
      className="showcase relative isolate touch-pan-y touch-pinch-zoom overflow-hidden bg-ink text-white"
      onPointerDown={(e) => {
        if (e.pointerType === "touch") start.current = e.clientX;
      }}
      onPointerCancel={() => {
        start.current = null;
      }}
      onPointerUp={(e) => {
        if (start.current !== null && Math.abs(e.clientX - start.current) > 55)
          step(e.clientX < start.current ? 1 : -1);
        start.current = null;
      }}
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
          <p className="eyeline">
            {customTitle && (
              <>
                ETS Joseph Abou Diwan <span aria-hidden="true">/</span>{" "}
              </>
            )}
            Mansourieh, Lebanon <span aria-hidden="true">/</span> Est. 2006
          </p>
          <div aria-live="polite" aria-atomic="true">
            <div className="animate-fade-up" key={slide.to}>
              <h1 className="hero-heading display">
                {customTitle ? (
                  title
                ) : (
                  <>
                    {slide.top} <em className="block">{slide.bottom}</em>
                  </>
                )}
              </h1>
              <p className="hero-description">{slide.text}</p>
            </div>
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-6 lg:mt-9 lg:gap-9">
            <Link to={slide.to} className="action action-red rounded-sm">
              {slide.action}
              <ArrowRight />
            </Link>
            <Link to={index === 0 ? "/sell" : "/contact"} className="subtle-link">
              {index === 0 ? "Sell your bike" : "Contact us"}
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
        <div className="hero-controls flex items-center justify-between">
          <div className="chapters">
            {slides.map((s, i) => (
              <button key={s.to} aria-pressed={index === i} onClick={() => setIndex(i)}>
                <span aria-hidden="true">0{i + 1}</span>
                {s.label}
              </button>
            ))}
          </div>
          <div className="flex gap-2 sm:gap-3">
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

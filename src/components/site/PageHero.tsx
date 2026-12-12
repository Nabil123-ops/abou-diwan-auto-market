export function PageHero({ eyebrow, title, text, image }: { eyebrow: string; title: string; text?: string; image?: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-ink py-20 text-ink-foreground sm:py-28">
      {image && <img src={image} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-40" />}
      <div className="absolute inset-0 -z-10 bg-hero-fade" />
      <div className="mx-auto max-w-7xl px-6">
        <p className="font-display text-sm tracking-[0.4em] text-ink-muted">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl font-display text-5xl font-bold sm:text-7xl">{title}</h1>
        {text && <p className="mt-6 max-w-xl text-lg text-ink-muted">{text}</p>}
      </div>
    </section>
  );
}

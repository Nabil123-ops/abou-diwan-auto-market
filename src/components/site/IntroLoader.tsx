import { useState, useEffect } from "react";
import { Logo } from "./Logo";

export function IntroLoader() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const dismiss = () => setVisible(false);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dismiss();
      return;
    }
    const timeout = window.setTimeout(dismiss, 1300);
    window.addEventListener("keydown", dismiss, { once: true });
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("keydown", dismiss);
    };
  }, []);
  if (!visible) return null;
  return (
    <button
      type="button"
      aria-label="Skip intro"
      onClick={() => setVisible(false)}
      className="intro-screen fixed inset-0 z-50 flex w-full flex-col items-center justify-center bg-ink text-white"
    >
      <img
        src="/showroom/sport.webp"
        className="absolute inset-0 size-full object-cover object-[80%_center] opacity-15"
        alt=""
      />
      <div className="relative grid w-64 place-items-center sm:w-80">
        <svg viewBox="0 0 240 186" className="w-full" aria-hidden="true">
          {Array.from({ length: 61 }, (_, i) => (
            <path
              key={i}
              d={i % 5 === 0 ? "M120 10 V28" : "M120 10 V18"}
              transform={`rotate(${i * 4 - 120} 120 120)`}
              stroke={i >= 50 ? "var(--accent)" : "currentColor"}
              strokeOpacity={i % 5 === 0 ? 1 : 0.55}
              strokeWidth={i % 5 === 0 ? 3 : 1}
            />
          ))}
          {Array.from({ length: 13 }, (_, i) => {
            const angle = ((i - 6) * Math.PI) / 9;
            return (
              <text
                key={i}
                x={120 + 77 * Math.sin(angle)}
                y={124 - 77 * Math.cos(angle)}
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill={i >= 10 ? "var(--accent)" : "white"}
              >
                {i}
              </text>
            );
          })}
          <path d="M116 120 L120 11 L124 120 Z" fill="var(--accent)" className="intro-needle" />
        </svg>
        <Logo className="absolute top-[64.5%] w-[22%] -translate-y-1/2" />
        <span className="absolute bottom-1 text-[10px] font-bold tracking-widest text-ink-muted">
          RPM × 1000
        </span>
      </div>
      <span className="race-title relative mt-6 text-3xl sm:text-4xl">
        Ets. Joseph Abou Diwan<span className="text-accent">.</span>
      </span>
      <span className="mt-6 flex items-center gap-3 text-[10px] font-semibold tracking-[.3em] uppercase">
        <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-accent" />
        Loading
      </span>
      <span className="absolute right-7 bottom-7 text-xs font-semibold tracking-widest uppercase">
        Skip →
      </span>
    </button>
  );
}

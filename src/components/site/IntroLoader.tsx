import { useEffect, useState } from "react";
import { Logo } from "./Logo";

/** Plays once per session: headlight on, tachometer sweeps the redline, logo reveals. */
export function IntroLoader() {
  const [show, setShow] = useState(false);
  const [rpm, setRpm] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("intro-seen")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    sessionStorage.setItem("intro-seen", "1");
    setShow(true);
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min((t - start) / 1400, 1);
      const v = p < 0.55 ? p / 0.55 : 1 - (p - 0.55) / 0.45;
      setRpm(Math.round(Math.max(0, v) * 13000));
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        setLeaving(true);
        setTimeout(() => setShow(false), 450);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (!show) return null;
  const angle = -120 + (rpm / 13000) * 240;
  const red = rpm > 10500;
  const ticks = Array.from({ length: 14 }, (_, i) => i);

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink text-ink-foreground transition-opacity duration-500 ${leaving ? "opacity-0" : "opacity-100"}`}
      role="dialog"
      aria-label="Loading"
    >
      <div className="pointer-events-none absolute left-1/2 top-[18%] h-40 w-40 -translate-x-1/2 rounded-full bg-ink-foreground/30 blur-3xl [animation:headlight_1.4s_ease-out_both]" />
      <svg viewBox="0 0 200 200" className="relative w-64 sm:w-80" aria-hidden>
        <circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="2" />
        <path d="M 100 100 m -79.7 46 A 92 92 0 1 1 179.7 146" fill="none" stroke="currentColor" strokeOpacity="0.08" strokeWidth="10" />
        {ticks.map((i) => {
          const a = ((-120 + (i / 13) * 240 - 90) * Math.PI) / 180;
          const r1 = 80, r2 = i % 1 === 0 ? 68 : 74;
          const isRed = i >= 11;
          return (
            <g key={i}>
              <line x1={100 + r1 * Math.cos(a)} y1={100 + r1 * Math.sin(a)} x2={100 + r2 * Math.cos(a)} y2={100 + r2 * Math.sin(a)} stroke={isRed ? "var(--accent)" : "currentColor"} strokeWidth="2.5" />
              <text x={100 + 58 * Math.cos(a)} y={100 + 58 * Math.sin(a) + 4} textAnchor="middle" fontSize="9" fill={isRed ? "var(--accent)" : "currentColor"} opacity="0.8" fontFamily="var(--font-display)">{i}</text>
            </g>
          );
        })}
        <g style={{ transform: `rotate(${angle}deg)`, transformOrigin: "100px 100px" }}>
          <line x1="100" y1="112" x2="100" y2="28" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" />
        </g>
        <circle cx="100" cy="100" r="7" fill="currentColor" />
        <text x="100" y="140" textAnchor="middle" fontSize="16" fill={red ? "var(--accent)" : "currentColor"} fontFamily="var(--font-display)">{rpm.toLocaleString()}</text>
        <text x="100" y="153" textAnchor="middle" fontSize="7" fill="currentColor" opacity="0.5" letterSpacing="2">RPM ×1000</text>
      </svg>
      <div className="mt-6 flex items-center gap-3 animate-fade-up [animation-delay:600ms]">
        <Logo className="h-12 w-12" />
        <span className="font-display text-lg tracking-[0.2em]">Joseph Abou Diwan</span>
      </div>
      <button
        onClick={() => { setLeaving(true); setTimeout(() => setShow(false), 300); }}
        className="absolute bottom-8 right-8 font-display text-xs tracking-[0.3em] text-ink-muted hover:text-ink-foreground"
      >
        Skip →
      </button>
    </div>
  );
}

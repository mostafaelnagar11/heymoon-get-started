"use client";

/* The get-started showcase: creator content on one side of the scene, what HeyMoon makes of it on the other.
 *
 * Three content cards from the original get-started screen (the live sneakers post, the live ad, the creator photo)
 * sit with the brand dashboard's own cards (the guarantee ring from HomeView, the phase ladder from the brand chat's plan card, "Last 3 days"), in
 * one floating collage around the live ad, which is the centrepiece. Cards overlap its edges at different depths and
 * each sits at a small tilt, so it reads as a scene rather than a grid. Nothing moves: it is a still picture.
 *
 * The figures are the running demo's (lib/mock/campaigns.ts: Phase 2 at 84% of $4,000, Phase 3 ready), so what a
 * brand sees here is what it lands on after signing in.
 *
 * The scene is authored at a fixed size and scaled to fit above the tagline, so nothing shifts at any width. */
import { useEffect, useRef, useState } from "react";
import { Check, Images, Lightning, Sparkle } from "@phosphor-icons/react";
import { GuaranteeRing, TileHead } from "../dashboard/HomeView";
import { ADS, PHASES, fmtUSD, phasePct, phaseTitle } from "../../lib/mock/campaigns";
import { CREATORS } from "../../lib/mock/creators";
import { PHASE_BUDGETS, PHASE_MULTIPLES } from "../../lib/agent/tools";

const DESIGN_W = 960;
const DESIGN_H = 860;

const live = PHASES.find((p) => p.status === "live")!;
const waiting = ADS.filter((a) => a.state === "waiting");

/* The three phases as the brand chat draws them (components/PlanCard.tsx, Ladder): one step per phase, rising,
   each led by the sales it guarantees, with its budget and multiple under. The figures are tools.ts's, the same for
   every brand. Here the running phase is the lit step; a finished one carries a tick, and the one the running phase
   has unlocked carries the chat's lightning pill. */
function PhaseLadder() {
  return (
    <section className="glass p-5">
      <p className="text-body font-semibold text-ink">Three phases, each guaranteed</p>
      <div className="mt-4 grid grid-cols-3 items-end gap-2">
        {PHASE_BUDGETS.map((b, i) => {
          const p = PHASES[i];
          const on = p?.status === "live";
          const done = p?.status === "ended";
          return (
            <div
              key={b}
              className={`relative rounded-[14px] px-3 pb-2.5 pt-3 ${on ? "grad-promo shadow-pri" : "bg-haze/80"}`}
              style={{ minHeight: 70 + i * 16 }}
            >
              <p className={`flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-[0.1em] ${on ? "text-white/75" : "text-ink-faint"}`}>
                Phase {i + 1}
                {done && <Check size={11} weight="bold" className="text-good" />}
              </p>
              <p className={`num mt-1 text-[15px] font-bold leading-5 ${on ? "text-white" : "text-ink"}`}>{fmtUSD(b * PHASE_MULTIPLES[i])}</p>
              <p className={`num text-[11px] ${on ? "text-white/80" : "text-ink-faint"}`}>{fmtUSD(b)} · {PHASE_MULTIPLES[i]}×</p>
              {p?.status === "ready" && (
                <span className="absolute -top-2.5 end-2 inline-flex items-center gap-1 rounded-pill bg-white px-2 py-0.5 text-[10.5px] font-semibold text-brand shadow-edge">
                  <Lightning size={10} weight="fill" /> Unlocked
                </span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Place({ className = "", tilt = 0, children }: { className?: string; tilt?: number; children: React.ReactNode }) {
  return (
    <div className={`absolute ${className}`} style={tilt ? { transform: `rotate(${tilt}deg)` } : undefined}>
      {children}
    </div>
  );
}

function Emoji({ src, className }: { src: string; className: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" className={`absolute h-[78px] w-[78px] ${className}`} />;
}

const mediaShadow = "shadow-[0_30px_60px_-30px_rgba(40,20,90,0.55)] ring-1 ring-white/70";

export function ShowcasePanel() {
  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [top, setTop] = useState(44);
  const [tagTop, setTagTop] = useState<number | null>(null);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    /* The scene owns the top of the panel; the tagline owns the bottom. */
    const TAGLINE = 230;
    const update = () => {
      const k = Math.min((el.clientWidth - 40) / DESIGN_W, (el.clientHeight - TAGLINE - 40) / DESIGN_H, 1.2);
      setScale(k);
      /* The scene and the tagline are one block, centred together, so a tall panel has no hole between them. */
      const block = DESIGN_H * k + 36 + (TAGLINE - 60);
      const t = Math.max(24, (el.clientHeight - block) / 2);
      setTop(t);
      setTagTop(t + DESIGN_H * k + 36);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pct = phasePct(live) ?? 0;

  return (
    <div className="relative hidden bg-white p-4 lg:block lg:flex-1" aria-hidden>
      <div ref={frameRef} className="relative h-full w-full overflow-hidden rounded-[28px] bg-canvas">
        <div className="aurora pointer-events-none absolute inset-0" />
        <div
          className="pointer-events-none absolute inset-0"
          style={{ backgroundImage: "radial-gradient(45% 35% at 0% 100%, rgba(244,168,216,0.40) 0%, rgba(244,168,216,0) 72%)" }}
        />

        <div
          className="pointer-events-none absolute left-1/2 origin-top"
          style={{ top, width: DESIGN_W, height: DESIGN_H, transform: `translateX(-50%) scale(${scale})` }}
        >
          {/* LEFT — a creator posting, and what HeyMoon did about it. */}
          <Place className="left-[58px] top-[30px] z-0 w-[200px]" tilt={-8}>
            <div className={`overflow-hidden rounded-[22px] ${mediaShadow}`}>
              <div className="relative h-[280px] bg-cover bg-center" style={{ backgroundImage: "url('/image-1781751940205 1@3x.png')" }}>
                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/35 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                  <span className="animate-live h-1.5 w-1.5 rounded-full bg-white" /> Live
                </span>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 p-3.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/creators/ghalya.mu2/avatar.jpg" alt="" className="mb-2 h-8 w-8 rounded-full border-2 border-white object-cover" />
                  <p className="text-[12px] font-semibold text-white">@ghalya.mu2</p>
                  <p className="text-[11px] text-white/75">1.1M watching</p>
                </div>
              </div>
            </div>
          </Place>
          <Emoji src="/emojis/Hi.png" className="left-[214px] top-[214px] z-20" />

          <Place className="left-[34px] top-[372px] z-20 w-[330px]" tilt={-2.5}>
            <section className="glass p-5">
              <p className="flex items-center gap-2 text-body font-semibold text-ink">
                <Sparkle size={15} weight="fill" className="text-brand" /> Last 3 days
              </p>
              <div className="mt-3.5 flex items-center gap-3">
                <span className="num shrink-0 rounded-[12px] bg-good/10 px-2.5 py-2 text-[14px] font-bold text-good-deep">+$530</span>
                <span className="min-w-0">
                  <span className="block text-body font-semibold text-ink">In sales</span>
                  <span className="block truncate text-meta text-ink-faint">Most from one haul video</span>
                </span>
              </div>
              <div className="mt-3.5 flex items-center gap-3 border-t border-hairline pt-3.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[12px] bg-lilac text-brand">
                  <Check size={15} weight="bold" />
                </span>
                <span className="min-w-0">
                  <span className="block text-body font-semibold leading-5 text-ink">Moved $340 to the best video</span>
                  <span className="block text-meta text-ink-faint">HeyMoon, on its own</span>
                </span>
              </div>
            </section>
          </Place>

          {/* CENTRE — the live ad. */}
          <Place className="left-[340px] top-[120px] z-10 w-[276px]" tilt={3}>
            <div className={`overflow-hidden rounded-[28px] ${mediaShadow}`}>
              <div className="relative h-[530px] bg-cover bg-center" style={{ backgroundImage: "url('/Ad Details.png')" }}>
                <div className="absolute inset-0 grid place-items-center">
                  <span className="grid h-14 w-14 place-items-center rounded-full bg-white/25 backdrop-blur-sm">
                    <span className="ml-1 h-0 w-0 border-b-[8px] border-l-[14px] border-t-[8px] border-b-transparent border-l-white border-t-transparent" />
                  </span>
                </div>
                <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full bg-black/35 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                  <span className="animate-live h-1.5 w-1.5 rounded-full bg-white" /> Live ad
                </span>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 p-4">
                  <p className="text-[13px] font-bold text-white">2.1M ❤️ &nbsp;847K 👁</p>
                </div>
              </div>
            </div>
          </Place>
          <Emoji src="/emojis/Bolt_2.png" className="left-[300px] top-[150px] z-20" />

          {/* RIGHT — what it is worth. */}
          <Place className="right-[14px] top-[40px] z-20 w-[352px]" tilt={-1.5}>
            <section className="glass p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-orchid">
                {phaseTitle(live.phaseNo)} · {live.guaranteedRoas}× guaranteed
              </p>
              <div className="mt-2 flex items-center gap-4">
                <div className="-my-6 -me-12 origin-left scale-[0.72]">
                  <GuaranteeRing pct={pct} />
                </div>
                <div className="min-w-0">
                  <p className="num text-[34px] font-bold leading-none tracking-[-0.035em] text-ink">{fmtUSD(live.rev)}</p>
                  <p className="mt-1.5 text-meta leading-5 text-ink-60">
                    of {fmtUSD(live.revTarget ?? live.budget * live.guaranteedRoas)} guaranteed
                    <br />day {live.dayOfPhase} of {live.plannedDays}
                  </p>
                </div>
              </div>
            </section>
          </Place>

          <Place className="right-[24px] top-[300px] z-0 w-[250px]" tilt={6}>
            <div className={`overflow-hidden rounded-[20px] ${mediaShadow}`}>
              <div className="relative h-[250px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/creators/olafarahat/p1.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
                <span className="absolute right-2 top-2 rounded-lg bg-black/40 px-2 py-1 text-[10px] font-bold text-white backdrop-blur-sm">4.7% ER</span>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/40 p-3">
                  <p className="text-[12px] font-semibold text-white">@sarah.style</p>
                  <p className="text-[11px] text-white/75">892K followers</p>
                </div>
              </div>
            </div>
          </Place>
          <Emoji src="/emojis/Cool.png" className="right-[2px] top-[512px] z-20" />

          <Place className="right-0 top-[590px] z-20 w-[352px]" tilt={1.5}>
            <PhaseLadder />
          </Place>

          {/* BOTTOM LEFT — drafts the creators sent in. */}
          <Place className="left-[10px] top-[616px] z-10 w-[300px]" tilt={1.5}>
            <section className="glass p-5">
              <div className="flex items-center justify-between">
                <TileHead icon={Images} label="Drafts waiting" />
                <span className="text-meta font-semibold text-brand">Review</span>
              </div>
              <p className="mt-2 flex items-baseline gap-2">
                <span className="num text-[32px] font-bold tracking-[-0.03em] text-ink">{waiting.length}</span>
                <span className="text-body text-ink-faint">{waiting.filter((a) => a.compliance.verdict !== "hold").length} on brief</span>
              </p>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {waiting.slice(0, 3).map((a) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={a.id} src={a.img} alt="" className="aspect-[3/4] w-full rounded-[12px] object-cover" />
                ))}
                <span className="grid aspect-[3/4] place-items-center rounded-[12px] bg-lilac text-[15px] font-semibold text-brand">
                  +{Math.max(waiting.length - 3, 0)}
                </span>
              </div>
            </section>
          </Place>

          <Place className="left-[336px] top-[742px] z-20" tilt={-3}>
            <section className="glass flex items-center gap-3 rounded-pill py-2.5 pe-5 ps-3">
              <span className="flex -space-x-2.5">
                {CREATORS.slice(0, 4).map((c) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={c.id} src={c.avatar} alt="" className="h-8 w-8 rounded-full object-cover ring-2 ring-white" />
                ))}
              </span>
              <span className="min-w-0">
                <span className="block text-body font-semibold text-ink">{live.creators} creators</span>
                <span className="block text-meta text-ink-faint">posting for {phaseTitle(live.phaseNo).split(" · ")[1]} now</span>
              </span>
            </section>
          </Place>
        </div>

        <div className={`absolute left-10 right-10 ${tagTop === null ? "bottom-12" : ""}`} style={tagTop === null ? undefined : { top: tagTop }}>
          <h2 className="text-[36px] font-semibold leading-[1.12] tracking-[-0.03em] text-ink">
            Your creator campaigns,<br />run with <span className="text-brand">HeyMoon</span>.
          </h2>
          <p className="mt-3 text-[16px] leading-snug text-ink-60">Plan, launch and follow every campaign in one place.</p>
        </div>
      </div>
    </div>
  );
}

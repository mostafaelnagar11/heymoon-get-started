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
 * The scene is authored at DESIGN_W × DESIGN_H and fills the panel above the tagline, whatever the panel's shape:
 * on a tall, narrow panel the cards grow (the side columns tuck in towards the ad, down to MIN_W) and then spread
 * down the extra height (up to MAX_STRETCH), rather than sitting small with empty bands above and below. */
import { useEffect, useRef, useState } from "react";
import { Check, Lightning, Sparkle, TrendUp } from "@phosphor-icons/react";
import { GuaranteeRing, Spark, TileHead } from "../dashboard/HomeView";
import { ADS, PHASES, fmtUSD, phasePct, phaseTitle } from "../../lib/mock/campaigns";
import { CREATORS } from "../../lib/mock/creators";
import { leadMoves } from "../../lib/agent/moves";
import { PHASE_BUDGETS, PHASE_MULTIPLES } from "../../lib/agent/tools";

const DESIGN_W = 960;
const DESIGN_H = 860;
/* The narrowest the scene may get before the cards shrink instead: the side columns then overlap the ad by ~80px. */
const MIN_W = 840;
/* The most the scene may be stretched down a tall panel; past this it is centred with the tagline instead. Any
   more and the bolt on the ad's corner slides down onto the wave on the live post. */
const MAX_STRETCH = 1.2;

const live = PHASES.find((p) => p.status === "live")!;
const sales = PHASES.filter((p) => p.status === "live" || p.status === "ended" || p.status === "queued").reduce((n, p) => n + p.rev, 0);
const onPace = leadMoves({ phase: live, ads: ADS, activity: [] }).onPace;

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

function Place({ className = "", top, tilt = 0, children }: { className?: string; top: number; tilt?: number; children: React.ReactNode }) {
  return (
    <div className={`absolute ${className}`} style={{ top, transform: tilt ? `rotate(${tilt}deg)` : undefined }}>
      {children}
    </div>
  );
}

function Emoji({ src, className, top }: { src: string; className: string; top: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" className={`absolute h-[78px] w-[78px] ${className}`} style={{ top }} />;
}

const mediaShadow = "shadow-[0_30px_60px_-30px_rgba(40,20,90,0.55)] ring-1 ring-white/70";

export function ShowcasePanel() {
  const frameRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [canvas, setCanvas] = useState({ w: DESIGN_W, h: DESIGN_H });
  const [top, setTop] = useState(44);
  const [tagTop, setTagTop] = useState<number | null>(null);

  useEffect(() => {
    const el = frameRef.current;
    const tag = tagRef.current;
    if (!el || !tag) return;
    /* The scene owns the top of the panel; the tagline owns the bottom. */
    const PAD = 28;
    const GAP = 32;
    const update = () => {
      const tagH = tag.offsetHeight;
      const availW = el.clientWidth - 40;
      const availH = el.clientHeight - PAD * 2 - GAP - tagH;
      if (availW <= 0 || availH <= 0) return;
      /* As large as the cards go with the canvas still MIN_W wide and DESIGN_H tall. */
      const k = Math.min(availW / MIN_W, availH / DESIGN_H, 1.2);
      /* The canvas then takes whatever room is left: narrower than the design on a narrow panel, taller on a tall one. */
      const w = Math.min(availW / k, DESIGN_W);
      const h = Math.min(availH / k, DESIGN_H * MAX_STRETCH);
      setScale(k);
      setCanvas({ w, h });
      /* The scene and the tagline are one block, centred together, so a very tall panel has no hole between them. */
      const block = h * k + GAP + tagH;
      const t = Math.max(PAD, (el.clientHeight - block) / 2);
      setTop(t);
      setTagTop(t + h * k + GAP);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    ro.observe(tag);
    return () => ro.disconnect();
  }, []);

  const pct = phasePct(live) ?? 0;

  /* Where a card authored at design `y`, `h` tall, sits once the canvas is stretched: its centre keeps its share of
     the height, its size does not change. An emoji rides on its card: `ride` is its design offset from the card's top. */
  const fy = canvas.h / DESIGN_H;
  const at = (y: number, h: number, ride = 0) => (y + h / 2) * fy - h / 2 + ride;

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
          style={{ top, width: canvas.w, height: canvas.h, transform: `translateX(-50%) scale(${scale})` }}
        >
          {/* LEFT — a creator posting, and what HeyMoon did about it. */}
          <Place className="left-[58px] z-0 w-[200px]" top={at(30, 280)} tilt={-8}>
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
          <Emoji src="/emojis/Hi.png" className="left-[214px] z-20" top={at(30, 280, 184)} />

          <Place className="left-[34px] z-20 w-[330px]" top={at(372, 176)} tilt={-2.5}>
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
          <Place className="left-[calc(50%-140px)] z-10 w-[276px]" top={at(120, 530)} tilt={3}>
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
          <Emoji src="/emojis/Bolt_2.png" className="left-[calc(50%-180px)] z-20" top={at(120, 530, -30)} />

          {/* RIGHT — what it is worth. */}
          <Place className="right-[14px] z-20 w-[352px]" top={at(40, 185)} tilt={-1.5}>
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

          <Place className="right-[24px] z-0 w-[250px]" top={at(300, 250)} tilt={6}>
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
          <Emoji src="/emojis/Cool.png" className="right-[2px] z-20" top={at(300, 250, 212)} />

          <Place className="right-0 z-20 w-[352px]" top={at(590, 178)} tilt={1.5}>
            <PhaseLadder />
          </Place>

          {/* BOTTOM LEFT — the dashboard's "Sales to date" tile: the money, and the running phase's days. */}
          <Place className="left-[10px] z-10 w-[300px]" top={at(616, 244)} tilt={1.5}>
            <section className="glass flex flex-col p-5">
              <TileHead icon={TrendUp} label="Sales to date" />
              <p className="mt-2 flex items-baseline gap-2">
                <span className="num text-[32px] font-bold tracking-[-0.03em] text-ink">{fmtUSD(sales)}</span>
                <span className="text-body text-ink-faint">all phases</span>
              </p>
              <Spark phase={live} onPace={onPace} />
            </section>
          </Place>

          <Place className="left-[calc(50%-144px)] z-20" top={at(742, 56)} tilt={-3}>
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

        <div ref={tagRef} className={`absolute left-10 right-10 ${tagTop === null ? "bottom-12" : ""}`} style={tagTop === null ? undefined : { top: tagTop }}>
          <h2 className="text-[clamp(22px,2.7vw,36px)] font-semibold leading-[1.12] tracking-[-0.03em] text-ink">
            A campaign in fifteen seconds.<br />Sales, guaranteed.<br />AI, operated.
          </h2>
          <p className="mt-3 text-[16px] leading-snug text-ink-60">Plan, launch and follow every campaign in one place.</p>
        </div>
      </div>
    </div>
  );
}

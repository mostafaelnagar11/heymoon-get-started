"use client";

/* Sales by day, as columns (23 Nov: "a better looking modern chart, not lines flying like this").
 *
 * The cumulative line it replaces drew two projections from today to day 30. On day 1 a phase on pace for seven
 * times its guarantee sent both off the top of the scale, so most of the card was two steep lines and arrows. Each
 * day's sales are a column now, and the days still to come are pale columns at the phase's own rate. Every value
 * stays on one scale, so nothing leaves the plot.
 *
 * The guarantee and the unlock line are cumulative, so they can't be rules on a daily scale. They are markers on
 * the timeline instead: the day the phase crossed them, or the day it will at this rate. "With the moves" is that
 * rate's daily figure, drawn as a reference across the days ahead.
 *
 * Drawn at the card's real width rather than a scaled viewBox, so the type stays at its own size on a wide screen. */

import { useEffect, useRef, useState } from "react";
import { CheckCircle } from "@phosphor-icons/react";
import { fmtUSD, revenueSeries, UNLOCK_AT, type Phase } from "../../lib/mock/campaigns";

/** Where the phase is heading (B · Grow the lead): at the current rate, and with the campaign's moves made. */
export interface Projection { onPace: number; withMoves?: number }

const MOVES_HUE = "#A21CAF";
const PAD = { t: 66, r: 6, b: 30, l: 46 };

/** A round step for the y ticks: 1, 2, 2.5 or 5 of a power of ten. */
function niceStep(span: number, count: number) {
  const raw = span / Math.max(1, count);
  const pow = 10 ** Math.floor(Math.log10(raw || 1));
  const m = raw / pow;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * pow;
}

/** A column with a 4px rounded top, square on the baseline. */
function column(cx: number, base: number, top: number, w: number) {
  const h = base - top;
  const r = Math.min(4, h, w / 2);
  const l = cx - w / 2, rt = cx + w / 2;
  return `M${l},${base} V${top + r} Q${l},${top} ${l + r},${top} H${rt - r} Q${rt},${top} ${rt},${top + r} V${base} Z`;
}

export function RevenueChart({ phase, projection, height = 300 }: {
  phase: Phase;
  projection?: Projection;
  /** The chart's height in pixels, axis included. */
  height?: number;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(0);
  const [at, setAt] = useState<number | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pts = revenueSeries(phase);
  if (!pts.length || !phase.revTarget) return null;

  const H = height;
  const days = Math.max(phase.plannedDays ?? pts.length, pts.length);
  const today = pts.length;
  const target = phase.revTarget;
  const unlock = target * UNLOCK_AT;
  const left = days - today;

  /* The sales each day, from the running total. */
  const sold = pts.map((p, i) => ({ day: p.day, v: Math.max(0, p.rev - (i ? pts[i - 1].rev : 0)), total: p.rev }));
  /* The days ahead at the phase's own rate: the projection's, when the page has one, or the average so far. */
  const paceRate = left ? Math.max(0, projection ? (projection.onPace - phase.rev) / left : phase.rev / today) : 0;
  const movesRate = left && projection?.withMoves && projection.withMoves > projection.onPace
    ? (projection.withMoves - phase.rev) / left : null;
  const ahead = Array.from({ length: left }, (_, k) => {
    const day = today + k + 1;
    return { day, v: paceRate, total: Math.round(phase.rev + paceRate * (k + 1)) };
  });
  const all = [...sold, ...ahead];
  const onPaceEnd = left ? Math.round(projection?.onPace ?? phase.rev + paceRate * left) : phase.rev;

  /* The day each line is crossed, or will be at this rate. */
  const crossing = (goal: number) => {
    const hit = sold.find((d) => d.total >= goal);
    if (hit) return { day: hit.day, past: true };
    if (!paceRate) return null;
    const day = today + Math.ceil((goal - phase.rev) / paceRate);
    return day <= days ? { day, past: false } : null;
  };
  const marks = [
    { key: "unlock", at: crossing(unlock), past: "Crossed the unlock line", ahead: "Unlock line" },
    { key: "guarantee", at: crossing(target), past: "Guarantee met", ahead: "Guarantee" },
  ];

  const maxV = Math.max(...all.map((d) => d.v), movesRate ?? 0, 1);
  const step = niceStep(maxV * 1.1, 3);
  const top = Math.ceil((maxV * 1.1) / step) * step;
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);

  const plotW = Math.max(1, W - PAD.l - PAD.r);
  const band = plotW / days;
  const bw = Math.max(3, Math.min(22, band * 0.62));
  const x = (d: number) => PAD.l + (d - 0.5) * band;
  const y = (v: number) => PAD.t + (1 - v / top) * (H - PAD.t - PAD.b);
  const base = y(0);
  const colTop = (v: number) => (v > 0 ? Math.min(base - 2, y(v)) : base);

  /* Axis days: the first, every fifth (every tenth when the columns are thin), the last, and today by name. */
  const every = band < 14 ? 10 : 5;
  const dayTicks = Array.from({ length: days }, (_, i) => i + 1)
    .filter((d) => d === today || ((d === 1 || d % every === 0 || d === days) && Math.abs(x(d) - x(today)) > 34));

  const hovered = at !== null ? all[at] : null;
  const isAhead = hovered ? hovered.day > today : false;

  const move = (to: number) => setAt(Math.min(days - 1, Math.max(0, to)));

  return (
    <figure className="m-0">
      <div ref={box} className="relative" style={{ height: H }}>
        {W > 0 && (
          <svg
            width={W}
            height={H}
            className="block outline-none"
            role="img"
            tabIndex={0}
            aria-label={`Sales by day. ${fmtUSD(phase.rev)} of a ${fmtUSD(target)} guarantee after ${today} of ${days} days.`}
            onMouseLeave={() => setAt(null)}
            onMouseMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              move(Math.floor((e.clientX - r.left - PAD.l) / band));
            }}
            onFocus={() => setAt(today - 1)}
            onBlur={() => setAt(null)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") { e.preventDefault(); move((at ?? today - 1) + 1); }
              if (e.key === "ArrowLeft") { e.preventDefault(); move((at ?? today - 1) - 1); }
            }}
          >
            <defs>
              <linearGradient id="col-sold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#6848D1" />
                <stop offset="1" stopColor="#A78BFA" />
              </linearGradient>
              <linearGradient id="col-today" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#4D2FB0" />
                <stop offset="1" stopColor="#8B6BE8" />
              </linearGradient>
            </defs>

            {/* The days ahead sit on a faint ground, so today reads as the edge of what has happened. */}
            {left > 0 && (
              <rect x={PAD.l + today * band} y={PAD.t - 6} width={left * band} height={base - PAD.t + 6} rx="10" fill="rgba(77,47,176,0.035)" />
            )}

            {/* Solid hairlines; each tick a round figure. */}
            {ticks.map((v) => (
              <g key={v}>
                <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} stroke={v === 0 ? "rgba(0,0,0,0.14)" : "rgba(0,0,0,0.06)"} />
                <text x={PAD.l - 10} y={y(v) + 3.5} textAnchor="end" className="fill-ink-faint text-[11px] tabular-nums">
                  {v === 0 ? "$0" : fmtUSD(v)}
                </text>
              </g>
            ))}

            {/* Each line's day, from its marker down to that day's column (clear of today's figure). */}
            {marks.map((m, row) => m.at && (
              <line
                key={m.key}
                x1={x(m.at.day)} x2={x(m.at.day)} y1={8 + row * 28 + 22}
                y2={colTop(all[m.at.day - 1]?.v ?? 0) - (m.at.day === today && at === null ? 26 : 4)}
                stroke={m.at.past ? (m.key === "guarantee" ? "rgba(37,163,51,0.35)" : "rgba(77,47,176,0.3)") : "rgba(77,47,176,0.25)"}
                strokeDasharray={m.at.past ? undefined : "3 4"}
              />
            ))}

            {all.map((d, i) => {
              const done = d.day <= today;
              const now = d.day === today;
              const dim = at !== null && at !== i;
              return (
                <path
                  key={`${done ? "s" : "a"}${d.day}`}
                  d={column(x(d.day), base, colTop(d.v), bw)}
                  fill={done ? (now ? "url(#col-today)" : "url(#col-sold)") : "rgba(104,72,209,0.13)"}
                  opacity={dim ? (done ? 0.45 : 0.6) : 1}
                  className="col-rise transition-opacity duration-150"
                  style={{ animationDelay: `${Math.min(i, 30) * 16}ms` }}
                />
              );
            })}

            {/* "With the moves" as a daily rate across the days ahead. */}
            {movesRate !== null && (
              <g>
                <line x1={PAD.l + today * band + 4} x2={W - PAD.r - 2} y1={y(movesRate)} y2={y(movesRate)} stroke={MOVES_HUE} strokeWidth="2" strokeDasharray="6 5" strokeLinecap="round" />
                <text x={W - PAD.r - 2} y={y(movesRate) - 8} textAnchor="end" className="fill-ink-soft text-[11px] font-semibold tabular-nums">
                  With the moves · {fmtUSD(Math.round(movesRate))} a day
                </text>
              </g>
            )}

            {/* Today's figure on its cap; the rest are in the tooltip and the table. */}
            {at === null && (
              <text x={x(today)} y={colTop(sold[today - 1].v) - 8} textAnchor="middle" className="fill-ink text-[12px] font-semibold tabular-nums">
                {fmtUSD(sold[today - 1].v)}
              </text>
            )}

            {dayTicks.map((d) => (
              <text
                key={d}
                x={x(d)}
                y={H - 9}
                textAnchor={d === days && d !== today ? "end" : d === 1 && d !== today ? "start" : "middle"}
                dx={d === days && d !== today ? bw / 2 : d === 1 && d !== today ? -bw / 2 : 0}
                className={d === today ? "fill-ink text-[11px] font-semibold" : "fill-ink-faint text-[11px] tabular-nums"}
              >
                {d === today ? "Today" : d === 1 ? "Day 1" : d === days ? `Day ${d}` : d}
              </text>
            ))}
          </svg>
        )}

        {/* The two lines as markers on the timeline. A marker starts at its day and slides left only as far as it
            must to stay inside the chart (its width estimated from the label; 11.5px semibold runs ~6.6px a letter). */}
        {W > 0 && marks.map((m, row) => {
          if (!m.at) return null;
          const cx = x(m.at.day);
          const label = m.at.past ? `${m.past} · day ${m.at.day}` : `${m.ahead} by day ${m.at.day}`;
          const pw = label.length * 6.6 + 40;
          const good = m.at.past && m.key === "guarantee";
          return (
            <span
              key={m.key}
              className={`absolute inline-flex items-center gap-1.5 whitespace-nowrap rounded-pill px-2.5 py-[3px] text-[11.5px] font-semibold ${
                m.at.past
                  ? good ? "bg-good/10 text-good-deep" : "bg-brand/10 text-brand"
                  : "border border-dashed border-brand/30 bg-white/70 text-ink-soft"
              }`}
              style={{ top: 8 + row * 28, left: Math.max(0, Math.min(W - pw, cx - 15)) }}
            >
              {m.at.past
                ? <CheckCircle size={12} weight="fill" aria-hidden />
                : <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand/50" />}
              {label}
            </span>
          );
        })}

        {hovered && W > 0 && (
          /* Placed by the outer box; the inner one rises in, since glass-pop's keyframes end on transform: none. */
          <div
            role="presentation"
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full"
            style={{
              left: Math.min(W - 92, Math.max(92, x(hovered.day))),
              top: Math.max(78, colTop(Math.max(hovered.v, movesRate && isAhead ? movesRate : 0)) - 10),
            }}
          >
          <div className="glass-pop w-max min-w-[150px] rounded-[14px] px-3 py-2.5 shadow-[0_18px_40px_-18px_rgba(40,20,90,0.45)] ring-1 ring-black/5" style={{ background: "rgba(255,255,255,0.95)" }}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-faint">
              Day {hovered.day}{isAhead ? " · ahead" : hovered.day === today ? " · today" : ""}
            </p>
            {isAhead ? (
              <>
                <p className="mt-0.5 text-[17px] font-semibold text-ink">{fmtUSD(Math.round(hovered.v))} <span className="text-[12px] font-medium text-ink-faint">on pace</span></p>
                {movesRate !== null && <p className="text-[12.5px] font-semibold text-ink-soft">{fmtUSD(Math.round(movesRate))} with the moves</p>}
                <p className="mt-1 text-[12px] text-ink-faint">{fmtUSD(hovered.total)} by then on pace</p>
              </>
            ) : (
              <>
                <p className="mt-0.5 text-[17px] font-semibold text-ink">{fmtUSD(hovered.v)}</p>
                <p className="mt-1 text-[12px] text-ink-faint">{fmtUSD(hovered.total)} so far · {Math.round((hovered.total / target) * 100)}% of the guarantee</p>
              </>
            )}
          </div>
          </div>
        )}
      </div>

      <figcaption className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-meta text-ink-faint">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-2.5 w-2.5 rounded-[3px] bg-[linear-gradient(180deg,#6848D1,#A78BFA)]" /> Sales
        </span>
        {left > 0 && (
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="h-2.5 w-2.5 rounded-[3px] bg-[rgba(104,72,209,0.18)]" /> On pace · {fmtUSD(onPaceEnd)} by day {days}
          </span>
        )}
        {movesRate !== null && projection?.withMoves && (
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="h-0 w-4 border-t-2 border-dashed" style={{ borderColor: MOVES_HUE }} /> With the moves · {fmtUSD(projection.withMoves)} by day {days}
          </span>
        )}
        <span className="ms-auto tabular-nums">Day {today} of {days} · {fmtUSD(phase.rev)} so far</span>
      </figcaption>

      <table className="sr-only">
        <caption>Sales by day</caption>
        <thead><tr><th scope="col">Day</th><th scope="col">Sales</th><th scope="col">So far</th></tr></thead>
        <tbody>
          {sold.map((d) => <tr key={d.day}><td>{d.day}</td><td>{fmtUSD(d.v)}</td><td>{fmtUSD(d.total)}</td></tr>)}
        </tbody>
      </table>
    </figure>
  );
}

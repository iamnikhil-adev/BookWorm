"use client";

import { useEffect, useRef } from "react";
import { useMotionValueEvent, type MotionValue } from "framer-motion";

interface WormProps {
  /** SVG path the worm travels, in viewBox units. */
  d: string;
  viewBox: string;
  /** 0 to 1: how far along the path the worm is. */
  progress: MotionValue<number>;
  length?: number;
  girth?: number;
  className?: string;
}

/** A worm that crawls along a path, leaving a dotted tunnel behind it. Decorative. */
export function Worm({ d, viewBox, progress, length = 260, girth = 34, className = "" }: WormProps) {
  const track = useRef<SVGPathElement>(null);
  const body = useRef<SVGPathElement>(null);
  const tunnel = useRef<SVGPathElement>(null);
  const head = useRef<SVGGElement>(null);

  const place = (p: number) => {
    const path = track.current;
    if (!path || !body.current || !tunnel.current || !head.current) return;
    const total = path.getTotalLength();
    const tail = Math.min(1, Math.max(0, p)) * (total - length);
    body.current.style.strokeDasharray = `${length} ${total}`;
    body.current.style.strokeDashoffset = `${-tail}`;
    tunnel.current.style.strokeDasharray = `${tail} ${total}`;
    const tip = path.getPointAtLength(tail + length);
    const neck = path.getPointAtLength(tail + length - 4);
    const angle = (Math.atan2(tip.y - neck.y, tip.x - neck.x) * 180) / Math.PI;
    head.current.setAttribute("transform", `translate(${tip.x} ${tip.y}) rotate(${angle})`);
  };

  useEffect(() => place(progress.get()));
  useMotionValueEvent(progress, "change", place);

  return (
    <svg viewBox={viewBox} fill="none" className={`overflow-visible ${className}`} aria-hidden="true">
      <path ref={track} d={d} stroke="none" />
      <path ref={tunnel} d={d} stroke="rgb(var(--primary) / 0.18)" strokeWidth={girth * 0.94} strokeLinecap="round" strokeDasharray="0 99999" />
      <path ref={body} d={d} stroke="rgb(var(--accent))" strokeWidth={girth} strokeLinecap="round" strokeDasharray="0 99999" />
      <g ref={head}>
        <circle cx={girth * 0.1} cy={-girth * 0.16} r={girth * 0.1} fill="rgb(var(--accent-fg))" />
      </g>
    </svg>
  );
}

/** Progress as a worm getting longer. The eye sits at the front. */
export function WormBar({ value, label, className = "", tone = "bg-primary" }: { value: number; label: string; className?: string; tone?: string }) {
  const pct = Math.min(100, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`h-3 w-full overflow-hidden rounded-full ${className}`}
      style={{ backgroundColor: "color-mix(in srgb, currentColor 14%, transparent)" }}
    >
      <div
        className={`flex h-full min-w-3 items-center justify-end rounded-full px-[3px] transition-[width] duration-700 ease-out ${tone}`}
        style={{ width: `${pct}%` }}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-page" />
      </div>
    </div>
  );
}

export function WormLoader({ className = "h-14 w-14" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="17" fill="none" stroke="rgb(var(--muted))" strokeWidth="7" />
      <g className="worm-loader">
        <path d="M24 7a17 17 0 1 1-.01 0" pathLength={100} fill="none" stroke="rgb(var(--primary))" strokeWidth="7" strokeLinecap="round" strokeDasharray="40 100" />
      </g>
    </svg>
  );
}

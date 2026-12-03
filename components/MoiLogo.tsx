"use client";

import { useEffect, useRef, useState } from "react";

const GLYPHS = [
  // M
  "M118.828 38.8294C119.579 39.5796 120 40.597 120 41.6578V119.001C120 119.553 119.552 120.001 119 120.001H85.001C84.4487 120.001 84.001 119.553 84.001 119.001V81C84.001 80.4477 83.5533 80 83.001 80H77.001C76.4487 80 76.001 80.4477 76.001 81V119.001C76.001 119.553 75.5533 120.001 75.001 120.001H45.001C44.4487 120.001 44.001 119.553 44.001 119.001V81C44.001 80.4477 43.5533 80 43.001 80H37.001C36.4487 80 36.001 80.4477 36.001 81V119.001C36.001 119.553 35.5533 120.001 35.001 120.001H1C0.447715 120.001 0 119.553 0 119.001V1.00098C0 0.448691 0.447715 0.000976562 1 0.000976562H78.3431C79.404 0.000976562 80.4214 0.422404 81.1716 1.17255L118.828 38.8294Z",
  // O
  "M246.828 38.8284C247.579 39.5785 248 40.596 248 41.6569V78.3432C248 79.404 247.579 80.4214 246.828 81.1716L209.172 118.829C208.421 119.58 207.404 120.001 206.343 120.001H169.657C168.596 120.001 167.579 119.58 166.828 118.829L129.172 81.1725C128.421 80.4224 128 79.405 128 78.3441V41.6578C128 40.5969 128.421 39.5795 129.172 38.8294L166.828 1.17161C167.579 0.421418 168.596 -2.59001e-05 169.657 1.19382e-09L206.343 0.000895663C207.404 0.000921562 208.421 0.422334 209.172 1.17243L246.828 38.8284ZM185.001 40C184.449 40 184.001 40.4477 184.001 41V79C184.001 79.5523 184.449 80 185.001 80H191.001C191.553 80 192.001 79.5523 192.001 79V41C192.001 40.4477 191.553 40 191.001 40H185.001Z",
  // I
  "M256 1C256 0.447716 256.448 0 257 0H295C295.552 0 296 0.447715 296 1V119C296 119.553 295.552 120 295 120H257C256.448 120 256 119.553 256 119V1Z",
];

// moi brand palette, the glyphs cycle through these while the logo is being played with
const PALETTE = ["#FF5500", "#39D7FF", "#169839", "#F6FD2F"];

// M and O are square, so they can spin in quarter turns and form new glyphs
// (just like in the brand lockups). I is a narrow bar, so it only does half turns.
const STEPS = [90, 90, 180];
const TICK_MS = 380;

const REST = [0, 0, 0];

const shuffled = <T,>(items: T[]) =>
  items
    .map((item) => [Math.random(), item] as const)
    .toSorted((a, b) => a[0] - b[0])
    .map(([, item]) => item);

/**
 * Inline moi wordmark. On hover the glyphs fill with brand colors and keep
 * tumbling in quarter turns, then settle back into "moi" on leave.
 */
export const MoiLogo = ({ className }: { className?: string }) => {
  const [active, setActive] = useState(false);
  const [turns, setTurns] = useState(REST);
  const [fills, setFills] = useState(() => PALETTE.slice(0, GLYPHS.length));
  const last = useRef(-1);

  useEffect(() => {
    if (!active) return;
    setFills(shuffled(PALETTE).slice(0, GLYPHS.length));

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const tick = () => {
      // never spin the same glyph twice in a row
      let idx = Math.floor(Math.random() * GLYPHS.length);
      if (idx === last.current) idx = (idx + 1) % GLYPHS.length;
      last.current = idx;

      const dir = Math.random() < 0.5 ? -1 : 1;
      setTurns((prev) => prev.map((deg, i) => (i === idx ? deg + dir * STEPS[i] : deg)));

      // the glyph that spins also picks up a color no other glyph is using
      setFills((prev) => {
        const free = PALETTE.filter((color) => !prev.includes(color));
        const next = free[Math.floor(Math.random() * free.length)] ?? prev[idx];
        return prev.map((color, i) => (i === idx ? next : color));
      });
    };

    tick();
    const timer = setInterval(tick, TICK_MS);

    return () => {
      clearInterval(timer);
      // unwind to the nearest upright position
      setTurns((prev) => prev.map((deg) => Math.round(deg / 360) * 360));
    };
  }, [active]);

  return (
    <svg
      className={className}
      viewBox="0 0 296 120"
      overflow="visible"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      onPointerEnter={() => setActive(true)}
      onPointerLeave={() => setActive(false)}
    >
      {GLYPHS.map((d, i) => (
        <path
          key={i}
          d={d}
          fillRule="evenodd"
          clipRule="evenodd"
          style={{
            fill: active ? fills[i] : "currentColor",
            transform: `rotate(${turns[i]}deg) scale(${active ? 0.94 : 1})`,
            transformBox: "fill-box",
            transformOrigin: "center",
            transition: `transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1), fill 200ms ease ${i * 60}ms`,
          }}
        />
      ))}
    </svg>
  );
};

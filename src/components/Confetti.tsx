"use client";

import { useState } from "react";

const COLORS = ["#bf6244", "#5f7b59", "#e8b84a", "#4a2c22", "#dbc1b9", "#e0e9db"];

/** Confete caindo pela tela inteira (some com `prefers-reduced-motion`). Monte só no cliente, ao abrir um popup. */
export function Confetti({ count = 36 }: { count?: number }) {
  // sorteado uma vez por montagem
  const [pieces] = useState(() =>
    Array.from({ length: count }, (_, i) => ({
      left: Math.random() * 100,
      delay: Math.random() * 0.8,
      duration: 2.2 + Math.random() * 1.8,
      drift: `${(Math.random() - 0.5) * 120}px`,
      color: COLORS[i % COLORS.length],
    })),
  );
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={
            {
              left: `${p.left}%`,
              background: p.color,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              "--drift": p.drift,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

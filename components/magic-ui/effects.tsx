"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

export function AnimatedGradientText({ children }: { children: ReactNode }) {
  return (
    <motion.span
      className="animated-gradient-text inline-block bg-[length:220%_auto] bg-clip-text text-transparent"
      animate={{ backgroundPosition: ["0% center", "100% center", "0% center"] }}
      transition={{ duration: 9, ease: "linear", repeat: Infinity }}
    >
      {children}
    </motion.span>
  );
}

export function Spotlight() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="spotlight-orb absolute -left-24 -top-36 size-[34rem] rounded-full" />
      <div className="spotlight-orb spotlight-orb-alt absolute -right-40 top-24 size-[30rem] rounded-full" />
    </div>
  );
}

export function Meteors({ count = 14 }: { count?: number }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          className="meteor"
          style={{
            left: `${(index * 37 + 11) % 100}%`,
            top: `${(index * 23 + 7) % 76}%`,
            animationDelay: `${(index % 7) * -1.9}s`,
            animationDuration: `${7 + (index % 5)}s`,
          }}
        />
      ))}
    </div>
  );
}

export function BentoGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">{children}</div>;
}

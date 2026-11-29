"use client";

import { useRef, type MouseEvent, type ReactNode } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

export function BackgroundBeams() {
  const paths = [
    "M-100 310 C 120 190 260 440 480 300 S 780 190 1040 310 S 1340 430 1640 230",
    "M-120 430 C 100 300 250 510 490 390 S 800 270 1060 400 S 1380 490 1640 350",
    "M-90 170 C 170 50 310 230 520 150 S 840 50 1090 180 S 1370 260 1640 120",
  ];
  return (
    <svg aria-hidden="true" viewBox="0 0 1440 600" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full opacity-55">
      <defs>
        <linearGradient id="beam-gradient" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#a3e635" stopOpacity="0" />
          <stop offset="45%" stopColor="#a3e635" stopOpacity="0.45" />
          <stop offset="75%" stopColor="#818cf8" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#818cf8" stopOpacity="0" />
        </linearGradient>
      </defs>
      {paths.map((path, index) => (
        <motion.path
          key={path}
          d={path}
          fill="none"
          stroke="url(#beam-gradient)"
          strokeWidth="1.3"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: [0, 1, 1], opacity: [0, 0.7, 0] }}
          transition={{ duration: 12 + index * 3, delay: index * 2.4, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </svg>
  );
}

export function GlowingBorder({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`glowing-border-shell ${className}`}><div className="glowing-border-content">{children}</div></div>;
}

export function Card3D({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [7, -7]), { stiffness: 160, damping: 18 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-7, 7]), { stiffness: 160, damping: 18 });

  function handleMove(event: MouseEvent<HTMLDivElement>) {
    const bounds = ref.current?.getBoundingClientRect();
    if (!bounds) return;
    x.set((event.clientX - bounds.left) / bounds.width - 0.5);
    y.set((event.clientY - bounds.top) / bounds.height - 0.5);
  }

  function handleLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      ref={ref}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={className}
    >
      <div style={{ transform: "translateZ(18px)" }}>{children}</div>
    </motion.div>
  );
}

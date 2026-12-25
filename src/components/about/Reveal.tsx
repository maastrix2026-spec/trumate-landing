"use client";

import type { ElementType, ReactNode } from "react";
import { useInView } from "./useInView";

type Direction = "up" | "left" | "right" | "none";

const HIDDEN: Record<Direction, string> = {
  up: "opacity-0 translate-y-8",
  left: "opacity-0 -translate-x-8",
  right: "opacity-0 translate-x-8",
  none: "opacity-0",
};

type RevealProps = {
  children: ReactNode;
  /** Milliseconds to wait before playing, handy for staggering a list */
  delay?: number;
  direction?: Direction;
  className?: string;
  as?: ElementType;
};

export default function Reveal({
  children,
  delay = 0,
  direction = "up",
  className = "",
  as: Tag = "div",
}: RevealProps) {
  const { ref, inView } = useInView<HTMLElement>();

  return (
    <Tag
      ref={ref}
      style={{ transitionDelay: inView ? `${delay}ms` : "0ms" }}
      className={`transition-[opacity,translate] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:translate-x-0 motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
        inView ? "translate-x-0 translate-y-0 opacity-100" : HIDDEN[direction]
      } ${className}`}
    >
      {children}
    </Tag>
  );
}

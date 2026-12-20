import type { ReactNode } from "react";
import Reveal from "./Reveal";

export function Section({
  id,
  className = "",
  children,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`py-16 sm:py-24 ${className}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">{children}</div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "dark",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  /** "light" is for use on the dark green panel */
  tone?: "dark" | "light";
}) {
  const centered = align === "center";
  const light = tone === "light";

  return (
    <Reveal className={`max-w-2xl ${centered ? "mx-auto text-center" : ""}`}>
      {eyebrow && (
        <p
          className={`mb-3 text-sm font-medium ${
            light ? "text-amber-200/80" : "text-[#2F5A24]"
          }`}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={`font-serif text-3xl leading-tight tracking-tight sm:text-4xl ${
          light ? "text-amber-50" : "text-[#1C3516]"
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`mt-4 text-base leading-7 ${
            light ? "text-stone-300" : "text-stone-600"
          }`}
        >
          {description}
        </p>
      )}
    </Reveal>
  );
}

"use client";

import { useInView } from "./useInView";

/** Desktop-only line running through the step circles, drawn left to right once visible */
export default function StepsLine() {
  const { ref, inView } = useInView<HTMLDivElement>(0.3);

  return (
    <div
      ref={ref}
      aria-hidden
      className="absolute inset-x-[10%] top-0 hidden h-12 lg:block"
    >
      <div className="absolute inset-x-0 top-6 h-px bg-stone-300">
        <div
          className={`h-full origin-left bg-[#1C3516] transition-transform duration-[1800ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:scale-x-100 motion-reduce:transition-none ${
            inView ? "scale-x-100" : "scale-x-0"
          }`}
        />
      </div>
    </div>
  );
}

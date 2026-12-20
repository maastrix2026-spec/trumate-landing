"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

type FaqItem = { q: string; a: string };

export default function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <ul className="divide-y divide-stone-200 border-y border-stone-200">
      {items.map((item, i) => {
        const open = openIndex === i;
        const buttonId = `faq-button-${i}`;
        const panelId = `faq-panel-${i}`;

        return (
          <li key={item.q}>
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenIndex(open ? null : i)}
                className="group flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C3516]"
              >
                <span
                  className={`text-base font-medium transition-colors sm:text-lg ${
                    open ? "text-[#1C3516]" : "text-stone-800 group-hover:text-[#1C3516]"
                  }`}
                >
                  {item.q}
                </span>
                <span
                  className={`flex size-8 shrink-0 items-center justify-center rounded-full ring-1 transition-all duration-300 ${
                    open
                      ? "rotate-45 bg-[#1C3516] text-white ring-[#1C3516]"
                      : "bg-white text-stone-600 ring-stone-300 group-hover:ring-[#1C3516]"
                  }`}
                >
                  <Plus className="size-4" />
                </span>
              </button>
            </h3>

            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              aria-hidden={!open}
              className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${
                open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <p className="max-w-2xl pb-6 pr-12 text-[15px] leading-7 text-stone-600">
                  {item.a}
                </p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

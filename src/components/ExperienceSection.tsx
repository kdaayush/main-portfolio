"use client";

import { useEffect, useRef, useState } from "react";
import { portfolioData } from "@/data/portfolio";
import { setExperienceFocus } from "@/lib/scrollState";

export function ExperienceSection() {
  const [activeRow, setActiveRow] = useState(0);
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const rowRefs = useRef<Array<HTMLLIElement | null>>([]);
  const lastScrolledRowRef = useRef(0);

  const highlightedIndex = hoveredRow !== null ? hoveredRow : activeRow;

  useEffect(() => {
    setExperienceFocus(highlightedIndex);
  }, [highlightedIndex]);

  useEffect(() => {
    const updateActiveByScroll = () => {
      const section = document.getElementById("experience");
      if (!section) return;
      const secRect = section.getBoundingClientRect();
      if (secRect.bottom < 0 || secRect.top > window.innerHeight) return;

      const focalY = window.innerHeight * 0.5;
      let closestIdx = 0;
      let closestDist = Infinity;

      rowRefs.current.forEach((el, idx) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const center = r.top + r.height * 0.5;
        const d = Math.abs(center - focalY);
        if (d < closestDist) {
          closestDist = d;
          closestIdx = idx;
        }
      });

      if (closestIdx !== lastScrolledRowRef.current) {
        lastScrolledRowRef.current = closestIdx;
        setActiveRow(closestIdx);
      }
    };

    window.addEventListener("scroll", updateActiveByScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateActiveByScroll);
  }, []);

  return (
    <section
      id="experience"
      data-chapter="experience"
      aria-labelledby="experience-heading"
      className="mx-auto max-w-7xl scroll-mt-24 border-t border-[#f4efe6]/10 px-6 py-16 lg:px-10 lg:py-24"
    >
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="mb-10">
            <p className="font-mono-label text-xs tracking-[0.22em] text-accent uppercase">
              Chapter 04 — Leadership &amp; Recognition
            </p>
            <h2
              id="experience-heading"
              className="font-display mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#f4efe6] sm:text-5xl"
            >
              Experience
            </h2>
          </div>

          <ol className="divide-y divide-[#f4efe6]/10 border-y border-[#f4efe6]/10">
            {portfolioData.experiences.map((item, idx) => {
              const isHighlighted = highlightedIndex === idx;
              return (
                <li
                  key={item.id}
                  ref={(el) => {
                    rowRefs.current[idx] = el;
                  }}
                  onMouseEnter={() => setHoveredRow(idx)}
                  onMouseLeave={() => setHoveredRow(null)}
                  onFocus={() => setHoveredRow(idx)}
                  onBlur={() => setHoveredRow(null)}
                  tabIndex={0}
                  data-exp-index={idx}
                  data-exp-active={isHighlighted ? "true" : "false"}
                  className={`grid cursor-default gap-x-2 gap-y-3 py-6 transition-colors focus:outline-none sm:grid-cols-12 sm:items-baseline sm:py-7 ${
                    isHighlighted ? "bg-accent/[0.04]" : ""
                  }`}
                >
                  <span
                    className={`font-mono-label text-xs transition-colors sm:col-span-2 ${
                      isHighlighted ? "text-accent" : "text-[#6e675d]"
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <h3 className="font-display text-lg font-medium tracking-tight text-[#f4efe6] sm:col-span-4">
                    {item.role}
                  </h3>
                  <p className="text-sm text-[#f4efe6]/80 sm:col-span-3">
                    {item.organization}
                  </p>
                  <p className="font-mono-label text-xs tracking-[0.14em] text-accent uppercase sm:col-span-3 sm:text-right">
                    {item.periodOrMetric}
                  </p>
                  <p className="text-sm leading-relaxed text-[#a39b8f] sm:col-span-10 sm:col-start-3">
                    {item.scope}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="hidden min-h-[360px] lg:col-span-6 lg:block" aria-hidden="true" />
      </div>
    </section>
  );
}

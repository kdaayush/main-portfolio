"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { portfolioData } from "@/data/portfolio";

export function Navbar() {
  const [activeSection, setActiveSection] = useState<string>("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const resumeUrl = portfolioData.links.resumeUrl.trim();
  const hasResume = Boolean(resumeUrl);

  useEffect(() => {
    const sectionIds = portfolioData.navItems.map((item) => item.id);

    const computeActiveSection = () => {
      if (window.scrollY < 140) {
        setActiveSection("");
        return;
      }

      const focalY = window.innerHeight * 0.38;
      let matched = "";

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= focalY && rect.bottom > focalY) {
          matched = id;
          break;
        }
        if (rect.top <= focalY) {
          matched = id;
        }
      }

      setActiveSection(matched);
    };

    computeActiveSection();
    window.addEventListener("scroll", computeActiveSection, { passive: true });
    window.addEventListener("resize", computeActiveSection, { passive: true });

    return () => {
      window.removeEventListener("scroll", computeActiveSection);
      window.removeEventListener("resize", computeActiveSection);
    };
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[#f4efe6]/[0.08] bg-[#0b0a09]/85 backdrop-blur-sm">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10"
      >
        <a
          href="#top"
          className="font-mono-label flex items-center gap-3 text-xs font-medium tracking-[0.2em] text-[#f4efe6] uppercase focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
          <span>{portfolioData.profile.name}</span>
        </a>

        <ul className="hidden items-center gap-8 md:flex">
          {portfolioData.navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <li key={item.id}>
                <a
                  href={item.href}
                  aria-current={isActive ? "location" : undefined}
                  className={`font-mono-label text-xs tracking-[0.16em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent ${
                    isActive
                      ? "text-accent"
                      : "text-[#a39b8f] hover:text-[#f4efe6]"
                  }`}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
          {hasResume && (
            <li>
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-label inline-flex items-center gap-1.5 border border-accent/50 bg-accent/10 px-3.5 py-1.5 text-xs tracking-[0.16em] text-accent uppercase transition-colors hover:border-accent hover:bg-accent hover:text-[#0b0a09] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              >
                <span>Resume</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </li>
          )}
        </ul>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-menu"
          className="inline-flex h-9 w-9 items-center justify-center border border-[#f4efe6]/15 text-[#f4efe6] transition-colors hover:border-accent md:hidden"
        >
          {mobileOpen ? (
            <X className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Menu className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </nav>

      {mobileOpen && (
        <div
          id="mobile-nav-menu"
          className="border-t border-[#f4efe6]/10 bg-[#0b0a09] px-6 py-4 md:hidden"
        >
          <ul className="flex flex-col gap-3">
            {portfolioData.navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={isActive ? "location" : undefined}
                    className={`font-mono-label block py-1.5 text-xs tracking-[0.18em] uppercase ${
                      isActive ? "text-accent" : "text-[#a39b8f] hover:text-[#f4efe6]"
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
            {hasResume && (
              <li className="pt-1">
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="font-mono-label inline-flex items-center gap-1.5 border border-accent/50 bg-accent/10 px-3.5 py-2 text-xs tracking-[0.18em] text-accent uppercase transition-colors hover:border-accent hover:bg-accent hover:text-[#0b0a09]"
                >
                  <span>Resume</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            )}
          </ul>
        </div>
      )}
    </header>
  );
}

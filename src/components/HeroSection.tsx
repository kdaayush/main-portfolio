import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { GitHubIcon, LinkedInIcon } from "./BrandIcons";

export function HeroSection() {
  const { profile, links } = portfolioData;
  const hasResume = Boolean(links.resumeUrl.trim());
  const hasGithub = Boolean(links.githubUrl.trim());
  const hasLinkedin = Boolean(links.linkedinUrl.trim());

  return (
    <section
      id="top"
      data-chapter="hero"
      aria-label="Introduction"
      className="relative mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-center px-6 pt-24 pb-14 text-center lg:px-10"
    >
      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center px-2 py-8 sm:px-10 sm:py-12">
        {/* Radial obsidian vignette behind centered hero text (lighter on mobile so 3D particles pop) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-4 -inset-y-8 -z-10 opacity-60 md:-inset-x-12 md:-inset-y-10 md:opacity-100"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(11, 10, 9, 0.72) 0%, rgba(11, 10, 9, 0.44) 52%, transparent 78%)",
          }}
        />

        <p className="font-mono-label mb-5 flex items-center justify-center gap-3 text-[11px] tracking-[0.18em] text-[#a39b8f] uppercase sm:mb-6 sm:text-xs sm:tracking-[0.22em] lg:whitespace-nowrap">
          <span className="inline-block h-px w-6 shrink-0 bg-accent sm:w-8" aria-hidden="true" />
          <span>BTECH CSE · SRMIST · {profile.education.graduationYear}</span>
        </p>

        <h1 className="font-display max-w-full text-[clamp(2.55rem,9.8vw,7.75rem)] font-bold leading-[0.90] tracking-[-0.04em] text-[#f4efe6]">
          <span className="block">{profile.firstName}</span>
          <span className="block text-[#f4efe6]/90">
            {profile.lastName}
            <span className="text-accent">.</span>
          </span>
        </h1>

        <p className="mt-6 max-w-xl text-base leading-relaxed text-[#a39b8f] sm:mt-8 sm:text-xl">
          {profile.headline}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:mt-10 sm:gap-4">
          <a
            href="#projects"
            className="font-mono-label inline-flex items-center gap-2.5 bg-accent px-6 py-3.5 text-xs font-semibold tracking-[0.16em] text-[#0b0a09] uppercase transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <span>Selected Work</span>
            <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
          </a>

          <a
            href="#contact"
            className="font-mono-label inline-flex items-center gap-2 border border-[#f4efe6]/20 px-6 py-3.5 text-xs font-medium tracking-[0.16em] text-[#f4efe6] uppercase transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <span>Contact</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>

          {hasResume && (
            <a
              href={links.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-label inline-flex items-center gap-2 border border-[#f4efe6]/20 px-5 py-3.5 text-xs font-medium tracking-[0.16em] text-[#a39b8f] uppercase transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              <span>Resume</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}

          {hasGithub && (
            <a
              href={links.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="inline-flex h-11 w-11 items-center justify-center border border-[#f4efe6]/15 text-[#a39b8f] transition-colors hover:border-accent hover:text-[#f4efe6]"
            >
              <GitHubIcon className="h-4 w-4" />
            </a>
          )}

          {hasLinkedin && (
            <a
              href={links.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              className="inline-flex h-11 w-11 items-center justify-center border border-[#f4efe6]/15 text-[#a39b8f] transition-colors hover:border-accent hover:text-[#f4efe6]"
            >
              <LinkedInIcon className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>

      {/* Editorial bottom strip */}
      <div className="mt-14 grid w-full max-w-4xl gap-6 border-t border-[#f4efe6]/10 pt-6 sm:grid-cols-3">
        <div>
          <span className="font-mono-label block text-[11px] tracking-[0.18em] text-[#6e675d] uppercase">
            Origin
          </span>
          <p className="mt-1 text-sm text-[#f4efe6]">From {profile.origin}</p>
        </div>
        <div>
          <span className="font-mono-label block text-[11px] tracking-[0.18em] text-[#6e675d] uppercase">
            Institution
          </span>
          <p className="mt-1 text-sm text-[#f4efe6]">
            {profile.education.institution}, {profile.education.city}
          </p>
        </div>
        <div>
          <span className="font-mono-label block text-[11px] tracking-[0.18em] text-[#6e675d] uppercase">
            Graduation
          </span>
          <p className="mt-1 text-sm text-[#f4efe6]">
            Graduating {profile.education.graduationYear}
          </p>
        </div>
      </div>
    </section>
  );
}

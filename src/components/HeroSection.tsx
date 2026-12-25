import { ArrowDownRight, ArrowUpRight, Download } from "lucide-react";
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
      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-6 py-10 sm:px-12 sm:py-12">
        {/* Radial obsidian vignette behind centered hero text for crisp readability */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-12 -inset-y-10 -z-10"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(11, 10, 9, 0.72) 0%, rgba(11, 10, 9, 0.44) 52%, transparent 78%)",
          }}
        />

        <p className="font-mono-label mb-6 flex items-center justify-center gap-3 text-xs tracking-[0.22em] text-[#a39b8f] uppercase lg:whitespace-nowrap">
          <span className="inline-block h-px w-8 shrink-0 bg-accent" aria-hidden="true" />
          <span>BTECH CSE (AI &amp; ML) · SRMIST · {profile.education.graduationYear}</span>
        </p>

        <h1 className="font-display text-[clamp(3.25rem,9vw,7.75rem)] font-bold leading-[0.88] tracking-[-0.04em] text-[#f4efe6]">
          <span className="block">{profile.firstName}</span>
          <span className="block text-[#f4efe6]/90">
            {profile.lastName}
            <span className="text-accent">.</span>
          </span>
        </h1>

        <p className="mt-8 max-w-xl text-lg leading-relaxed text-[#a39b8f] sm:text-xl">
          {profile.headline}
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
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
              download
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-label inline-flex items-center gap-2 border border-[#f4efe6]/20 px-5 py-3.5 text-xs font-medium tracking-[0.16em] text-[#a39b8f] uppercase transition-colors hover:border-[#f4efe6]/50 hover:text-[#f4efe6]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Resume</span>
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
            Academic Standing
          </span>
          <p className="mt-1 text-sm text-[#f4efe6]">
            CGPA {profile.education.cgpa} · Graduating {profile.education.graduationYear}
          </p>
        </div>
      </div>
    </section>
  );
}

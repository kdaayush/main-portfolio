"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, ArrowUpRight, X } from "lucide-react";
import type { ProjectItem } from "@/data/portfolio";
import { GitHubIcon } from "./BrandIcons";

interface ProjectsInteractiveProps {
  projects: ProjectItem[];
  availableScreenshots: Record<string, boolean>;
}

function ProjectChapterCard({
  project,
  alignRight,
  showSectionHeading,
  onSelect,
}: {
  project: ProjectItem;
  alignRight: boolean;
  showSectionHeading: boolean;
  onSelect: (project: ProjectItem) => void;
}) {
  const hasGithub = Boolean(project.githubUrl?.trim());
  const hasDemo = Boolean(project.demoUrl?.trim());
  const chapterText = project.chapter.match(/^\d+$/)
    ? `Chapter ${project.chapter}`
    : project.chapter;

  const content = (
    <div className={alignRight ? "lg:col-span-6 lg:col-start-7" : "lg:col-span-6"}>
      {showSectionHeading && (
        <div className="mb-8 border-b border-[#f4efe6]/10 pb-5">
          <p className="font-mono-label text-xs tracking-[0.22em] text-accent uppercase">
            Selected Systems
          </p>
          <h2
            id="projects-heading"
            className="font-display mt-2 text-2xl font-semibold tracking-[-0.03em] text-[#f4efe6] sm:text-3xl"
          >
            Featured Work
          </h2>
        </div>
      )}

      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect(project)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect(project);
          }
        }}
        aria-label={`Open case study for ${project.title}`}
        className="group cursor-pointer border border-[#f4efe6]/12 bg-[#141210]/55 p-6 transition-all duration-200 hover:-translate-y-1 hover:border-accent/50 hover:bg-[#141210]/85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono-label text-xs tracking-[0.22em] text-accent uppercase">
              {chapterText}
            </span>
            {project.badge && (
              <span className="font-mono-label text-xs tracking-[0.14em] text-[#a39b8f] uppercase">
                {project.badge}
              </span>
            )}
          </div>

          <span className="font-mono-label inline-flex items-center gap-1.5 text-[11px] tracking-[0.16em] text-accent uppercase transition-transform duration-200 group-hover:translate-x-1">
            <span>View Case Study</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>

        <h3
          id={`${project.id}-heading`}
          className="font-display mt-4 text-3xl font-bold tracking-[-0.035em] text-[#f4efe6] sm:text-5xl"
        >
          {project.title}
        </h3>

        <p className="mt-2 text-base font-medium text-[#f4efe6]/80 sm:text-lg">
          {project.subtitle}
        </p>

        <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#a39b8f] sm:text-base">
          {project.description}
        </p>

        <div className="mt-7">
          <span className="font-mono-label block text-[11px] tracking-[0.18em] text-[#6e675d] uppercase">
            Stack
          </span>
          <ul
            aria-label={`${project.title} stack`}
            className="mt-3 flex flex-wrap gap-2"
          >
            {project.stack.map((tech) => (
              <li
                key={tech}
                className="font-mono-label border border-[#f4efe6]/15 bg-[#0b0a09]/85 px-3 py-1.5 text-xs text-[#f4efe6]"
              >
                {tech}
              </li>
            ))}
          </ul>
        </div>

        {/* Conceptual topology legend */}
        <div className="mt-7 border border-[#f4efe6]/10 bg-[#0b0a09]/65 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f4efe6]/10 pb-2.5">
            <span className="font-mono-label text-[11px] tracking-[0.16em] text-accent uppercase">
              System Nodes
            </span>
            <span className="font-mono-label text-[10px] tracking-[0.12em] text-[#a39b8f] uppercase">
              {project.visualisationLabel}
            </span>
          </div>
          <ul className="mt-3 flex flex-wrap gap-2">
            {project.visualisationNodes.map((node) => (
              <li
                key={node}
                className="font-mono-label inline-flex items-center gap-2 border border-[#f4efe6]/10 bg-[#141210]/70 px-2.5 py-1 text-[11px] text-[#f4efe6]/90"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                {node}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <span className="font-mono-label inline-flex items-center gap-2 border border-accent/40 bg-accent/10 px-4 py-2.5 text-xs font-medium tracking-[0.16em] text-[#f4efe6] uppercase transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-[#0b0a09]">
            <span>Case Study</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>

          {hasGithub && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="font-mono-label inline-flex items-center gap-2 border border-[#f4efe6]/20 px-4 py-2.5 text-xs font-medium tracking-[0.16em] text-[#f4efe6] uppercase transition-colors hover:border-accent hover:text-accent"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              <span>GitHub</span>
            </a>
          )}

          {hasDemo && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="font-mono-label inline-flex items-center gap-2 bg-accent px-4 py-2.5 text-xs font-semibold tracking-[0.16em] text-[#0b0a09] uppercase transition-colors hover:bg-accent-hover"
            >
              <span>Live Demo</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <article
      id={project.id}
      data-chapter={project.id}
      aria-labelledby={`${project.id}-heading`}
      className="flex min-h-[118vh] flex-col justify-center border-t border-[#f4efe6]/10 py-14 lg:py-20"
    >
      <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
        {alignRight ? (
          <>
            <div className="hidden min-h-[280px] lg:col-span-6 lg:block" aria-hidden="true" />
            {content}
          </>
        ) : (
          <>
            {content}
            <div className="hidden min-h-[280px] lg:col-span-6 lg:block" aria-hidden="true" />
          </>
        )}
      </div>
    </article>
  );
}

export function ProjectsInteractive({
  projects,
  availableScreenshots,
}: ProjectsInteractiveProps) {
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [failedScreenshotId, setFailedScreenshotId] = useState<string | null>(null);

  const closeDrawer = useCallback(() => {
    setActiveProject(null);
  }, []);

  useEffect(() => {
    if (!activeProject) return;

    const prevOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeDrawer();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeProject, closeDrawer]);

  const showScreenshot = Boolean(
    activeProject?.caseStudy.screenshot &&
      availableScreenshots[activeProject.id] &&
      failedScreenshotId !== activeProject.id
  );

  return (
    <>
      {projects.map((project, index) => (
        <ProjectChapterCard
          key={project.id}
          project={project}
          alignRight={index % 2 === 1}
          showSectionHeading={index === 0}
          onSelect={(proj) => {
            setFailedScreenshotId(null);
            setActiveProject(proj);
          }}
        />
      ))}

      {activeProject &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-study-drawer-title"
            data-lenis-prevent
          >
            {/* Backdrop */}
            <div
              aria-hidden="true"
              onClick={closeDrawer}
              className="fixed inset-0 bg-[#0b0a09]/80 backdrop-blur-sm transition-opacity"
            />

            {/* Slide-over drawer */}
            <div
              data-lenis-prevent
              className="relative z-10 h-full w-full max-w-2xl overflow-y-auto overscroll-contain border-l border-[#f4efe6]/15 bg-[#11100e] px-5 py-6 text-[#f4efe6] shadow-2xl sm:p-10"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#f4efe6]/10 pb-6">
                <div>
                  <p className="font-mono-label text-xs tracking-[0.2em] text-accent uppercase">
                    Engineering Case Study
                    {activeProject.badge ? ` · ${activeProject.badge}` : ""}
                  </p>
                  <h3
                    id="case-study-drawer-title"
                    className="font-display mt-2.5 text-3xl font-bold tracking-[-0.03em] text-[#f4efe6] sm:text-4xl"
                  >
                    {activeProject.title}
                  </h3>
                  <p className="mt-1.5 text-sm font-medium text-[#a39b8f] sm:text-base">
                    {activeProject.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Close case study drawer"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#f4efe6]/15 text-[#a39b8f] transition-colors hover:border-accent hover:text-[#f4efe6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                {activeProject.stack.map((tech) => (
                  <span
                    key={tech}
                    className="font-mono-label border border-[#f4efe6]/15 bg-[#0b0a09] px-2.5 py-1 text-xs text-[#f4efe6]"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              {/* Optional preview screenshot slot — hides gracefully when absent */}
              {showScreenshot && activeProject.caseStudy.screenshot && (
                <div className="mt-6 overflow-hidden border border-[#f4efe6]/12 bg-[#0b0a09]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeProject.caseStudy.screenshot}
                    alt={
                      activeProject.caseStudy.screenshotAlt ??
                      `${activeProject.title} screenshot`
                    }
                    onError={() => setFailedScreenshotId(activeProject.id)}
                    className="h-auto w-full object-cover"
                  />
                </div>
              )}

              <div className="mt-8 space-y-7">
                <section aria-labelledby="cs-problem">
                  <h4
                    id="cs-problem"
                    className="font-mono-label text-xs tracking-[0.18em] text-accent uppercase"
                  >
                    01 · Problem Statement
                  </h4>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#f4efe6]/90 sm:text-base">
                    {activeProject.caseStudy.problemStatement}
                  </p>
                </section>

                <section aria-labelledby="cs-arch">
                  <h4
                    id="cs-arch"
                    className="font-mono-label text-xs tracking-[0.18em] text-accent uppercase"
                  >
                    02 · Architecture &amp; Stack Decisions
                  </h4>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#f4efe6]/90 sm:text-base">
                    {activeProject.caseStudy.architectureDecisions}
                  </p>
                </section>

                <section aria-labelledby="cs-pipeline">
                  <h4
                    id="cs-pipeline"
                    className="font-mono-label text-xs tracking-[0.18em] text-accent uppercase"
                  >
                    03 · {activeProject.caseStudy.pipelineOrApiDesign.title}
                  </h4>
                  <ul className="mt-3 space-y-2.5 border-l border-[#f4efe6]/15 pl-4">
                    {activeProject.caseStudy.pipelineOrApiDesign.items.map((item) => (
                      <li
                        key={item}
                        className="text-sm leading-relaxed text-[#a39b8f] sm:text-base"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </section>

                <section
                  aria-labelledby="cs-challenge"
                  className="border-l-2 border-accent bg-accent/[0.04] p-4 sm:p-5"
                >
                  <h4
                    id="cs-challenge"
                    className="font-mono-label text-xs tracking-[0.18em] text-accent uppercase"
                  >
                    04 · Hardest Engineering Challenge
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[#f4efe6]/95 sm:text-base">
                    {activeProject.caseStudy.hardestChallenge}
                  </p>
                </section>
              </div>

              {(Boolean(activeProject.githubUrl?.trim()) ||
                Boolean(activeProject.demoUrl?.trim())) && (
                <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#f4efe6]/10 pt-6">
                  {activeProject.githubUrl?.trim() && (
                    <a
                      href={activeProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono-label inline-flex items-center gap-2 border border-[#f4efe6]/20 px-5 py-3 text-xs font-medium tracking-[0.16em] text-[#f4efe6] uppercase transition-colors hover:border-accent hover:text-accent"
                    >
                      <GitHubIcon className="h-3.5 w-3.5" />
                      <span>View Repository</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}

                  {activeProject.demoUrl?.trim() && (
                    <a
                      href={activeProject.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono-label inline-flex items-center gap-2 bg-accent px-5 py-3 text-xs font-semibold tracking-[0.16em] text-[#0b0a09] uppercase transition-colors hover:bg-accent-hover"
                    >
                      <span>Live Demo</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

import { ArrowUpRight } from "lucide-react";
import { portfolioData, type ProjectItem } from "@/data/portfolio";
import { GitHubIcon } from "./BrandIcons";

function ProjectChapter({
  project,
  alignRight,
  showSectionHeading,
}: {
  project: ProjectItem;
  alignRight: boolean;
  showSectionHeading: boolean;
}) {
  const hasGithub = Boolean(project.githubUrl?.trim());
  const hasDemo = Boolean(project.demoUrl?.trim());
  const hasMyPart = Boolean(project.myPart?.trim());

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

      <div className="flex flex-wrap items-center gap-3">
        <span className="font-mono-label text-xs tracking-[0.22em] text-accent uppercase">
          Chapter {project.chapter}
        </span>
        {project.badge && (
          <span className="font-mono-label text-xs tracking-[0.16em] text-[#a39b8f] uppercase">
            {project.badge}
          </span>
        )}
      </div>

      <h3
        id={`${project.id}-heading`}
        className="font-display mt-4 text-4xl font-bold tracking-[-0.035em] text-[#f4efe6] sm:text-6xl"
      >
        {project.title}
      </h3>

      <p className="mt-2 text-lg font-medium text-[#f4efe6]/80">
        {project.subtitle}
      </p>

      <p className="mt-6 max-w-xl text-base leading-relaxed text-[#a39b8f] sm:text-lg">
        {project.description}
      </p>

      {hasMyPart && (
        <div className="mt-6 border-l-2 border-accent pl-5">
          <span className="font-mono-label block text-[11px] tracking-[0.18em] text-accent uppercase">
            My Part
          </span>
          <p className="mt-1.5 text-sm leading-relaxed text-[#f4efe6]/90 sm:text-base">
            {project.myPart}
          </p>
        </div>
      )}

      <div className="mt-8">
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
              className="font-mono-label border border-[#f4efe6]/15 bg-[#141210]/85 px-3 py-1.5 text-xs text-[#f4efe6]"
            >
              {tech}
            </li>
          ))}
        </ul>
      </div>

      {/* Conceptual topology legend — explicitly labelled as a visualisation, not live data */}
      <div className="mt-8 border border-[#f4efe6]/10 bg-[#141210]/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f4efe6]/10 pb-2.5">
          <span className="font-mono-label text-[11px] tracking-[0.16em] text-accent uppercase">
            3D Scene Nodes
          </span>
          <span className="font-mono-label text-[10px] tracking-[0.12em] text-[#a39b8f] uppercase">
            {project.visualisationLabel}
          </span>
        </div>
        <ul className="mt-3 flex flex-wrap gap-2">
          {project.visualisationNodes.map((node) => (
            <li
              key={node}
              className="font-mono-label inline-flex items-center gap-2 border border-[#f4efe6]/10 bg-[#0b0a09]/70 px-2.5 py-1 text-[11px] text-[#f4efe6]/90"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              {node}
            </li>
          ))}
        </ul>
      </div>

      {(hasGithub || hasDemo) && (
        <div className="mt-8 flex flex-wrap items-center gap-4">
          {hasGithub && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-label inline-flex items-center gap-2 border border-[#f4efe6]/20 px-5 py-3 text-xs font-medium tracking-[0.16em] text-[#f4efe6] uppercase transition-colors hover:border-accent hover:text-accent"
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
              className="font-mono-label inline-flex items-center gap-2 bg-accent px-5 py-3 text-xs font-semibold tracking-[0.16em] text-[#0b0a09] uppercase transition-colors hover:bg-accent-hover"
            >
              <span>Live Demo</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      )}
    </div>
  );

  return (
    <article
      id={project.id}
      data-chapter={project.id}
      aria-labelledby={`${project.id}-heading`}
      className="flex min-h-[125vh] flex-col justify-center border-t border-[#f4efe6]/10 py-16 lg:py-20"
    >
      <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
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

export function ProjectsSection() {
  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="mx-auto max-w-7xl scroll-mt-24 px-6 lg:px-10"
    >
      {portfolioData.projects.map((project, index) => (
        <ProjectChapter
          key={project.id}
          project={project}
          alignRight={index % 2 === 1}
          showSectionHeading={index === 0}
        />
      ))}
    </section>
  );
}

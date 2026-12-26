import { existsSync } from "node:fs";
import { join } from "node:path";
import { portfolioData } from "@/data/portfolio";
import { ProjectsInteractive } from "./ProjectsInteractive";

export function ProjectsSection() {
  const availableScreenshots: Record<string, boolean> = {};

  for (const project of portfolioData.projects) {
    const relPath = project.caseStudy.screenshot;
    if (relPath) {
      const normalized = relPath.replace(/^\/+/, "");
      availableScreenshots[project.id] = existsSync(join(process.cwd(), "public", normalized));
    } else {
      availableScreenshots[project.id] = false;
    }
  }

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="mx-auto max-w-7xl scroll-mt-24 px-6 lg:px-10"
    >
      <ProjectsInteractive
        projects={portfolioData.projects}
        availableScreenshots={availableScreenshots}
      />
    </section>
  );
}

import { portfolioData } from "@/data/portfolio";

export function SkillsSection() {
  return (
    <section
      id="skills"
      data-chapter="skills"
      aria-labelledby="skills-heading"
      className="mx-auto max-w-7xl scroll-mt-24 border-t border-[#f4efe6]/10 px-6 py-16 lg:px-10 lg:py-24"
    >
      {/* Keep skills strictly in the right half so the Service Grid stays clear on the left */}
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="hidden lg:col-span-6 lg:block" aria-hidden="true" />

        <div className="lg:col-span-6">
          <div className="mb-10">
            <p className="font-mono-label text-xs tracking-[0.22em] text-accent uppercase">
              System Map
            </p>
            <h2
              id="skills-heading"
              className="font-display mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#f4efe6] sm:text-5xl"
            >
              Technical Capabilities
            </h2>
            <p className="font-mono-label mt-3 text-xs leading-relaxed tracking-wider text-[#a39b8f]">
              19 CORE TECHNOLOGIES ORGANIZED ACROSS LANGUAGES, BACKEND SERVICES, DATA STORES, AND ML.
            </p>
          </div>

          <div className="divide-y divide-[#f4efe6]/10 border-y border-[#f4efe6]/10">
            {portfolioData.skillGroups.map((group, idx) => (
              <div
                key={group.id}
                className="grid gap-4 py-5 sm:grid-cols-12 sm:items-center sm:py-6"
              >
                <div className="flex items-center gap-3 sm:col-span-4">
                  <span className="font-mono-label text-xs text-[#6e675d]">
                    0{idx + 1}
                  </span>
                  <h3 className="font-display text-base font-medium tracking-tight text-[#f4efe6]">
                    {group.label}
                  </h3>
                </div>

                <ul
                  aria-label={`${group.label} skills`}
                  className="flex flex-wrap gap-2 sm:col-span-8"
                >
                  {group.items.map((skill) => (
                    <li
                      key={skill}
                      className="font-mono-label inline-flex items-center gap-2 border border-[#f4efe6]/12 bg-[#141210]/85 px-3 py-1.5 text-xs tracking-wide text-[#f4efe6] transition-colors hover:border-accent"
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-accent"
                        aria-hidden="true"
                      />
                      <span>{skill}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

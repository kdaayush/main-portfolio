import { portfolioData } from "@/data/portfolio";

const TIER_INDICATOR_STYLES: Record<string, string> = {
  proficient: "bg-accent shadow-[0_0_8px_var(--accent)]",
  "working-knowledge": "bg-accent/65",
  familiar: "border border-accent/80 bg-transparent",
};

export function SkillsSection() {
  const totalSkills = portfolioData.skillGroups.reduce(
    (sum, group) => sum + group.items.length,
    0
  );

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
          <div className="mb-8">
            <p className="font-mono-label text-xs tracking-[0.22em] text-accent uppercase">
              System Map
            </p>
            <h2
              id="skills-heading"
              className="font-display mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#f4efe6] sm:text-5xl"
            >
              Technical Capabilities
            </h2>
            <p className="font-mono-label mt-3 text-xs leading-relaxed tracking-wider text-[#a39b8f] uppercase">
              {totalSkills} core technologies organized by hands-on proficiency tier.
            </p>

            {/* Compact Proficiency Legend */}
            <div
              aria-label="Proficiency tier legend"
              className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border border-[#f4efe6]/10 bg-[#141210]/65 px-3.5 py-2.5"
            >
              {portfolioData.skillGroups.map((group) => (
                <div key={group.id} className="inline-flex items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      TIER_INDICATOR_STYLES[group.id] ?? "bg-accent"
                    }`}
                    aria-hidden="true"
                  />
                  <span className="font-mono-label text-[11px] tracking-wide text-[#f4efe6]">
                    {group.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[#f4efe6]/10 border-y border-[#f4efe6]/10">
            {portfolioData.skillGroups.map((group, idx) => (
              <div
                key={group.id}
                className="grid gap-4 py-6 sm:grid-cols-12 sm:items-start sm:py-7"
              >
                <div className="space-y-1.5 sm:col-span-5">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono-label text-xs text-[#6e675d]">
                      0{idx + 1}
                    </span>
                    <h3 className="font-display text-base font-medium tracking-tight text-[#f4efe6]">
                      {group.label}
                    </h3>
                  </div>
                  <p className="font-mono-label pl-6 text-[11px] leading-relaxed text-[#a39b8f]">
                    {group.tierDescription}
                  </p>
                </div>

                <ul
                  aria-label={`${group.label} skills`}
                  className="flex flex-wrap gap-2 sm:col-span-7"
                >
                  {group.items.map((skill) => (
                    <li
                      key={skill}
                      className="font-mono-label inline-flex items-center gap-2 border border-[#f4efe6]/12 bg-[#141210]/85 px-3 py-1.5 text-xs tracking-wide text-[#f4efe6] transition-colors hover:border-accent"
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          TIER_INDICATOR_STYLES[group.id] ?? "bg-accent"
                        }`}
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

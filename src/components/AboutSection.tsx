import { portfolioData } from "@/data/portfolio";

export function AboutSection() {
  const { profile } = portfolioData;
  const hasLookingFor = Boolean(profile.lookingFor.trim());

  return (
    <section
      id="about"
      data-chapter="about"
      aria-labelledby="about-heading"
      className="mx-auto max-w-7xl scroll-mt-24 border-t border-[#f4efe6]/10 px-6 py-16 lg:px-10 lg:py-24"
    >
      {/* Text placed strictly in the right half so the Service Architecture Grid stays clear on the left */}
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="hidden lg:col-span-6 lg:block" aria-hidden="true" />

        <div className="space-y-8 lg:col-span-6">
          <div>
            <p className="font-mono-label text-xs tracking-[0.22em] text-accent uppercase">
              Chapter 01 — Profile
            </p>
            <h2
              id="about-heading"
              className="font-display mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#f4efe6] sm:text-5xl"
            >
              Backend rigor meets applied ML.
            </h2>
          </div>

          <p className="text-xl leading-relaxed text-[#f4efe6]/90 sm:text-2xl">
            {profile.summary}
          </p>

          <blockquote className="border-l-2 border-accent pl-5 text-base leading-relaxed text-[#f4efe6]/95 sm:text-lg">
            &ldquo;{profile.philosophy}&rdquo;
          </blockquote>

          <p className="max-w-2xl text-base leading-relaxed text-[#a39b8f]">
            Primary focus: <span className="text-[#f4efe6]">{profile.focus}</span>. Currently
            pursuing {profile.education.degree} at {profile.education.institution},{" "}
            {profile.education.city} (graduating {profile.education.graduationYear}).
          </p>

          {hasLookingFor && (
            <div className="border-l-2 border-accent pl-5">
              <span className="font-mono-label block text-[11px] tracking-[0.18em] text-accent uppercase">
                Currently Seeking
              </span>
              <p className="mt-1 text-base text-[#f4efe6]">{profile.lookingFor}</p>
            </div>
          )}

          <dl className="grid gap-6 border-t border-[#f4efe6]/10 pt-8 sm:grid-cols-3">
            <div>
              <dt className="font-mono-label text-[11px] tracking-[0.18em] text-[#6e675d] uppercase">
                Degree
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-[#f4efe6]">
                {profile.education.degree}
              </dd>
            </div>
            <div>
              <dt className="font-mono-label text-[11px] tracking-[0.18em] text-[#6e675d] uppercase">
                Graduation
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-[#f4efe6]">
                Class of {profile.education.graduationYear}
              </dd>
            </div>
            <div>
              <dt className="font-mono-label text-[11px] tracking-[0.18em] text-[#6e675d] uppercase">
                Origin
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-[#f4efe6]">
                From {profile.origin}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}

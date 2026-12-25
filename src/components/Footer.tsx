import { ArrowUp } from "lucide-react";
import { portfolioData } from "@/data/portfolio";

export function Footer() {
  return (
    <footer className="border-t border-[#f4efe6]/10 py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-6 sm:flex-row sm:items-center lg:px-10">
        <p className="font-mono-label text-xs tracking-[0.14em] text-[#6e675d] uppercase">
          &copy; {new Date().getFullYear()} {portfolioData.profile.name}
        </p>
        <a
          href="#top"
          className="font-mono-label inline-flex items-center gap-2 text-xs tracking-[0.16em] text-[#a39b8f] uppercase transition-colors hover:text-accent"
        >
          <span>Back to Top</span>
          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}

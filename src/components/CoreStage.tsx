"use client";

import { Component, useEffect, useSyncExternalStore, type ReactNode } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { ANIMATION_CONFIG } from "@/config/animation";
import { sampleStageRgb, scrollState } from "@/lib/scrollState";

const LazyCoreCanvas = dynamic(() => import("./CoreCanvas"), {
  ssr: false,
});

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: ReactNode; children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

let cachedWebGL: boolean | null = null;

function checkWebGL(): boolean {
  if (cachedWebGL !== null) return cachedWebGL;
  try {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("webgl2") || canvas.getContext("webgl");
    cachedWebGL = Boolean(ctx);
    ctx?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    cachedWebGL = false;
  }
  return cachedWebGL;
}

function subscribeEnvironment(callback: () => void) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = window.matchMedia("(max-width: 767px)");
  reducedMotion.addEventListener("change", callback);
  mobile.addEventListener("change", callback);
  return () => {
    reducedMotion.removeEventListener("change", callback);
    mobile.removeEventListener("change", callback);
  };
}

type RenderMode = "static" | "webgl-desktop" | "webgl-mobile";

function getClientRenderMode(): RenderMode {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return "static";
  }
  if (!checkWebGL()) {
    return "static";
  }
  return window.matchMedia("(max-width: 767px)").matches
    ? "webgl-mobile"
    : "webgl-desktop";
}

function getServerRenderMode(): RenderMode {
  return "static";
}

function StaticCoreFallback() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 flex items-center justify-end pr-8 opacity-45 lg:pr-24"
    >
      <div className="h-72 w-72 rounded-full bg-accent/15 blur-[100px]" />
    </div>
  );
}

const CHAPTER_TRANSITIONS = [
  "about",
  "traceforge",
  "pathway-explorer",
  "dipad",
  "experience",
  "contact",
] as const;

export function CoreStage() {
  const mode = useSyncExternalStore(
    subscribeEnvironment,
    getClientRenderMode,
    getServerRenderMode
  );

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const isReduced = mode === "static";
    const lenis = isReduced
      ? null
      : new Lenis({
        lerp: ANIMATION_CONFIG.scroll.lenisLerp,
        smoothWheel: true,
      });

    if (lenis) {
      lenis.on("scroll", ScrollTrigger.update);
    }

    const segmentProgress = [0, 0, 0, 0, 0, 0];
    const triggers: ScrollTrigger[] = [];

    const syncRootAccentVariables = (stage: number) => {
      const { primary, secondary } = sampleStageRgb(stage);
      const root = document.documentElement;
      root.style.setProperty("--accent", `rgb(${primary[0]}, ${primary[1]}, ${primary[2]})`);
      root.style.setProperty(
        "--accent-hover",
        `rgb(${secondary[0]}, ${secondary[1]}, ${secondary[2]})`
      );
    };

    const syncState = () => {
      const totalStage = segmentProgress.reduce((acc, v) => acc + v, 0);
      scrollState.stageProgress = totalStage;
      scrollState.activeIndex = Math.min(6, Math.max(0, Math.round(totalStage)));
      syncRootAccentVariables(totalStage);
    };

    CHAPTER_TRANSITIONS.forEach((chapter, index) => {
      const sectionEl = document.querySelector<HTMLElement>(`[data-chapter="${chapter}"]`);
      if (!sectionEl) return;
      const headingEl = sectionEl.querySelector<HTMLElement>("h2, h3") ?? sectionEl;

      const t = ScrollTrigger.create({
        trigger: headingEl,
        start: ANIMATION_CONFIG.scroll.transitionStart,
        end: ANIMATION_CONFIG.scroll.transitionEnd,
        scrub: ANIMATION_CONFIG.scroll.scrub,
        onUpdate: (self) => {
          segmentProgress[index] = self.progress;
          syncState();
        },
      });
      triggers.push(t);
    });

    const pathwayEl = document.querySelector<HTMLElement>(
      '[data-chapter="pathway-explorer"]'
    );
    if (pathwayEl) {
      const flightTrigger = ScrollTrigger.create({
        trigger: pathwayEl,
        start: "top 75%",
        end: "bottom 15%",
        scrub: ANIMATION_CONFIG.scroll.scrub,
        onUpdate: (self) => {
          scrollState.pathwayFlight = self.progress;
        },
      });
      triggers.push(flightTrigger);
    }

    const docTrigger = ScrollTrigger.create({
      trigger: document.documentElement,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        scrollState.docProgress = self.progress;
      },
    });
    triggers.push(docTrigger);

    const tick = (time: number) => {
      lenis?.raf(time * 1000);
    };

    if (lenis) {
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      syncState();
    });

    return () => {
      cancelAnimationFrame(rafId);
      triggers.forEach((t) => t.kill());
      if (lenis) {
        gsap.ticker.remove(tick);
        lenis.destroy();
      }
    };
  }, [mode]);

  if (mode === "static") {
    return <StaticCoreFallback />;
  }

  return (
    <WebGLErrorBoundary fallback={<StaticCoreFallback />}>
      <div
        aria-hidden="true"
        data-core-canvas="true"
        className="pointer-events-none fixed inset-0 z-0 h-screen w-screen"
      >
        <LazyCoreCanvas isMobile={mode === "webgl-mobile"} />
      </div>
    </WebGLErrorBoundary>
  );
}

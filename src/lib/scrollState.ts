import { ANIMATION_CONFIG } from "@/config/animation";

export type CoreStateName =
  | "ORBITAL CORE"
  | "SYSTEM MAP"
  | "TRACEFORGE ORBIT"
  | "PATHWAY EXPLORER"
  | "DIPAD PIPELINE"
  | "EXPERIENCE CLUSTERS"
  | "BEACON";

export const CORE_STATE_NAMES: CoreStateName[] = [
  "ORBITAL CORE",
  "SYSTEM MAP",
  "TRACEFORGE ORBIT",
  "PATHWAY EXPLORER",
  "DIPAD PIPELINE",
  "EXPERIENCE CLUSTERS",
  "BEACON",
];

export interface ScrollState {
  /** Continuous DOM-driven stage index from 0.0 (Hero) to 6.0 (Contact). */
  stageProgress: number;
  /** Local scroll progress (0..1) while scrolling through Pathway Explorer. */
  pathwayFlight: number;
  /** Whole document scroll progress (0..1). */
  docProgress: number;
  /** Discrete active state index (0..6). */
  activeIndex: number;
  /** Timestamp (performance.now()) of last successful Contact form submit. */
  contactSuccessAt: number;
  /** Active or hovered Experience row index (0..2). */
  activeExpIndex: number;
  /** Timestamp (performance.now()) when Experience row pulse was triggered. */
  expPulseAt: number;
}

export const scrollState: ScrollState = {
  stageProgress: 0,
  pathwayFlight: 0,
  docProgress: 0,
  activeIndex: 0,
  contactSuccessAt: -10000,
  activeExpIndex: 0,
  expPulseAt: -10000,
};

export function setExperienceFocus(index: number) {
  scrollState.activeExpIndex = index;
  scrollState.expPulseAt = performance.now();
}

export function hexToRgbBytes(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

const PARSED_STAGE_PALETTES = ANIMATION_CONFIG.colors.stages.map((s) => ({
  primary: hexToRgbBytes(s.primary),
  secondary: hexToRgbBytes(s.secondary),
}));

/** Samples smoothstep-interpolated [r, g, b] accent colors for a continuous stageProgress (0..5). */
export function sampleStageRgb(stageProgress: number): {
  primary: [number, number, number];
  secondary: [number, number, number];
  segIndex: number;
  smoothT: number;
} {
  const maxStage = PARSED_STAGE_PALETTES.length - 1;
  const clamped = Math.min(maxStage, Math.max(0, stageProgress));
  const segIndex = Math.min(maxStage - 1, Math.floor(clamped));
  const rawT = clamped >= maxStage ? 1 : clamped - segIndex;
  const smoothT = rawT * rawT * (3 - 2 * rawT);

  const a = PARSED_STAGE_PALETTES[segIndex];
  const b = PARSED_STAGE_PALETTES[segIndex + 1];

  const primary: [number, number, number] = [
    Math.round(a.primary[0] + (b.primary[0] - a.primary[0]) * smoothT),
    Math.round(a.primary[1] + (b.primary[1] - a.primary[1]) * smoothT),
    Math.round(a.primary[2] + (b.primary[2] - a.primary[2]) * smoothT),
  ];
  const secondary: [number, number, number] = [
    Math.round(a.secondary[0] + (b.secondary[0] - a.secondary[0]) * smoothT),
    Math.round(a.secondary[1] + (b.secondary[1] - a.secondary[1]) * smoothT),
    Math.round(a.secondary[2] + (b.secondary[2] - a.secondary[2]) * smoothT),
  ];

  return { primary, secondary, segIndex, smoothT };
}

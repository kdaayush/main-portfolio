export const ANIMATION_CONFIG = {
  colors: {
    /** Bone-white base particles kept constant across every 3D scene (#F5F5F0). */
    boneWhite: "#F5F5F0",
    /** Section-indexed primary and secondary accent colors matching ScrollTrigger stageProgress (0..5). */
    stages: [
      { id: "hero", primary: "#22C55E", secondary: "#4ADE80" },
      { id: "about-skills", primary: "#38BDF8", secondary: "#0EA5E9" },
      { id: "traceforge", primary: "#818CF8", secondary: "#A78BFA" },
      { id: "pathway-explorer", primary: "#818CF8", secondary: "#A78BFA" },
      { id: "dipad", primary: "#38BDF8", secondary: "#22C55E" },
      { id: "experience", primary: "#F97316", secondary: "#FB923C" },
      { id: "contact", primary: "#22C55E", secondary: "#4ADE80" },
    ],
  },
  heroPulse: {
    /** Seconds for one full Client -> Database -> Client round trip. */
    roundTripSeconds: 4.0,
    /** Pause duration in seconds between consecutive round trips. */
    pauseSeconds: 1.0,
  },
  sceneSpeeds: {
    /** Travelling pulse speed on Skills / System Map edges (cycles/sec). */
    systemMapPulseSpeed: 0.28,
    /** Travelling pulse speed on TraceForge edges (cycles/sec). */
    traceforgePulseSpeed: 0.38,
    /** Orbital angular speed for TraceForge clusters (rad/sec). */
    traceforgeOrbitSpeed: 0.16,
    /** Continuous curl/3D drift speed and amplitude (~3.5x stronger swirl). */
    curlSpeed: 0.42,
    curlAmplitude: 0.18,
    particleDriftSpeed: 0.32,
    particleDriftAmplitude: 0.085,
    /** Staggered per-cluster breathing (~3.5s cycle, +/-10% radius). */
    clusterBreathSpeed: 1.75,
    clusterBreathAmplitude: 0.105,
    /** Continuous orbital rotation speed for outer halo particles around cluster centers. */
    haloOrbitSpeed: 0.48,
    /** Mid-transition burst noise drift speed. */
    particleNoiseSpeed: 0.45,
    /** Gentle scene rotation & Hero sway speeds. */
    groupRotationSpeed: 0.06,
    heroSwaySpeed: 0.24,
  },
  pulsesAndSparks: {
    /** Speed multiplier for overlapping line pulses (3 staggered pulses active). */
    linePulseSpeedScale: 1.0,
    /** Length of glowing trail behind each line pulse (in UV edge units). */
    linePulseTrailLength: 0.26,
    /** Base opacity of connecting lines between pulses. */
    lineBaseAlpha: 0.38,
    /** Spark twinkle cycle speed (~0.4s flash per active window, ~12% particles active). */
    sparkSpeed: 2.6,
    /** Additional emissive/alpha boost during a spark flash. */
    sparkIntensity: 0.80,
  },
  idleSway: {
    /** Figure-8 camera/scene float speed (rad/sec) and amplitudes. */
    figure8Speed: 0.54,
    figure8AmpX: 0.20,
    figure8AmpY: 0.18,
    cameraFloatZ: 0.22,
    /** Slow Y-axis oscillation amplitude in radians (~0.12 rad = +/-7 deg). */
    rotationOscillationRad: 0.125,
  },
  ambientField: {
    /** Full-screen background ambient particle counts. */
    desktopCount: 420,
    mobileCount: 150,
    /** Ambient particle opacity range outside text column. */
    minOpacity: 0.20,
    maxOpacity: 0.38,
    /** Maximum opacity allowed behind the active text column. */
    textColumnMaxOpacity: 0.24,
    /** Continuous upward/diagonal float speed. */
    driftSpeed: 0.16,
    particleSizeMin: 7.5,
    particleSizeMax: 14.0,
  },
  ambientStreaks: {
    /** Number of staggered full-screen light streak lanes. */
    laneCount: 5,
    /** Seconds per streak cycle (~2.7s between streaks). */
    cycleSeconds: 2.7,
    /** Streak peak opacity outside text column. */
    opacity: 0.36,
    /** Maximum streak opacity behind text column. */
    textColumnMaxOpacity: 0.22,
  },
  mobile: {
    /** Point size multiplier on viewports < 768px to compensate for DPR=1 & lower count. */
    pointSizeBoost: 1.44,
    /** Alpha/brightness multiplier on viewports < 768px. */
    alphaBoost: 1.38,
    /** Minimum mobile visibility floor vs desktop text-column mask. */
    visibilityFloor: 0.56,
  },
  scroll: {
    /** GSAP ScrollTrigger scrub smoothing in seconds. */
    scrub: 1.5,
    /** Lenis smooth-wheel interpolation factor. */
    lenisLerp: 0.06,
    /** ~0.45 screen morph window that finishes when the next heading hits screen center. */
    transitionStart: "top 95%",
    transitionEnd: "top 50%",
  },
} as const;

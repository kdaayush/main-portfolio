"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ANIMATION_CONFIG } from "@/config/animation";
import { hexToRgbBytes, scrollState } from "@/lib/scrollState";

/* -------------------------------------------------------------------------- */
/*                                GLSL SHADERS                                */
/* -------------------------------------------------------------------------- */

const particleVertexShader = /* glsl */ `
  uniform float uStage;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uPixelRatio;
  uniform float uCurlSpeed;
  uniform float uCurlAmp;
  uniform float uDriftSpeed;
  uniform float uDriftAmp;
  uniform float uBreathSpeed;
  uniform float uBreathAmp;
  uniform float uHaloOrbitSpeed;
  uniform float uNoiseSpeed;
  uniform float uActiveExp;
  uniform float uExpPulseBoost;
  uniform vec2 uResolution;
  uniform float uIsMobile;
  uniform float uMobileSizeBoost;

  attribute vec3 aState1; // System Map (19 skill clusters)
  attribute vec3 aState2; // TraceForge (Core + 5 orbiting clusters)
  attribute vec3 aState3; // Pathway Explorer (Long branching 3D pathway)
  attribute vec3 aState4; // DIPAD (4-stage vision pipeline planes)
  attribute vec3 aState5; // Experience (3 large labelled clusters)
  attribute vec3 aState6; // Contact (Glowing beacon)
  attribute vec3 aLocalOffset; // Vector from each particle's cluster center
  attribute float aSeed;
  attribute float aMix;
  attribute float aOrbitFlag;
  attribute vec4 aClusterMeta; // x = clusterPhase, y = halo, z = micro, w = expIndex
  attribute vec3 aDipadMeta; // x = planeIndex (0..3), y = planeV (-0.72..0.72), z = activeClassNodeFlag

  varying float vMix;
  varying float vAlpha;
  varying float vBeaconBoost;
  varying float vExpHighlight;
  varying float vDipadScan;
  varying float vDipadClass;
  varying float vHalo;
  varying float vMicro;
  varying float vSeed;
  varying float vClusterPhase;

  vec3 safeNormalize3(vec3 v) {
    float len = length(v);
    return len > 0.0001 ? v / len : vec3(0.0, 1.0, 0.0);
  }

  vec2 safeNormalize2(vec2 v) {
    float len = length(v);
    return len > 0.0001 ? v / len : vec2(0.0, 1.0);
  }

  mat3 rotAxisAngle(vec3 axis, float angle) {
    vec3 a = normalize(axis);
    float s = sin(angle);
    float c = cos(angle);
    float oc = 1.0 - c;
    return mat3(
      oc * a.x * a.x + c,           oc * a.x * a.y - a.z * s,  oc * a.z * a.x + a.y * s,
      oc * a.x * a.y + a.z * s,     oc * a.y * a.y + c,        oc * a.y * a.z - a.x * s,
      oc * a.z * a.x - a.y * s,     oc * a.y * a.z + a.x * s,  oc * a.z * a.z + c
    );
  }

  vec3 curlDisplacement(vec3 p, float t) {
    vec3 q = p * 0.9 + vec3(t * 0.24, -t * 0.19, t * 0.17);
    float dx = sin(q.y * 1.9 + cos(q.z * 1.7)) - cos(q.z * 2.1 + sin(q.x * 1.5));
    float dy = sin(q.z * 1.8 + cos(q.x * 1.6)) - cos(q.x * 2.0 + sin(q.y * 1.4));
    float dz = sin(q.x * 2.0 + cos(q.y * 1.5)) - cos(q.y * 1.8 + sin(q.z * 1.6));
    return vec3(dx, dy, dz) * 0.55;
  }

  vec3 getHeroPosition() {
    float t = uTime * 0.22;
    vec3 drift = vec3(
      sin(t + aSeed * 19.3) * 0.28,
      cos(t * 0.85 + aSeed * 27.1) * 0.24,
      sin(t * 0.65 + aSeed * 13.7) * 0.22
    );
    return position + drift;
  }

  vec3 getTargetPosition(float s, out float localT) {
    float clamped = clamp(s, 0.0, 6.0);
    if (clamped >= 6.0) {
      localT = 1.0;
      return aState6;
    }

    float seg = floor(clamped);
    localT = fract(clamped);
    float m = smoothstep(0.06, 0.94, localT);

    float orbitW = smoothstep(0.55, 0.95, 1.0 - abs(clamped - 2.0));
    float orbitAngle = uTime * ${ANIMATION_CONFIG.sceneSpeeds.traceforgeOrbitSpeed.toFixed(4)} * aOrbitFlag * orbitW;
    float co = cos(orbitAngle);
    float si = sin(orbitAngle);
    vec3 state2Pos = vec3(
      aState2.x * co - aState2.z * si,
      aState2.y + sin(uTime * 0.55 + aSeed * 6.2831) * 0.04 * aOrbitFlag,
      aState2.x * si + aState2.z * co
    );

    vec3 heroPos = position;
    if (seg < 0.5) {
      heroPos = getHeroPosition();
    }

    vec3 posA = heroPos;
    vec3 posB = aState1;

    if (seg < 0.5) {
      posA = heroPos;
      posB = aState1;
    } else if (seg < 1.5) {
      posA = aState1;
      posB = state2Pos;
    } else if (seg < 2.5) {
      posA = state2Pos;
      posB = aState3;
    } else if (seg < 3.5) {
      posA = aState3;
      posB = aState4;
    } else if (seg < 4.5) {
      posA = aState4;
      posB = aState5;
    } else {
      posA = aState5;
      posB = aState6;
    }

    return mix(posA, posB, m);
  }

  void main() {
    float localT = 0.0;
    vec3 basePos = getTargetPosition(uStage, localT);

    float cPhase = aClusterMeta.x;
    float haloFlag = aClusterMeta.y;
    float microFlag = aClusterMeta.z;
    float expIndexAttr = aClusterMeta.w;

    // Subtle scroll transition burst so shapes stay recognisable
    float isEndpoint = step(5.999, uStage);
    float burst = sin(localT * 3.14159265) * (1.0 - isEndpoint);

    vec3 noiseVec = vec3(
      sin(aSeed * 43.1 + position.y * 2.7 + uTime * uNoiseSpeed),
      cos(aSeed * 29.7 + position.z * 2.3 - uTime * (uNoiseSpeed * 0.85)),
      sin(aSeed * 61.3 + position.x * 2.9 + uTime * (uNoiseSpeed * 0.7))
    );
    vec3 noiseDir = safeNormalize3(noiseVec + safeNormalize3(basePos) * 0.6);
    basePos += noiseDir * burst * (0.20 + aSeed * 0.24);

    float heroWeight = 1.0 - smoothstep(0.15, 0.85, uStage);
    float dipadWeight = smoothstep(0.55, 0.95, 1.0 - abs(uStage - 4.0));
    float expWeight = smoothstep(0.55, 0.95, 1.0 - abs(uStage - 5.0));
    float beaconMask = smoothstep(5.2, 6.0, uStage);

    // 1) Continuous outer halo orbital rotation around parent cluster center (inactive in open Hero & crisp DIPAD grid)
    vec3 haloOrbitAxis = normalize(vec3(0.18, 1.0, 0.14));
    vec3 rotatedOffset = rotAxisAngle(haloOrbitAxis, uTime * uHaloOrbitSpeed * (0.7 + aSeed * 0.6)) * aLocalOffset;
    float suppressClusterMotion = max(heroWeight, dipadWeight * 0.9);
    basePos += (rotatedOffset - aLocalOffset) * haloFlag * (1.0 - suppressClusterMotion);

    // 2) Noticeable staggered per-cluster breathing (+/-10.5% on ~3.6s cycle)
    float breathWave = sin(uTime * uBreathSpeed + cPhase) * uBreathAmp;
    basePos += aLocalOffset * breathWave * (1.0 - suppressClusterMotion);

    // 3) Stronger 3D curl swirl & individual orbital drift (softened inside structured DIPAD planes)
    float curlScale = uCurlAmp * mix(0.65 + haloFlag * 0.95, 1.15, heroWeight) * (1.0 - beaconMask * 0.35) * (1.0 - dipadWeight * 0.84);
    basePos += curlDisplacement(basePos, uTime * uCurlSpeed) * curlScale;
    basePos += vec3(
      cos(uTime * uDriftSpeed + aSeed * 6.2831),
      sin(uTime * uDriftSpeed * 0.85 + aSeed * 6.2831),
      sin(uTime * uDriftSpeed * 1.1 + aSeed * 6.2831)
    ) * uDriftAmp * mix(0.45 + haloFlag * 0.85, 1.15, heroWeight) * (1.0 - dipadWeight * 0.82);

    // DIPAD 4-Stage Pipeline animations: sequential plane scan + Plane 2 scanline + Plane 4 classification pulse
    float dipadPlane = aDipadMeta.x;
    float dipadV = aDipadMeta.y;
    float isDipadActiveClass = step(0.5, aDipadMeta.z);
    float scanHead = fract(uTime * 0.30) * 4.4 - 0.5;
    float scanWave = smoothstep(0.85, 0.0, abs(dipadPlane - scanHead)) * dipadWeight * (1.0 - microFlag);
    float horizSweep = fract(uTime * 0.52) * 1.5 - 0.75;
    float horizPulse = smoothstep(0.16, 0.0, abs(dipadV - horizSweep)) * step(0.5, dipadPlane) * step(dipadPlane, 1.5) * dipadWeight * (1.0 - microFlag);
    float activeClassPulse = (0.65 + 0.35 * sin(uTime * 3.2)) * isDipadActiveClass * dipadWeight * (1.0 - microFlag);
    basePos += vec3(0.28, 0.03, 0.95) * (scanWave * 0.04 + horizPulse * 0.025);

    // Additive mouse parallax + subtle cursor repulsion in Hero open field
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    float halfH = max(6.0 - basePos.z, 1.5) * 0.4142;
    vec2 cursorWorldXY = vec2(uMouse.x * halfH * aspect, uMouse.y * halfH);
    vec2 fromCursor = basePos.xy - cursorWorldXY;
    float cursorDist = length(fromCursor);
    float repel = smoothstep(1.45, 0.0, cursorDist) * heroWeight;
    basePos.xy += safeNormalize2(fromCursor) * repel * 0.36;
    basePos.z += repel * 0.22;

    float depthParallax = 0.45 + aSeed * 0.75;
    basePos.x += uMouse.x * (0.14 + heroWeight * 0.16 * depthParallax + microFlag * 0.06);
    basePos.y += uMouse.y * (0.11 + heroWeight * 0.12 * depthParallax + microFlag * 0.05);

    // Experience row hover / scroll cluster highlight
    float isActiveExpCluster = 1.0 - step(0.5, abs(expIndexAttr - uActiveExp));
    float expHighlight = expWeight * isActiveExpCluster * (1.0 - microFlag);

    vec4 mvPosition = modelViewMatrix * vec4(basePos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float finalMix = mix(aMix, aMix * 0.92, heroWeight);

    float baseSize = mix(19.0, 30.0, finalMix) * (0.72 + 0.52 * aSeed);
    baseSize *= mix(0.92, 1.18, mix(haloFlag, 0.5, heroWeight));
    baseSize *= mix(1.0, 1.38, microFlag * (1.0 - heroWeight));
    baseSize *= (1.0 + beaconMask * 0.55 + expHighlight * (0.24 + uExpPulseBoost * 0.22) + scanWave * 0.28 + horizPulse * 0.26 + activeClassPulse * 0.48);
    baseSize *= mix(1.0, uMobileSizeBoost, uIsMobile);
    gl_PointSize = clamp((baseSize * uPixelRatio) / max(-mvPosition.z, 0.8), 1.8, mix(34.0, 44.0, uIsMobile));

    vMix = mix(finalMix, 1.0, max(beaconMask * 0.75, expHighlight * 0.45));

    float expAlphaScale = mix(1.0, mix(0.72, 1.0, isActiveExpCluster), expWeight);
    float haloAlpha = mix(1.0, 0.52, haloFlag * (1.0 - max(heroWeight, dipadWeight * 0.6)));
    float microAlpha = mix(1.0, 0.38, microFlag * (1.0 - heroWeight));
    float heroAlphaScale = mix(1.0, 0.74, heroWeight);

    vAlpha = 0.84 * heroAlphaScale * mix(1.0, 0.60, beaconMask) * expAlphaScale * haloAlpha * microAlpha;
    vBeaconBoost = beaconMask;
    vExpHighlight = expHighlight * (0.6 + uExpPulseBoost * 0.4);
    vDipadScan = max(scanWave, horizPulse * 0.9);
    vDipadClass = activeClassPulse;
    vHalo = haloFlag * (1.0 - heroWeight);
    vMicro = microFlag * (1.0 - heroWeight);
    vSeed = aSeed;
    vClusterPhase = cPhase;
  }
`;

const particleFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uSparkSpeed;
  uniform float uSparkIntensity;
  uniform vec2 uResolution;
  uniform float uTextSide;
  uniform float uIsMobile;
  uniform float uMobileAlphaBoost;
  uniform float uMobileVisFloor;
  uniform vec3 uBoneColor;
  uniform vec3 uPrimaryColor;
  uniform vec3 uSecondaryColor;

  varying float vMix;
  varying float vAlpha;
  varying float vBeaconBoost;
  varying float vExpHighlight;
  varying float vDipadScan;
  varying float vDipadClass;
  varying float vHalo;
  varying float vMicro;
  varying float vSeed;
  varying float vClusterPhase;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float dist = length(centered);
    if (dist > 0.5) discard;

    float innerSharpness = mix(0.05, 0.16, max(vHalo, vMicro));
    float glow = smoothstep(0.5, innerSharpness, dist);

    // ~12% of particles twinkle to bright secondary accent in a continuous shimmer wave
    float shimmerCycle = fract(uTime * (uSparkSpeed * 0.18) + vSeed * 13.7 + vClusterPhase * 0.27);
    float sparkFlash = smoothstep(0.0, 0.04, shimmerCycle) * (1.0 - smoothstep(0.05, 0.13, shimmerCycle));
    float sparkBoost = sparkFlash * uSparkIntensity * (1.0 - vMicro * 0.7);

    vec3 peakTint = mix(uSecondaryColor, vec3(1.0), 0.22);
    vec3 color = mix(uBoneColor, uPrimaryColor, vMix);
    color = mix(
      color,
      uSecondaryColor,
      clamp(max(vBeaconBoost * 0.55, max(vExpHighlight * 0.58, vDipadClass * 0.88)), 0.0, 1.0)
    );
    color = mix(
      color,
      mix(uBoneColor, uPrimaryColor, 0.35),
      clamp(vDipadScan * 0.55, 0.0, 0.55)
    );
    color = mix(
      color,
      peakTint,
      clamp(sparkBoost * 0.62 + max(vBeaconBoost, max(vExpHighlight, vDipadClass * 0.75)) * 0.20, 0.0, 0.62) *
        (1.0 - dist * 1.70)
    );

    float sx = gl_FragCoord.x / max(uResolution.x, 1.0);
    float leftTextCol = 1.0 - smoothstep(0.45, 0.50, sx);
    float rightTextCol = smoothstep(0.50, 0.55, sx);
    float behindText = leftTextCol * clamp(-uTextSide, 0.0, 1.0) + rightTextCol * clamp(uTextSide, 0.0, 1.0);
    float desktopMask = mix(1.0, 0.16, behindText);
    float dimFactor = mix(desktopMask, uMobileVisFloor, uIsMobile);
    float alphaBoost = mix(1.0, uMobileAlphaBoost, uIsMobile);

    float finalAlpha = clamp(glow * (vAlpha + sparkBoost * 0.30 + max(vDipadScan * 0.18, vDipadClass * 0.22)) * dimFactor * alphaBoost, 0.0, mix(0.82, 0.94, uIsMobile));
    if (finalAlpha <= 0.005) discard;
    gl_FragColor = vec4(color, finalAlpha);
  }
`;

const lineVertexShader = /* glsl */ `
  uniform float uStage;
  uniform float uTargetState;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uOrbitSpeed;

  attribute float aEdgeT;
  attribute float aEdgeSeed;

  varying float vAlpha;
  varying float vEdgeT;
  varying float vEdgeSeed;

  void main() {
    float distToState = abs(uStage - uTargetState);
    float stateWeight = smoothstep(0.45, 0.88, 1.0 - distToState);

    vec3 pos = position;
    if (uTargetState < 0.5) {
      float expand = smoothstep(0.02, 0.55, uStage);
      pos *= 1.0 + expand * 0.45;
      stateWeight *= 1.0 - smoothstep(0.25, 0.72, uStage);
    }

    if (uOrbitSpeed > 0.0) {
      float ang = uTime * uOrbitSpeed * stateWeight;
      float c = cos(ang);
      float s = sin(ang);
      pos = vec3(pos.x * c - pos.z * s, pos.y, pos.x * s + pos.z * c);
    }

    pos.x += uMouse.x * 0.14;
    pos.y += uMouse.y * 0.11;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    vAlpha = stateWeight;
    vEdgeT = aEdgeT;
    vEdgeSeed = aEdgeSeed;
  }
`;

const lineFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uPulseMode;
  uniform float uPulseSpeed;
  uniform float uPulseTrailLen;
  uniform float uLineBaseAlpha;
  uniform float uHeroSpiralPulse;
  uniform float uExpPulseMode;
  uniform float uExpPulseProgress;
  uniform float uExpPulseBoost;
  uniform vec2 uResolution;
  uniform float uTextSide;
  uniform float uIsMobile;
  uniform vec3 uBoneColor;
  uniform vec3 uPrimaryColor;
  uniform vec3 uSecondaryColor;

  varying float vAlpha;
  varying float vEdgeT;
  varying float vEdgeSeed;

  // Evaluates a single pulse with a bright head and fading comet trail behind it
  float pulseWithTrail(float edgeT, float headPos, float trailLen) {
    float delta = mod(headPos - edgeT + 1.0, 1.0);
    float trail = (1.0 - smoothstep(0.0, trailLen, delta)) * step(delta, trailLen);
    float head = smoothstep(0.045, 0.0, min(delta, 1.0 - delta));
    return clamp(head + trail * 0.78, 0.0, 1.0);
  }

  void main() {
    if (vAlpha <= 0.005) discard;

    vec3 boneSubtle = uBoneColor * 0.78;
    float baseAlpha = uLineBaseAlpha;
    vec3 color = uPrimaryColor;

    if (uHeroSpiralPulse > 0.5) {
      float p0 = fract(uTime * 0.24 + vEdgeSeed);
      float p1 = fract(uTime * 0.24 + vEdgeSeed + 0.333);
      float p2 = fract(uTime * 0.24 + vEdgeSeed + 0.666);
      float pulse = max(
        pulseWithTrail(vEdgeT, p0, uPulseTrailLen * 0.75),
        max(
          pulseWithTrail(vEdgeT, p1, uPulseTrailLen * 0.75),
          pulseWithTrail(vEdgeT, p2, uPulseTrailLen * 0.75)
        )
      );
      baseAlpha = mix(0.16, 0.94, pulse);
      color = mix(boneSubtle, uSecondaryColor, pulse);
    } else if (uExpPulseMode > 0.5) {
      float targetEnd = max(uExpPulseProgress, 0.08);
      float t0 = fract(uTime * 0.38) * targetEnd;
      float t1 = fract(uTime * 0.38 + 0.5) * targetEnd;
      float activePulse = max(
        pulseWithTrail(vEdgeT, t0, uPulseTrailLen * 0.85),
        pulseWithTrail(vEdgeT, t1, uPulseTrailLen * 0.85)
      ) * step(vEdgeT, targetEnd + 0.05);
      float burstWave = smoothstep(0.15, 0.0, abs(vEdgeT - (1.0 - uExpPulseBoost) * targetEnd)) * uExpPulseBoost;
      float pulse = clamp(activePulse + burstWave, 0.0, 1.0);
      baseAlpha = mix(uLineBaseAlpha, 0.96, pulse);
      color = mix(uPrimaryColor, uSecondaryColor, pulse);
    } else if (uPulseMode > 0.5) {
      // 3 overlapping accent pulses with glowing trails
      float p0 = fract(uTime * uPulseSpeed + vEdgeSeed);
      float p1 = fract(uTime * uPulseSpeed + vEdgeSeed + 0.333);
      float p2 = fract(uTime * uPulseSpeed + vEdgeSeed + 0.666);
      float pulse = max(
        pulseWithTrail(vEdgeT, p0, uPulseTrailLen),
        max(
          pulseWithTrail(vEdgeT, p1, uPulseTrailLen),
          pulseWithTrail(vEdgeT, p2, uPulseTrailLen)
        )
      );
      baseAlpha = mix(uLineBaseAlpha, 0.96, pulse);
      color = mix(uPrimaryColor, uSecondaryColor, pulse);
    }

    float sx = gl_FragCoord.x / max(uResolution.x, 1.0);
    float leftTextCol = 1.0 - smoothstep(0.45, 0.50, sx);
    float rightTextCol = smoothstep(0.50, 0.55, sx);
    float behindText = leftTextCol * clamp(-uTextSide, 0.0, 1.0) + rightTextCol * clamp(uTextSide, 0.0, 1.0);
    float desktopMask = mix(1.0, 0.16, behindText);
    float dimFactor = mix(desktopMask, 0.54, uIsMobile);

    float finalAlpha = vAlpha * baseAlpha * dimFactor;
    if (finalAlpha <= 0.005) discard;
    gl_FragColor = vec4(color, finalAlpha);
  }
`;

/* -------------------------------------------------------------------------- */
/*                     FULL-SCREEN AMBIENT FIELD & STREAKS                    */
/* -------------------------------------------------------------------------- */

const ambientFieldVertexShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uPixelRatio;
  uniform float uDriftSpeed;
  uniform float uSizeMin;
  uniform float uSizeMax;
  uniform float uIsMobile;

  attribute float aSeed;
  attribute float aMix;

  varying float vMix;
  varying float vSeed;

  void main() {
    // Seamless continuous upward and diagonal 3D drift across the full 100vw x 100vh field
    vec3 pos = position;
    pos.x = mod(pos.x + uTime * uDriftSpeed * (0.45 + aSeed * 0.5) + 8.5, 17.0) - 8.5;
    pos.y = mod(pos.y + uTime * uDriftSpeed * (0.75 + aSeed * 0.6) + 5.0, 10.0) - 5.0;
    pos.z += sin(uTime * 0.4 + aSeed * 6.2831) * 0.35;

    // Very subtle mouse parallax
    pos.x += uMouse.x * 0.08;
    pos.y += uMouse.y * 0.06;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float sz = mix(uSizeMin, uSizeMax, aSeed) * mix(1.0, 1.38, uIsMobile);
    gl_PointSize = clamp((sz * uPixelRatio) / max(-mvPosition.z * 0.35, 1.0), 1.2, mix(16.0, 22.0, uIsMobile));

    vMix = aMix;
    vSeed = aSeed;
  }
`;

const ambientFieldFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uMinOpacity;
  uniform float uMaxOpacity;
  uniform float uTextMaxOpacity;
  uniform vec2 uResolution;
  uniform float uTextSide;
  uniform float uIsMobile;
  uniform vec3 uBoneColor;
  uniform vec3 uPrimaryColor;

  varying float vMix;
  varying float vSeed;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float dist = length(centered);
    if (dist > 0.5) discard;

    float glow = smoothstep(0.5, 0.08, dist);
    float twinkle = 0.5 + 0.5 * sin(uTime * (1.2 + vSeed * 1.8) + vSeed * 43.0);
    float alpha = mix(uMinOpacity, uMaxOpacity, twinkle);

    vec3 color = mix(uBoneColor, uPrimaryColor, vMix * 0.75);

    // Text readability guard: cap opacity behind text column
    float sx = gl_FragCoord.x / max(uResolution.x, 1.0);
    float leftTextCol = 1.0 - smoothstep(0.45, 0.50, sx);
    float rightTextCol = smoothstep(0.50, 0.55, sx);
    float behindText = leftTextCol * clamp(-uTextSide, 0.0, 1.0) + rightTextCol * clamp(uTextSide, 0.0, 1.0);
    float cappedBehindText = min(alpha, uTextMaxOpacity);
    float mobileAlpha = min(alpha * 1.42, 0.44);
    float finalAlpha = glow * mix(mix(alpha, cappedBehindText, behindText), mobileAlpha, uIsMobile);

    if (finalAlpha <= 0.005) discard;
    gl_FragColor = vec4(color, finalAlpha);
  }
`;

const streakVertexShader = /* glsl */ `
  attribute float aEdgeT;
  attribute float aLaneSeed;
  attribute float aMix;

  varying float vEdgeT;
  varying float vLaneSeed;
  varying float vMix;

  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vEdgeT = aEdgeT;
    vLaneSeed = aLaneSeed;
    vMix = aMix;
  }
`;

const streakFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uCycleSeconds;
  uniform float uOpacity;
  uniform float uTextMaxOpacity;
  uniform vec2 uResolution;
  uniform float uTextSide;
  uniform float uIsMobile;
  uniform vec3 uBoneColor;
  uniform vec3 uSecondaryColor;

  varying float vEdgeT;
  varying float vLaneSeed;
  varying float vMix;

  void main() {
    float phase = fract(uTime / max(uCycleSeconds, 0.5) + vLaneSeed);
    // Active sweep across the full viewport during first 58% of each lane cycle
    float sweep = phase / 0.58;
    float isActive = step(sweep, 1.0);

    float delta = sweep - vEdgeT;
    float streakLen = 0.14;
    float tail = (1.0 - smoothstep(0.0, streakLen, delta)) * step(0.0, delta) * step(delta, streakLen);
    float head = smoothstep(0.015, 0.0, abs(delta));
    float intensity = clamp(head + tail * 0.72, 0.0, 1.0) * isActive;

    if (intensity <= 0.01) discard;

    vec3 color = mix(uBoneColor, uSecondaryColor, vMix);

    float rawAlpha = intensity * uOpacity;
    float sx = gl_FragCoord.x / max(uResolution.x, 1.0);
    float leftTextCol = 1.0 - smoothstep(0.45, 0.50, sx);
    float rightTextCol = smoothstep(0.50, 0.55, sx);
    float behindText = leftTextCol * clamp(-uTextSide, 0.0, 1.0) + rightTextCol * clamp(uTextSide, 0.0, 1.0);
    float desktopAlpha = mix(rawAlpha, min(rawAlpha, uTextMaxOpacity), behindText);
    float mobileAlpha = min(rawAlpha * 1.35, 0.34);
    float finalAlpha = mix(desktopAlpha, mobileAlpha, uIsMobile);

    if (finalAlpha <= 0.005) discard;
    gl_FragColor = vec4(color, finalAlpha);
  }
`;

/* -------------------------------------------------------------------------- */
/*                              HELPER UTILITIES                              */
/* -------------------------------------------------------------------------- */

function hexToThreeColor(hex: string): THREE.Color {
  const [r, g, b] = hexToRgbBytes(hex);
  return new THREE.Color().setRGB(r / 255, g / 255, b / 255);
}

const BONE_COLOR = hexToThreeColor(ANIMATION_CONFIG.colors.boneWhite);
const STAGE_PRIMARY_COLORS = ANIMATION_CONFIG.colors.stages.map((s) =>
  hexToThreeColor(s.primary)
);
const STAGE_SECONDARY_COLORS = ANIMATION_CONFIG.colors.stages.map((s) =>
  hexToThreeColor(s.secondary)
);

function seededValue(index: number, salt: number) {
  const x = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function buildLineGeometry(
  edges: Array<{
    a: THREE.Vector3;
    b: THREE.Vector3;
    seed: number;
    tStart?: number;
    tEnd?: number;
  }>
): THREE.BufferGeometry {
  const positions = new Float32Array(edges.length * 6);
  const edgeTs = new Float32Array(edges.length * 2);
  const edgeSeeds = new Float32Array(edges.length * 2);

  edges.forEach(({ a, b, seed, tStart = 0.0, tEnd = 1.0 }, idx) => {
    positions[idx * 6] = a.x;
    positions[idx * 6 + 1] = a.y;
    positions[idx * 6 + 2] = a.z;
    positions[idx * 6 + 3] = b.x;
    positions[idx * 6 + 4] = b.y;
    positions[idx * 6 + 5] = b.z;

    edgeTs[idx * 2] = tStart;
    edgeTs[idx * 2 + 1] = tEnd;

    edgeSeeds[idx * 2] = seed;
    edgeSeeds[idx * 2 + 1] = seed;
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aEdgeT", new THREE.BufferAttribute(edgeTs, 1));
  geo.setAttribute("aEdgeSeed", new THREE.BufferAttribute(edgeSeeds, 1));
  return geo;
}

function createBoneWhiteLabelTexture(text: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = "600 30px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#f4efe6";
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
}

/** Tight dense cluster core (~72%) with a softer drifting outer halo (~28%). */
function writeCoreAndHaloPoint(
  out: Float32Array,
  idx: number,
  center: THREE.Vector3,
  sA: number,
  sB: number,
  sC: number,
  sHaloRoll: number,
  maxRadius: number
): number {
  const ang = sA * Math.PI * 2;
  const phi = (sB * 2 - 1) * Math.PI * 0.5;
  const isHalo = sHaloRoll > 0.72 ? 1.0 : 0.0;
  const rad =
    isHalo > 0.5
      ? maxRadius * (0.56 + sC * 0.78)
      : 0.015 + Math.pow(sC, 2.7) * maxRadius * 0.52;

  out[idx * 3] = center.x + Math.cos(ang) * Math.cos(phi) * rad;
  out[idx * 3 + 1] = center.y + Math.sin(phi) * rad;
  out[idx * 3 + 2] = center.z + Math.sin(ang) * Math.cos(phi) * rad;
  return isHalo;
}

/* -------------------------------------------------------------------------- */
/*                    FULL-SCREEN AMBIENT LAYER BUILDER                       */
/* -------------------------------------------------------------------------- */

function buildAmbientBackgroundData(ambientCount: number, streakLaneCount: number) {
  const positions = new Float32Array(ambientCount * 3);
  const seeds = new Float32Array(ambientCount);
  const mixes = new Float32Array(ambientCount);

  for (let i = 0; i < ambientCount; i++) {
    positions[i * 3] = (seededValue(i, 11.1) - 0.5) * 16.5; // Full 100vw coverage
    positions[i * 3 + 1] = (seededValue(i, 12.2) - 0.5) * 9.5; // Full 100vh coverage
    positions[i * 3 + 2] = -2.4 - seededValue(i, 13.3) * 4.2; // Deeper Z behind clusters
    seeds[i] = seededValue(i, 14.4);
    mixes[i] = seededValue(i, 15.5) > 0.65 ? 1.0 : 0.0;
  }

  const ambientGeometry = new THREE.BufferGeometry();
  ambientGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  ambientGeometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  ambientGeometry.setAttribute("aMix", new THREE.BufferAttribute(mixes, 1));

  // Full-screen light streak tracks crossing edge-to-edge behind text & clusters
  const streakPos = new Float32Array(streakLaneCount * 6);
  const streakEdgeT = new Float32Array(streakLaneCount * 2);
  const streakLaneSeeds = new Float32Array(streakLaneCount * 2);
  const streakMixes = new Float32Array(streakLaneCount * 2);

  for (let l = 0; l < streakLaneCount; l++) {
    const dir = l % 2 === 0 ? 1 : -1;
    const yStart = -2.8 + (l / Math.max(1, streakLaneCount - 1)) * 5.6;
    const ySlope = (seededValue(l, 21.1) - 0.5) * 2.4;
    const zDepth = -3.0 - seededValue(l, 22.2) * 2.2;

    streakPos[l * 6] = -8.5 * dir;
    streakPos[l * 6 + 1] = yStart - ySlope * 0.5;
    streakPos[l * 6 + 2] = zDepth;

    streakPos[l * 6 + 3] = 8.5 * dir;
    streakPos[l * 6 + 4] = yStart + ySlope * 0.5;
    streakPos[l * 6 + 5] = zDepth;

    streakEdgeT[l * 2] = 0.0;
    streakEdgeT[l * 2 + 1] = 1.0;

    const laneSeed = l / streakLaneCount;
    streakLaneSeeds[l * 2] = laneSeed;
    streakLaneSeeds[l * 2 + 1] = laneSeed;

    const m = l % 3 === 0 ? 0.0 : 1.0; // mix bone-white and section accent streaks
    streakMixes[l * 2] = m;
    streakMixes[l * 2 + 1] = m;
  }

  const streakGeometry = new THREE.BufferGeometry();
  streakGeometry.setAttribute("position", new THREE.BufferAttribute(streakPos, 3));
  streakGeometry.setAttribute("aEdgeT", new THREE.BufferAttribute(streakEdgeT, 1));
  streakGeometry.setAttribute("aLaneSeed", new THREE.BufferAttribute(streakLaneSeeds, 1));
  streakGeometry.setAttribute("aMix", new THREE.BufferAttribute(streakMixes, 1));

  return { ambientGeometry, streakGeometry };
}

/* -------------------------------------------------------------------------- */
/*                          6 PARTICLE SCENE BUILDERS                         */
/* -------------------------------------------------------------------------- */

function createAllStatesData(particleCount: number) {
  const state0 = new Float32Array(particleCount * 3); // 0: Hero (Wide random 3D ambient particle field)
  const state1 = new Float32Array(particleCount * 3); // 1: System Map (19 skill hubs)
  const state2 = new Float32Array(particleCount * 3); // 2: TraceForge Orbit (Core + 5 clusters)
  const state3 = new Float32Array(particleCount * 3); // 3: Pathway Explorer (Long branching 3D)
  const state4 = new Float32Array(particleCount * 3); // 4: DIPAD (4-stage vision pipeline planes)
  const state5 = new Float32Array(particleCount * 3); // 5: Experience (3 large labelled clusters)
  const state6 = new Float32Array(particleCount * 3); // 6: Contact (Beacon)

  const localOffsets = new Float32Array(particleCount * 3);
  const seeds = new Float32Array(particleCount);
  const mixes = new Float32Array(particleCount);
  const orbitFlags = new Float32Array(particleCount);
  const expIndices = new Float32Array(particleCount);
  const clusterPhases = new Float32Array(particleCount);
  const haloFlags = new Float32Array(particleCount);
  const microFlags = new Float32Array(particleCount);
  const dipadMeta = new Float32Array(particleCount * 3);

  // DIPAD 4-Stage Vision Pipeline tilted planes stacked along X/Z
  const dipadCenters = [
    new THREE.Vector3(-1.14, 0.24, -0.78), // Plane 0: Input / CLAHE
    new THREE.Vector3(-0.38, 0.08, -0.26), // Plane 1: NLM / Wiener Restoration
    new THREE.Vector3(0.38, -0.08, 0.26),  // Plane 2: GLCM / LBP / PCA Keypoints
    new THREE.Vector3(1.14, -0.24, 0.78),  // Plane 3: 3-Class Output (Normal / Tumour / Pneumonia)
  ];
  const dipadEuler = new THREE.Euler(0.08, -0.34, 0.0);
  const dipadQuat = new THREE.Quaternion().setFromEuler(dipadEuler);
  const dipadPlanePt = (planeIdx: number, u: number, v: number, zJitter = 0) => {
    const pt = new THREE.Vector3(u, v, zJitter).applyQuaternion(dipadQuat);
    return pt.add(dipadCenters[planeIdx]);
  };
  const dipadFeatureKeypoints: Array<[number, number]> = [
    [-0.28, 0.42],
    [0.24, 0.48],
    [-0.12, 0.14],
    [0.32, 0.06],
    [-0.36, -0.22],
    [0.08, -0.18],
    [-0.18, -0.50],
    [0.28, -0.44],
  ];
  const dipadClassNodesV = [0.50, 0.0, -0.50]; // Normal, Tumour (active), Pneumonia

  const microCentersRight = [
    new THREE.Vector3(-1.32, 1.48, -1.95),
    new THREE.Vector3(1.48, 0.92, -2.25),
    new THREE.Vector3(1.26, -1.28, -1.80),
  ];
  const microCentersLeft = [
    new THREE.Vector3(1.32, 1.48, -1.95),
    new THREE.Vector3(-1.48, 0.92, -2.25),
    new THREE.Vector3(-1.26, -1.28, -1.80),
  ];

  const systemMapHubs: THREE.Vector3[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let h = 0; h < 19; h++) {
    const y = 1 - (h / 18) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * h;
    const spread = 1.65 + seededValue(h, 9.1) * 0.48;
    systemMapHubs.push(
      new THREE.Vector3(
        Math.cos(theta) * r * spread * 1.15,
        y * spread * 0.98,
        Math.sin(theta) * r * spread
      )
    );
  }

  const tfCore = new THREE.Vector3(0, 0, 0);
  const tfClusters: THREE.Vector3[] = [];
  for (let c = 0; c < 5; c++) {
    const angle = (c / 5) * Math.PI * 2;
    const radius = 1.68;
    tfClusters.push(
      new THREE.Vector3(
        Math.cos(angle) * radius,
        Math.sin(angle * 2.0) * 0.46,
        Math.sin(angle) * radius
      )
    );
  }

  const pathwayTrunkPoints: THREE.Vector3[] = [];
  const trunkSteps = 28;
  for (let s = 0; s < trunkSteps; s++) {
    const t = s / (trunkSteps - 1);
    const z = THREE.MathUtils.lerp(2.2, -10.4, t);
    const x = Math.sin(t * Math.PI * 2.5) * 0.78;
    const y = Math.cos(t * Math.PI * 2.0) * 0.46;
    pathwayTrunkPoints.push(new THREE.Vector3(x, y, z));
  }

  const pathwayEdges: Array<{ a: THREE.Vector3; b: THREE.Vector3; seed: number }> = [];
  for (let s = 0; s < trunkSteps - 1; s++) {
    pathwayEdges.push({
      a: pathwayTrunkPoints[s],
      b: pathwayTrunkPoints[s + 1],
      seed: seededValue(s, 2.2),
    });
  }

  const pathwayBranchNodes: THREE.Vector3[] = [...pathwayTrunkPoints];
  const forkIndices = [3, 7, 11, 16, 20, 24];
  forkIndices.forEach((fi, bIdx) => {
    const origin = pathwayTrunkPoints[fi];
    const dirSign = bIdx % 2 === 0 ? 1 : -1;
    const mid = new THREE.Vector3(
      origin.x + dirSign * 0.98,
      origin.y + (bIdx % 3 === 0 ? 0.54 : -0.44),
      origin.z - 0.8
    );
    const tip = new THREE.Vector3(
      mid.x + dirSign * 0.82,
      mid.y + (bIdx % 2 === 0 ? 0.38 : -0.34),
      mid.z - 0.9
    );
    const subTip = new THREE.Vector3(
      mid.x + dirSign * 0.42,
      mid.y - dirSign * 0.58,
      mid.z - 0.7
    );
    pathwayEdges.push({ a: origin, b: mid, seed: seededValue(bIdx, 4.1) });
    pathwayEdges.push({ a: mid, b: tip, seed: seededValue(bIdx, 5.2) });
    pathwayEdges.push({ a: mid, b: subTip, seed: seededValue(bIdx, 6.3) });
    pathwayBranchNodes.push(mid, tip, subTip);
  });

  const experienceClusters = [
    {
      label: "SRM Insider",
      pos: new THREE.Vector3(-0.76, 0.24, 0.14),
      labelPos: new THREE.Vector3(-0.76, 0.72, 0.16),
    },
    {
      label: "E-Cell",
      pos: new THREE.Vector3(0.84, -0.44, -0.14),
      labelPos: new THREE.Vector3(0.84, 0.04, -0.12),
    },
    {
      label: "Interact Club",
      pos: new THREE.Vector3(-0.68, -1.12, 0.10),
      labelPos: new THREE.Vector3(-0.68, -1.62, 0.12),
    },
  ];

  for (let i = 0; i < particleCount; i++) {
    const s1 = seededValue(i, 1.1);
    const s2 = seededValue(i, 2.3);
    const s3 = seededValue(i, 3.7);
    const s4 = seededValue(i, 4.9);
    const s5 = seededValue(i, 5.3);
    const s6 = seededValue(i, 6.7);

    seeds[i] = seededValue(i, 7.7);
    mixes[i] = seededValue(i, 8.9) > 0.60 ? 1.0 : 0.10;

    // Distribute ALL hero particles randomly across wide X, Y, and varied Z depth
    const heroZ = (s3 * 2 - 1) * 3.4 - 0.5;
    const depthScale = Math.max(0.55, (6.0 - heroZ) / 6.0);
    state0[i * 3] = (s1 * 2 - 1) * 5.2 * depthScale;
    state0[i * 3 + 1] = (s2 * 2 - 1) * 2.9 * depthScale;
    state0[i * 3 + 2] = heroZ;

    const ang = s4 * Math.PI * 2;
    const phi = (s5 * 2 - 1) * Math.PI * 0.5;
    const isHaloRoll = s1 > 0.72 ? 1.0 : 0.0;
    const localRad = isHaloRoll > 0.5 ? 0.46 * (0.56 + s6 * 0.78) : 0.015 + Math.pow(s6, 2.7) * 0.24;
    localOffsets[i * 3] = Math.cos(ang) * Math.cos(phi) * localRad;
    localOffsets[i * 3 + 1] = Math.sin(phi) * localRad;
    localOffsets[i * 3 + 2] = Math.sin(ang) * Math.cos(phi) * localRad;

    const frac = i / particleCount;

    // 7% ambient depth micro-clusters for states 1..6
    if (frac >= 0.93) {
      microFlags[i] = 1.0;
      const mIdx = i % microCentersRight.length;
      clusterPhases[i] = mIdx * 2.1;
      haloFlags[i] = 1.0;

      writeCoreAndHaloPoint(state1, i, microCentersLeft[mIdx], s4, s5, s6, 0.5, 0.28);
      writeCoreAndHaloPoint(state2, i, microCentersRight[mIdx], s4, s5, s6, 0.5, 0.28);
      writeCoreAndHaloPoint(state3, i, microCentersLeft[mIdx], s4, s5, s6, 0.5, 0.28);
      writeCoreAndHaloPoint(state4, i, microCentersRight[mIdx], s4, s5, s6, 0.5, 0.28);
      writeCoreAndHaloPoint(state5, i, microCentersRight[mIdx], s4, s5, s6, 0.5, 0.28);
      writeCoreAndHaloPoint(state6, i, microCentersRight[mIdx], s4, s5, s6, 0.5, 0.28);
      continue;
    }

    microFlags[i] = 0.0;

    const hubIdx = i % systemMapHubs.length;
    clusterPhases[i] = hubIdx * 1.15;
    haloFlags[i] = writeCoreAndHaloPoint(state1, i, systemMapHubs[hubIdx], s4, s5, s6, s1, 0.46);

    const clusterSlot = i % 6;
    if (clusterSlot === 0) {
      orbitFlags[i] = 0.0;
      writeCoreAndHaloPoint(state2, i, tfCore, s4, s5, s3, s1, 0.46);
    } else {
      orbitFlags[i] = 1.0;
      writeCoreAndHaloPoint(state2, i, tfClusters[clusterSlot - 1], s4, s5, s6, s1, 0.44);
    }

    const pNode = pathwayBranchNodes[i % pathwayBranchNodes.length];
    writeCoreAndHaloPoint(state3, i, pNode, s4, s5, s6, s1, 0.36);

    // State 4: DIPAD 4-Stage Vision Pipeline planes
    const dipadCount = Math.floor(particleCount * 0.93);
    const dFrac = i / Math.max(dipadCount, 1);
    if (dFrac < 0.32) {
      // Plane 0: Dense 22x22 CLAHE Input grid
      const cols = 22;
      const gIdx = i % (cols * cols);
      const gx = gIdx % cols;
      const gy = Math.floor(gIdx / cols);
      const u = (gx / (cols - 1) - 0.5) * 1.04 + (s4 - 0.5) * 0.018;
      const v = (gy / (cols - 1) - 0.5) * 1.36 + (s5 - 0.5) * 0.018;
      const pt = dipadPlanePt(0, u, v, (s6 - 0.5) * 0.02);
      state4[i * 3] = pt.x;
      state4[i * 3 + 1] = pt.y;
      state4[i * 3 + 2] = pt.z;
      dipadMeta[i * 3] = 0.0;
      dipadMeta[i * 3 + 1] = v;
      dipadMeta[i * 3 + 2] = 0.0;
    } else if (dFrac < 0.58) {
      // Plane 1: Cleaner 16x16 denoised restoration grid
      const cols = 16;
      const gIdx = i % (cols * cols);
      const gx = gIdx % cols;
      const gy = Math.floor(gIdx / cols);
      const u = (gx / (cols - 1) - 0.5) * 0.94;
      const v = (gy / (cols - 1) - 0.5) * 1.24;
      const pt = dipadPlanePt(1, u, v, 0);
      state4[i * 3] = pt.x;
      state4[i * 3 + 1] = pt.y;
      state4[i * 3 + 2] = pt.z;
      dipadMeta[i * 3] = 1.0;
      dipadMeta[i * 3 + 1] = v;
      dipadMeta[i * 3 + 2] = 0.0;
    } else if (dFrac < 0.80) {
      // Plane 2: Sparse high-intensity keypoint clusters
      const kp = dipadFeatureKeypoints[i % dipadFeatureKeypoints.length];
      const angle = s4 * Math.PI * 2;
      const r = Math.pow(s5, 1.8) * 0.14;
      const u = kp[0] + Math.cos(angle) * r;
      const v = kp[1] + Math.sin(angle) * r;
      const pt = dipadPlanePt(2, u, v, (s6 - 0.5) * 0.03);
      state4[i * 3] = pt.x;
      state4[i * 3 + 1] = pt.y;
      state4[i * 3 + 2] = pt.z;
      dipadMeta[i * 3] = 2.0;
      dipadMeta[i * 3 + 1] = v;
      dipadMeta[i * 3 + 2] = 0.0;
    } else {
      // Plane 3: 3 Classification output nodes (Normal / Tumour / Pneumonia)
      const cIdx = i % 3;
      const isActiveNode = cIdx === 1 ? 1.0 : 0.0; // Highlight middle Tumour/Prediction node in emerald
      const radMax = isActiveNode > 0.5 ? 0.22 : 0.16;
      const angle = s4 * Math.PI * 2;
      const r = 0.01 + Math.pow(s5, 2.1) * radMax;
      const u = Math.cos(angle) * r;
      const v = dipadClassNodesV[cIdx] + Math.sin(angle) * r;
      const pt = dipadPlanePt(3, u, v, (s6 - 0.5) * 0.06);
      state4[i * 3] = pt.x;
      state4[i * 3 + 1] = pt.y;
      state4[i * 3 + 2] = pt.z;
      dipadMeta[i * 3] = 3.0;
      dipadMeta[i * 3 + 1] = v;
      dipadMeta[i * 3 + 2] = isActiveNode;
    }

    // State 5: Experience 3 clusters
    const expIdx = i % experienceClusters.length;
    expIndices[i] = expIdx;
    writeCoreAndHaloPoint(state5, i, experienceClusters[expIdx].pos, s4, s5, s6, s1, 0.54);

    // State 6: Contact Beacon
    const isFlare = s1 > 0.78;
    if (isFlare) {
      state6[i * 3] = (s2 - 0.5) * 0.28;
      state6[i * 3 + 1] = (s3 - 0.5) * 2.5;
      state6[i * 3 + 2] = (s4 - 0.5) * 0.28;
    } else {
      writeCoreAndHaloPoint(state6, i, new THREE.Vector3(0, 0, 0), s4, s5, s3, s1, 0.64);
    }
  }

  const clusterMeta = new Float32Array(particleCount * 4);
  for (let i = 0; i < particleCount; i++) {
    clusterMeta[i * 4] = clusterPhases[i];
    clusterMeta[i * 4 + 1] = haloFlags[i];
    clusterMeta[i * 4 + 2] = microFlags[i];
    clusterMeta[i * 4 + 3] = expIndices[i];
  }

  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute("position", new THREE.BufferAttribute(state0, 3));
  particleGeometry.setAttribute("aState1", new THREE.BufferAttribute(state1, 3));
  particleGeometry.setAttribute("aState2", new THREE.BufferAttribute(state2, 3));
  particleGeometry.setAttribute("aState3", new THREE.BufferAttribute(state3, 3));
  particleGeometry.setAttribute("aState4", new THREE.BufferAttribute(state4, 3));
  particleGeometry.setAttribute("aState5", new THREE.BufferAttribute(state5, 3));
  particleGeometry.setAttribute("aState6", new THREE.BufferAttribute(state6, 3));
  particleGeometry.setAttribute("aLocalOffset", new THREE.BufferAttribute(localOffsets, 3));
  particleGeometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  particleGeometry.setAttribute("aMix", new THREE.BufferAttribute(mixes, 1));
  particleGeometry.setAttribute("aOrbitFlag", new THREE.BufferAttribute(orbitFlags, 1));
  particleGeometry.setAttribute("aClusterMeta", new THREE.BufferAttribute(clusterMeta, 4));
  particleGeometry.setAttribute("aDipadMeta", new THREE.BufferAttribute(dipadMeta, 3));

  const systemMapEdges: Array<{ a: THREE.Vector3; b: THREE.Vector3; seed: number }> = [];
  for (let i = 0; i < systemMapHubs.length; i++) {
    for (let j = i + 1; j < systemMapHubs.length; j++) {
      if (systemMapHubs[i].distanceTo(systemMapHubs[j]) < 2.15) {
        systemMapEdges.push({
          a: systemMapHubs[i],
          b: systemMapHubs[j],
          seed: seededValue(i * 19 + j, 3.1),
        });
      }
    }
  }
  const line1Geometry = buildLineGeometry(systemMapEdges);

  const traceforgeEdges: Array<{ a: THREE.Vector3; b: THREE.Vector3; seed: number }> = [];
  for (let c = 0; c < tfClusters.length; c++) {
    traceforgeEdges.push({ a: tfCore, b: tfClusters[c], seed: seededValue(c, 4.4) });
    const next = tfClusters[(c + 1) % tfClusters.length];
    traceforgeEdges.push({ a: tfClusters[c], b: next, seed: seededValue(c + 10, 5.5) });
  }
  const line2Geometry = buildLineGeometry(traceforgeEdges);

  const line3Geometry = buildLineGeometry(pathwayEdges);

  // DIPAD 4-Stage plane borders + forward stage feedlines
  const dipadEdges: Array<{
    a: THREE.Vector3;
    b: THREE.Vector3;
    seed: number;
    tStart?: number;
    tEnd?: number;
  }> = [];
  for (let p = 0; p < 4; p++) {
    const hw = p === 0 ? 0.54 : p === 1 ? 0.50 : p === 2 ? 0.44 : 0.34;
    const hh = p === 0 ? 0.72 : p === 1 ? 0.66 : p === 2 ? 0.58 : 0.68;
    const tl = dipadPlanePt(p, -hw, hh, 0);
    const tr = dipadPlanePt(p, hw, hh, 0);
    const br = dipadPlanePt(p, hw, -hh, 0);
    const bl = dipadPlanePt(p, -hw, -hh, 0);
    const tBase = p / 4;
    dipadEdges.push({ a: tl, b: tr, seed: 0.1 * p, tStart: tBase, tEnd: tBase + 0.18 });
    dipadEdges.push({ a: tr, b: br, seed: 0.1 * p, tStart: tBase, tEnd: tBase + 0.18 });
    dipadEdges.push({ a: br, b: bl, seed: 0.1 * p, tStart: tBase, tEnd: tBase + 0.18 });
    dipadEdges.push({ a: bl, b: tl, seed: 0.1 * p, tStart: tBase, tEnd: tBase + 0.18 });
  }
  // Forward sequential pulses from Plane 0 -> Plane 1 -> Plane 2 -> 3 Output Nodes on Plane 3
  const flowVs = [0.42, 0.0, -0.42];
  flowVs.forEach((v, idx) => {
    dipadEdges.push({
      a: dipadPlanePt(0, 0, v, 0),
      b: dipadPlanePt(1, 0, v * 0.9, 0),
      seed: idx * 0.25,
      tStart: 0.0,
      tEnd: 0.33,
    });
    dipadEdges.push({
      a: dipadPlanePt(1, 0, v * 0.9, 0),
      b: dipadPlanePt(2, 0, dipadFeatureKeypoints[idx * 2][1], 0),
      seed: idx * 0.25,
      tStart: 0.33,
      tEnd: 0.66,
    });
    dipadEdges.push({
      a: dipadPlanePt(2, 0, dipadFeatureKeypoints[idx * 2][1], 0),
      b: dipadPlanePt(3, 0, dipadClassNodesV[idx], 0),
      seed: idx * 0.25,
      tStart: 0.66,
      tEnd: 1.0,
    });
  });
  const line4Geometry = buildLineGeometry(dipadEdges);

  const expEdges = [
    {
      a: experienceClusters[0].pos,
      b: experienceClusters[1].pos,
      seed: 0.0,
      tStart: 0.0,
      tEnd: 0.5,
    },
    {
      a: experienceClusters[1].pos,
      b: experienceClusters[2].pos,
      seed: 0.0,
      tStart: 0.5,
      tEnd: 1.0,
    },
  ];
  const line5Geometry = buildLineGeometry(expEdges);

  return {
    experienceClusters,
    particleGeometry,
    line1Geometry,
    line2Geometry,
    line3Geometry,
    line4Geometry,
    line5Geometry,
  };
}

/* -------------------------------------------------------------------------- */
/*                               CAMERA PRESETS                               */
/* -------------------------------------------------------------------------- */

interface StateViewPreset {
  groupX: number;
  camPos: [number, number, number];
  lookAt: [number, number, number];
  textSide: number;
}

const STATE_PRESETS: StateViewPreset[] = [
  { groupX: 0.0, camPos: [0, 0.08, 6.0], lookAt: [0, 0, 0], textSide: 0.0 },
  { groupX: -1.85, camPos: [0, 0.15, 6.0], lookAt: [0, 0, 0], textSide: 1.0 },
  { groupX: 1.88, camPos: [0, 0.65, 5.9], lookAt: [0, 0, 0], textSide: -1.0 },
  { groupX: -1.78, camPos: [0, 0.25, 5.1], lookAt: [-0.45, 0, -4.0], textSide: 1.0 },
  { groupX: 1.84, camPos: [0, 0.10, 5.95], lookAt: [0, 0, 0], textSide: -1.0 },
  { groupX: 1.72, camPos: [0, 0.0, 5.85], lookAt: [0, 0, 0], textSide: -1.0 },
  { groupX: 1.88, camPos: [0, 0.05, 4.9], lookAt: [0, 0, 0], textSide: -1.0 },
];

function createLineUniforms(
  targetState: number,
  pulseMode: number,
  pulseSpeed: number,
  heroSpiralPulse: number,
  expPulseMode: number,
  orbitSpeed: number,
  isMobile: boolean
) {
  return {
    uStage: { value: 0 },
    uTargetState: { value: targetState },
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uPulseMode: { value: pulseMode },
    uPulseSpeed: { value: pulseSpeed * ANIMATION_CONFIG.pulsesAndSparks.linePulseSpeedScale },
    uPulseTrailLen: { value: ANIMATION_CONFIG.pulsesAndSparks.linePulseTrailLength },
    uLineBaseAlpha: { value: ANIMATION_CONFIG.pulsesAndSparks.lineBaseAlpha },
    uHeroSpiralPulse: { value: heroSpiralPulse },
    uExpPulseMode: { value: expPulseMode },
    uExpPulseProgress: { value: 0 },
    uExpPulseBoost: { value: 0 },
    uOrbitSpeed: { value: orbitSpeed },
    uResolution: { value: new THREE.Vector2(1440, 900) },
    uTextSide: { value: -1.0 },
    uIsMobile: { value: isMobile ? 1.0 : 0.0 },
    uBoneColor: { value: BONE_COLOR.clone() },
    uPrimaryColor: { value: STAGE_PRIMARY_COLORS[0].clone() },
    uSecondaryColor: { value: STAGE_SECONDARY_COLORS[0].clone() },
  };
}

/* -------------------------------------------------------------------------- */
/*                                 R3F SCENE                                  */
/* -------------------------------------------------------------------------- */

function CoreScene({ isMobile }: { isMobile: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const expLabelsRef = useRef<THREE.Group>(null);
  const particleMatRef = useRef<THREE.ShaderMaterial>(null);
  const ambientMatRef = useRef<THREE.ShaderMaterial>(null);
  const streakMatRef = useRef<THREE.ShaderMaterial>(null);
  const line1MatRef = useRef<THREE.ShaderMaterial>(null);
  const line2MatRef = useRef<THREE.ShaderMaterial>(null);
  const line3MatRef = useRef<THREE.ShaderMaterial>(null);
  const line4MatRef = useRef<THREE.ShaderMaterial>(null);
  const line5MatRef = useRef<THREE.ShaderMaterial>(null);

  const lookAtTarget = useRef(new THREE.Vector3(0, 0, 0));
  const desiredLookAt = useRef(new THREE.Vector3(0, 0, 0));
  const primaryColorRef = useRef(STAGE_PRIMARY_COLORS[0].clone());
  const secondaryColorRef = useRef(STAGE_SECONDARY_COLORS[0].clone());

  const particleCount = isMobile ? 2200 : 5500;
  const ambientCount = isMobile
    ? ANIMATION_CONFIG.ambientField.mobileCount
    : ANIMATION_CONFIG.ambientField.desktopCount;

  const {
    experienceClusters,
    particleGeometry,
    line1Geometry,
    line2Geometry,
    line3Geometry,
    line4Geometry,
    line5Geometry,
  } = useMemo(() => createAllStatesData(particleCount), [particleCount]);

  const { ambientGeometry, streakGeometry } = useMemo(
    () => buildAmbientBackgroundData(ambientCount, ANIMATION_CONFIG.ambientStreaks.laneCount),
    [ambientCount]
  );

  const expLabelTextures = useMemo(
    () => experienceClusters.map((c) => createBoneWhiteLabelTexture(c.label)),
    [experienceClusters]
  );

  const particleUniforms = useMemo(
    () => ({
      uStage: { value: 0 },
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uPixelRatio: { value: 1 },
      uCurlSpeed: { value: ANIMATION_CONFIG.sceneSpeeds.curlSpeed },
      uCurlAmp: { value: ANIMATION_CONFIG.sceneSpeeds.curlAmplitude },
      uDriftSpeed: { value: ANIMATION_CONFIG.sceneSpeeds.particleDriftSpeed },
      uDriftAmp: { value: ANIMATION_CONFIG.sceneSpeeds.particleDriftAmplitude },
      uBreathSpeed: { value: ANIMATION_CONFIG.sceneSpeeds.clusterBreathSpeed },
      uBreathAmp: { value: ANIMATION_CONFIG.sceneSpeeds.clusterBreathAmplitude },
      uHaloOrbitSpeed: { value: ANIMATION_CONFIG.sceneSpeeds.haloOrbitSpeed },
      uNoiseSpeed: { value: ANIMATION_CONFIG.sceneSpeeds.particleNoiseSpeed },
      uSparkSpeed: { value: ANIMATION_CONFIG.pulsesAndSparks.sparkSpeed },
      uSparkIntensity: { value: ANIMATION_CONFIG.pulsesAndSparks.sparkIntensity },
      uActiveExp: { value: 0 },
      uExpPulseBoost: { value: 0 },
      uResolution: { value: new THREE.Vector2(1440, 900) },
      uTextSide: { value: -1.0 },
      uIsMobile: { value: isMobile ? 1.0 : 0.0 },
      uMobileSizeBoost: { value: ANIMATION_CONFIG.mobile.pointSizeBoost },
      uMobileAlphaBoost: { value: ANIMATION_CONFIG.mobile.alphaBoost },
      uMobileVisFloor: { value: ANIMATION_CONFIG.mobile.visibilityFloor },
      uBoneColor: { value: BONE_COLOR.clone() },
      uPrimaryColor: { value: STAGE_PRIMARY_COLORS[0].clone() },
      uSecondaryColor: { value: STAGE_SECONDARY_COLORS[0].clone() },
    }),
    [isMobile]
  );

  const ambientUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uPixelRatio: { value: 1 },
      uDriftSpeed: { value: ANIMATION_CONFIG.ambientField.driftSpeed },
      uSizeMin: { value: ANIMATION_CONFIG.ambientField.particleSizeMin },
      uSizeMax: { value: ANIMATION_CONFIG.ambientField.particleSizeMax },
      uMinOpacity: { value: ANIMATION_CONFIG.ambientField.minOpacity },
      uMaxOpacity: { value: ANIMATION_CONFIG.ambientField.maxOpacity },
      uTextMaxOpacity: { value: ANIMATION_CONFIG.ambientField.textColumnMaxOpacity },
      uResolution: { value: new THREE.Vector2(1440, 900) },
      uTextSide: { value: -1.0 },
      uIsMobile: { value: isMobile ? 1.0 : 0.0 },
      uBoneColor: { value: BONE_COLOR.clone() },
      uPrimaryColor: { value: STAGE_PRIMARY_COLORS[0].clone() },
    }),
    [isMobile]
  );

  const streakUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uCycleSeconds: { value: ANIMATION_CONFIG.ambientStreaks.cycleSeconds },
      uOpacity: { value: ANIMATION_CONFIG.ambientStreaks.opacity },
      uTextMaxOpacity: { value: ANIMATION_CONFIG.ambientStreaks.textColumnMaxOpacity },
      uResolution: { value: new THREE.Vector2(1440, 900) },
      uTextSide: { value: -1.0 },
      uIsMobile: { value: isMobile ? 1.0 : 0.0 },
      uBoneColor: { value: BONE_COLOR.clone() },
      uSecondaryColor: { value: STAGE_SECONDARY_COLORS[0].clone() },
    }),
    [isMobile]
  );

  const line1Uniforms = useMemo(
    () =>
      createLineUniforms(
        1.0,
        1.0,
        ANIMATION_CONFIG.sceneSpeeds.systemMapPulseSpeed,
        0.0,
        0.0,
        0.0,
        isMobile
      ),
    [isMobile]
  );
  const line2Uniforms = useMemo(
    () =>
      createLineUniforms(
        2.0,
        1.0,
        ANIMATION_CONFIG.sceneSpeeds.traceforgePulseSpeed,
        0.0,
        0.0,
        ANIMATION_CONFIG.sceneSpeeds.traceforgeOrbitSpeed,
        isMobile
      ),
    [isMobile]
  );
  const line3Uniforms = useMemo(
    () => createLineUniforms(3.0, 1.0, 0.25, 0.0, 0.0, 0.0, isMobile),
    [isMobile]
  );
  const line4Uniforms = useMemo(
    () => createLineUniforms(4.0, 1.0, 0.30, 0.0, 0.0, 0.0, isMobile),
    [isMobile]
  );
  const line5Uniforms = useMemo(
    () => createLineUniforms(5.0, 0.0, 0.25, 0.0, 1.0, 0.0, isMobile),
    [isMobile]
  );

  useEffect(() => {
    const mats = [
      particleMatRef.current,
      ambientMatRef.current,
      streakMatRef.current,
      line1MatRef.current,
      line2MatRef.current,
      line3MatRef.current,
      line4MatRef.current,
      line5MatRef.current,
    ];
    for (const mat of mats) {
      if (mat) mat.needsUpdate = true;
    }
  });

  useEffect(() => {
    return () => {
      particleGeometry.dispose();
      ambientGeometry.dispose();
      streakGeometry.dispose();
      line1Geometry.dispose();
      line2Geometry.dispose();
      line3Geometry.dispose();
      line4Geometry.dispose();
      line5Geometry.dispose();
      expLabelTextures.forEach((tex) => tex.dispose());
    };
  }, [
    particleGeometry,
    ambientGeometry,
    streakGeometry,
    line1Geometry,
    line2Geometry,
    line3Geometry,
    line4Geometry,
    line5Geometry,
    expLabelTextures,
  ]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const stage = scrollState.stageProgress;
    const flight = scrollState.pathwayFlight;
    const activeExp = scrollState.activeExpIndex;

    const clamped = THREE.MathUtils.clamp(stage, 0, 6);
    const seg = Math.min(5, Math.floor(clamped));
    const localT = clamped >= 6 ? 1 : clamped - seg;
    const smoothT = THREE.MathUtils.smoothstep(localT, 0, 1);

    const a = STATE_PRESETS[seg];
    const b = STATE_PRESETS[seg + 1];

    const textSide = THREE.MathUtils.lerp(a.textSide, b.textSide, smoothT);
    const dpr = Math.min(state.gl.getPixelRatio(), 2);
    const resW = state.size.width * dpr;
    const resH = state.size.height * dpr;

    const elapsedExpPulse = (performance.now() - scrollState.expPulseAt) / 1000;
    const expPulseBoost =
      elapsedExpPulse >= 0 && elapsedExpPulse < 1.6
        ? 1.0 - THREE.MathUtils.smoothstep(elapsedExpPulse, 0.3, 1.6)
        : 0.0;
    const expPulseProgress = activeExp / Math.max(experienceClusters.length - 1, 1);

    // Smoothly interpolate THREE.Color accent uniforms from ScrollTrigger stage progress
    primaryColorRef.current
      .copy(STAGE_PRIMARY_COLORS[seg])
      .lerp(STAGE_PRIMARY_COLORS[seg + 1], smoothT);
    secondaryColorRef.current
      .copy(STAGE_SECONDARY_COLORS[seg])
      .lerp(STAGE_SECONDARY_COLORS[seg + 1], smoothT);

    if (particleMatRef.current) {
      const u = particleMatRef.current.uniforms;
      u.uStage.value = stage;
      u.uTime.value = t;
      u.uMouse.value.set(state.pointer.x, state.pointer.y);
      u.uPixelRatio.value = dpr;
      u.uActiveExp.value = activeExp;
      u.uExpPulseBoost.value = expPulseBoost;
      u.uResolution.value.set(resW, resH);
      u.uTextSide.value = textSide;
      u.uIsMobile.value = isMobile ? 1.0 : 0.0;
      u.uBoneColor.value.copy(BONE_COLOR);
      u.uPrimaryColor.value.copy(primaryColorRef.current);
      u.uSecondaryColor.value.copy(secondaryColorRef.current);
    }

    if (ambientMatRef.current) {
      const u = ambientMatRef.current.uniforms;
      u.uTime.value = t;
      u.uMouse.value.set(state.pointer.x, state.pointer.y);
      u.uPixelRatio.value = dpr;
      u.uResolution.value.set(resW, resH);
      u.uTextSide.value = textSide;
      u.uIsMobile.value = isMobile ? 1.0 : 0.0;
      u.uBoneColor.value.copy(BONE_COLOR);
      u.uPrimaryColor.value.copy(primaryColorRef.current);
    }

    if (streakMatRef.current) {
      const u = streakMatRef.current.uniforms;
      u.uTime.value = t;
      u.uResolution.value.set(resW, resH);
      u.uTextSide.value = textSide;
      u.uIsMobile.value = isMobile ? 1.0 : 0.0;
      u.uBoneColor.value.copy(BONE_COLOR);
      u.uSecondaryColor.value.copy(secondaryColorRef.current);
    }

    const lineMats = [
      line1MatRef.current,
      line2MatRef.current,
      line3MatRef.current,
      line4MatRef.current,
      line5MatRef.current,
    ];
    for (const mat of lineMats) {
      if (!mat) continue;
      const u = mat.uniforms;
      u.uStage.value = stage;
      u.uTime.value = t;
      u.uMouse.value.set(state.pointer.x, state.pointer.y);
      u.uExpPulseProgress.value = expPulseProgress;
      u.uExpPulseBoost.value = expPulseBoost;
      u.uResolution.value.set(resW, resH);
      u.uTextSide.value = textSide;
      u.uIsMobile.value = isMobile ? 1.0 : 0.0;
      u.uBoneColor.value.copy(BONE_COLOR);
      u.uPrimaryColor.value.copy(primaryColorRef.current);
      u.uSecondaryColor.value.copy(secondaryColorRef.current);
    }

    if (expLabelsRef.current) {
      const expAlpha =
        THREE.MathUtils.smoothstep(1.0 - Math.abs(stage - 5.0), 0.45, 0.88) *
        (isMobile ? 0.15 : 1.0);
      expLabelsRef.current.visible = expAlpha > 0.02;
      if (expLabelsRef.current.visible) {
        expLabelsRef.current.children.forEach((child, idx) => {
          const sprite = child as THREE.Sprite;
          if (sprite.material) {
            const rowBoost = idx === activeExp ? 1.0 : 0.68;
            sprite.material.opacity = expAlpha * rowBoost;
          }
        });
      }
    }

    // Noticeable figure-8 camera/scene sway + slow +/-7 deg Y oscillation
    const swaySpeed = ANIMATION_CONFIG.idleSway.figure8Speed;
    const figure8X = Math.sin(t * swaySpeed) * ANIMATION_CONFIG.idleSway.figure8AmpX;
    const figure8Y = Math.sin(t * swaySpeed * 2.0) * ANIMATION_CONFIG.idleSway.figure8AmpY;
    const idleFloatZ = Math.cos(t * swaySpeed * 0.9) * ANIMATION_CONFIG.idleSway.cameraFloatZ;
    const rotOsc =
      Math.sin(t * swaySpeed * 0.85) * ANIMATION_CONFIG.idleSway.rotationOscillationRad;

    const group = groupRef.current;
    if (group) {
      const baseGroupX = isMobile ? 0 : THREE.MathUtils.lerp(a.groupX, b.groupX, smoothT);
      group.position.x = THREE.MathUtils.lerp(group.position.x, baseGroupX + figure8X * 0.45, dt * 4);
      group.position.y = THREE.MathUtils.lerp(group.position.y, figure8Y * 0.45, dt * 3.5);

      const pathwayWeight = THREE.MathUtils.smoothstep(1 - Math.abs(stage - 3), 0.2, 0.9);
      const heroWeight = 1.0 - THREE.MathUtils.smoothstep(stage, 0.15, 0.75);
      const dipadWeight = THREE.MathUtils.smoothstep(1.0 - Math.abs(stage - 4.0), 0.3, 0.85);
      const expWeight = THREE.MathUtils.smoothstep(1.0 - Math.abs(stage - 5.0), 0.3, 0.85);

      const ambientRotY = THREE.MathUtils.lerp(
        t * ANIMATION_CONFIG.sceneSpeeds.groupRotationSpeed + rotOsc + stage * 0.35,
        0.06 + rotOsc * 0.6,
        pathwayWeight
      );
      const heroRotY = rotOsc * 0.35 + state.pointer.x * 0.05;
      const dipadRotY = rotOsc * 0.42 + state.pointer.x * 0.08;
      const expRotY = rotOsc * 0.75 + state.pointer.x * 0.06;

      let targetRotY = THREE.MathUtils.lerp(ambientRotY, heroRotY, heroWeight);
      targetRotY = THREE.MathUtils.lerp(targetRotY, dipadRotY, dipadWeight);
      targetRotY = THREE.MathUtils.lerp(targetRotY, expRotY, expWeight);

      const targetRotX =
        Math.cos(t * swaySpeed) * 0.065 +
        THREE.MathUtils.lerp(state.pointer.y * 0.06, state.pointer.y * 0.14, heroWeight);

      group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRotY, dt * 3);
      group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetRotX, dt * 3.5);
      group.rotation.z = THREE.MathUtils.lerp(
        group.rotation.z,
        Math.sin(t * swaySpeed * 0.7) * 0.045,
        dt * 3
      );
    }

    const pathwayWeight = THREE.MathUtils.smoothstep(1 - Math.abs(stage - 3), 0.25, 0.9);
    const flightZOffset = -flight * 8.2 * pathwayWeight;

    const targetCamY =
      THREE.MathUtils.lerp(a.camPos[1], b.camPos[1], smoothT) +
      figure8Y +
      state.pointer.y * 0.10;
    const targetCamZ =
      THREE.MathUtils.lerp(a.camPos[2], b.camPos[2], smoothT) +
      idleFloatZ +
      flightZOffset +
      (isMobile ? 0.6 : 0);

    state.camera.position.x = 0;
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetCamY, dt * 4);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetCamZ, dt * 4);

    const lookX = isMobile ? 0 : THREE.MathUtils.lerp(a.lookAt[0], b.lookAt[0], smoothT);
    const lookY = THREE.MathUtils.lerp(a.lookAt[1], b.lookAt[1], smoothT);
    const lookZ =
      THREE.MathUtils.lerp(a.lookAt[2], b.lookAt[2], smoothT) + flightZOffset * 0.85;

    desiredLookAt.current.set(lookX, lookY, lookZ);
    lookAtTarget.current.lerp(desiredLookAt.current, dt * 4);
    state.camera.lookAt(lookAtTarget.current);
  });

  return (
    <>
      {/* Full-screen 100vw x 100vh background ambient particle field & light streaks */}
      <points geometry={ambientGeometry}>
        <shaderMaterial
          ref={ambientMatRef}
          vertexShader={ambientFieldVertexShader}
          fragmentShader={ambientFieldFragmentShader}
          uniforms={ambientUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <lineSegments geometry={streakGeometry}>
        <shaderMaterial
          ref={streakMatRef}
          vertexShader={streakVertexShader}
          fragmentShader={streakFragmentShader}
          uniforms={streakUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>

      {/* Main section-synced cluster formations */}
      <group ref={groupRef}>
        <lineSegments geometry={line1Geometry}>
          <shaderMaterial
            ref={line1MatRef}
            vertexShader={lineVertexShader}
            fragmentShader={lineFragmentShader}
            uniforms={line1Uniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </lineSegments>

        <lineSegments geometry={line2Geometry}>
          <shaderMaterial
            ref={line2MatRef}
            vertexShader={lineVertexShader}
            fragmentShader={lineFragmentShader}
            uniforms={line2Uniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </lineSegments>

        <lineSegments geometry={line3Geometry}>
          <shaderMaterial
            ref={line3MatRef}
            vertexShader={lineVertexShader}
            fragmentShader={lineFragmentShader}
            uniforms={line3Uniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </lineSegments>

        <lineSegments geometry={line4Geometry}>
          <shaderMaterial
            ref={line4MatRef}
            vertexShader={lineVertexShader}
            fragmentShader={lineFragmentShader}
            uniforms={line4Uniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </lineSegments>

        <lineSegments geometry={line5Geometry}>
          <shaderMaterial
            ref={line5MatRef}
            vertexShader={lineVertexShader}
            fragmentShader={lineFragmentShader}
            uniforms={line5Uniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </lineSegments>

        <group ref={expLabelsRef} visible={false}>
          {experienceClusters.map((c, idx) => (
            <sprite
              key={c.label}
              position={[c.labelPos.x, c.labelPos.y, c.labelPos.z]}
              scale={[1.28, 0.27, 1]}
            >
              <spriteMaterial
                map={expLabelTextures[idx]}
                transparent
                depthWrite={false}
                depthTest={false}
              />
            </sprite>
          ))}
        </group>

        <points geometry={particleGeometry}>
          <shaderMaterial
            ref={particleMatRef}
            vertexShader={particleVertexShader}
            fragmentShader={particleFragmentShader}
            uniforms={particleUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>
    </>
  );
}

export default function CoreCanvas({ isMobile }: { isMobile: boolean }) {
  return (
    <Canvas
      className="h-full w-full"
      dpr={isMobile ? 1 : [1, 1.5]}
      camera={{ position: [0, 0.08, 6.0], fov: 45, near: 0.1, far: 100 }}
      gl={{
        antialias: !isMobile,
        alpha: true,
        powerPreference: "high-performance",
      }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }}
    >
      <CoreScene isMobile={isMobile} />
    </Canvas>
  );
}

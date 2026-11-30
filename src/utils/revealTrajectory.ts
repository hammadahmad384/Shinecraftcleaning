export interface BrushSweepPose {
  /** Normalized horizontal position across viewport (0 = left edge, 1 = right edge) */
  normX: number;
  /** Normalized vertical position across viewport (0 = top edge, 1 = bottom edge) */
  normY: number;
  /** World-space Z tilt (roll) of the brush */
  rotZ: number;
  /** World-space Y yaw of the brush */
  rotY: number;
  /** World-space X pitch of the brush */
  rotX: number;
  /** Clamped 0..1 progress ratio */
  progress: number;
}

/** Quintic smootherstep for silky, zero-jerk acceleration and deceleration */
function smootherstep(p: number): number {
  const t = Math.max(0, Math.min(1, p));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Computes a smooth, continuous 2-pass S-curve cleaning sweep across the screen:
 * - Pass 1 (0.00 -> 0.44): Upper-middle left-to-right sweep
 * - Turn   (0.44 -> 0.56): Smooth curved wrist turnaround along the right side
 * - Pass 2 (0.56 -> 1.00): Lower-middle right-to-left clearing sweep
 */
export function computeBrushSweepPose(rawT: number): BrushSweepPose {
  const t = Math.max(0, Math.min(1, Number.isFinite(rawT) ? rawT : 0));

  if (t < 0.44) {
    const p = t / 0.44;
    const e = smootherstep(p);
    return {
      normX: lerp(-0.14, 1.12, e),
      normY: 0.31 + Math.sin(p * Math.PI) * 0.045,
      rotZ: -0.26 + Math.sin(p * Math.PI * 2) * 0.035,
      rotY: -0.22,
      rotX: 0.32,
      progress: t,
    };
  }

  if (t < 0.56) {
    const p = (t - 0.44) / 0.12;
    const e = smootherstep(p);
    return {
      normX: 1.12 + Math.sin(p * Math.PI) * 0.035,
      normY: lerp(0.31, 0.68, e),
      rotZ: lerp(-0.26, 0.25, e),
      rotY: lerp(-0.22, 0.22, e),
      rotX: 0.32 + Math.sin(p * Math.PI) * 0.06,
      progress: t,
    };
  }

  const p = (t - 0.56) / 0.44;
  const e = smootherstep(p);
  return {
    normX: lerp(1.12, -0.16, e),
    normY: 0.68 - Math.sin(p * Math.PI) * 0.055,
    rotZ: 0.25 + Math.sin(p * Math.PI * 2) * 0.035,
    rotY: 0.22,
    rotX: 0.32,
    progress: t,
  };
}

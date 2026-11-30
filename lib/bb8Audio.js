let audioCtx = null;

export function unlockBB8Audio() {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playBB8Sound(mood, soundEnabled = true) {
  if (!soundEnabled) return;
  const ctx = unlockBB8Audio();
  if (!ctx || ctx.state !== "running") return;

  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.15, now);
  master.connect(ctx.destination);

  function syllable(offset, dur, f0, f1, f2, modHz, modDepth, filterHz, vol) {
    const t0 = now + offset;
    const tMid = t0 + dur * 0.55;
    const tEnd = t0 + dur;

    const carrier = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    carrier.type = "triangle";
    carrier.frequency.setValueAtTime(f0, t0);
    carrier.frequency.exponentialRampToValueAtTime(Math.max(160, f1), tMid);
    carrier.frequency.exponentialRampToValueAtTime(Math.max(160, f2), tEnd);

    mod.type = "sine";
    mod.frequency.setValueAtTime(modHz || 44, t0);
    modGain.gain.setValueAtTime(modDepth || 110, t0);
    mod.connect(modGain);
    modGain.connect(carrier.frequency);

    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterHz || 1950, t0);
    filter.Q.setValueAtTime(2.6, t0);

    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(vol || 0.9, t0 + 0.014);
    env.gain.exponentialRampToValueAtTime(0.0001, tEnd);

    carrier.connect(filter);
    filter.connect(env);
    env.connect(master);

    carrier.start(t0);
    mod.start(t0);
    carrier.stop(tEnd + 0.02);
    mod.stop(tEnd + 0.02);
  }

  if (mood === "holo-on") {
    const hum = ctx.createOscillator();
    const humEnv = ctx.createGain();
    hum.type = "sine";
    hum.frequency.setValueAtTime(240, now);
    hum.frequency.exponentialRampToValueAtTime(760, now + 0.28);
    humEnv.gain.setValueAtTime(0.0001, now);
    humEnv.gain.linearRampToValueAtTime(0.28, now + 0.04);
    humEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
    hum.connect(humEnv);
    humEnv.connect(master);
    hum.start(now);
    hum.stop(now + 0.38);

    syllable(0.05, 0.08, 1280, 2150, 1800, 52, 130, 2200, 0.85);
    syllable(0.14, 0.13, 1650, 2650, 2300, 46, 125, 2400, 0.9);
  } else if (mood === "holo-off") {
    syllable(0.0, 0.12, 1650, 920, 520, 32, 70, 1600, 0.65);
  } else if (mood === "happy" || mood === "click") {
    syllable(0.0, 0.075, 1180, 1950, 1650, 52, 130, 2100, 0.85);
    syllable(0.085, 0.07, 1520, 2480, 2200, 60, 150, 2400, 0.9);
    syllable(0.17, 0.14, 1850, 2850, 1480, 44, 120, 2200, 0.95);
  } else if (mood === "thinking") {
    syllable(0.0, 0.06, 980, 1450, 1220, 48, 90, 1800, 0.7);
    syllable(0.075, 0.06, 1250, 1780, 1500, 54, 100, 2000, 0.75);
    syllable(0.15, 0.12, 1420, 2150, 1980, 38, 110, 2150, 0.85);
  } else {
    syllable(0.0, 0.12, 860, 1720, 1380, 38, 105, 1900, 0.8);
    syllable(0.14, 0.16, 1320, 2340, 2580, 46, 135, 2250, 0.9);
  }
}

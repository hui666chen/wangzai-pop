// Warm, playful Web Audio API chimes (wooden marimba / café bell feel, zero harsh buzzers)

let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, delay, dur, vol = 0.08, type = 'sine') {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

export function playSoftTap(enabled = true) {
  if (!enabled) return;
  playTone(587.33, 0, 0.09, 0.055, 'triangle'); // D5 soft wood pop
}

export function playTilePop(enabled = true, stepIndex = 0) {
  if (!enabled) return;
  const scale = [523.25, 587.33, 659.25, 783.99, 880.0];
  const f = scale[stepIndex % scale.length];
  playTone(f, 0, 0.11, 0.065, 'triangle');
}

export function playGentleNudge(enabled = true) {
  if (!enabled) return;
  // Soft low wooden thud, never a harsh buzzer!
  playTone(329.63, 0, 0.12, 0.045, 'sine');
  playTone(293.66, 0.07, 0.14, 0.04, 'sine');
}

export function playGentleSuccess(enabled = true) {
  if (!enabled) return;
  playTone(523.25, 0, 0.16, 0.065); // C5
  playTone(659.25, 0.08, 0.18, 0.07); // E5
  playTone(783.99, 0.16, 0.25, 0.065); // G5
}

export function playScenarioComplete(enabled = true) {
  if (!enabled) return;
  playTone(523.25, 0, 0.18, 0.065); // C5
  playTone(659.25, 0.09, 0.2, 0.07); // E5
  playTone(783.99, 0.18, 0.22, 0.075); // G5
  playTone(1046.5, 0.28, 0.45, 0.08); // C6
  playTone(1318.5, 0.36, 0.5, 0.05); // E6 shimmer
}

// Crisp coin clink when earning a waiter tip or trade deal profit
export function playCoinChime(enabled = true) {
  if (!enabled) return;
  playTone(987.77, 0, 0.1, 0.075, 'triangle'); // B5
  playTone(1318.51, 0.07, 0.26, 0.085, 'sine'); // E6 sparkle
}

// Cheerful cash-register payout chord when finishing a shift/deal
export function playCashRegister(enabled = true) {
  if (!enabled) return;
  playTone(783.99, 0, 0.11, 0.065, 'triangle'); // G5
  playTone(987.77, 0.08, 0.12, 0.07, 'triangle'); // B5
  playTone(1174.66, 0.16, 0.14, 0.075, 'triangle'); // D6
  playTone(1567.98, 0.24, 0.42, 0.085, 'sine'); // G6 coin ring
}

// Small dockside sounds, synthesized: no audio files, no network.

let ctx = null;

function tone(freq, dur, type, gain, slideTo) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  amp.gain.setValueAtTime(gain, ctx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + dur);
}

export function playSound(state, name) {
  if (state.muted) return;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
  } catch (err) {
    return;
  }
  if (name === "cast") tone(520, 0.28, "sine", 0.06, 180);
  else if (name === "splash") tone(220, 0.18, "triangle", 0.08, 90);
  else if (name === "bite") { tone(880, 0.12, "square", 0.05); tone(1174, 0.16, "square", 0.05); }
  else if (name === "hook") tone(392, 0.22, "triangle", 0.09, 587);
  else if (name === "land") { tone(523, 0.16, "triangle", 0.09); tone(659, 0.16, "triangle", 0.09); tone(784, 0.3, "triangle", 0.09); }
  else if (name === "buy") tone(988, 0.14, "sine", 0.07, 1318);
  else if (name === "snap") tone(1400, 0.2, "sawtooth", 0.06, 160);
}

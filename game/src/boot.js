// Boot, fixed-step loop, and the staged states the screenshots are taken from.
// ?shot=cover|bite|shop freezes a real game state for the maker's screenshots.

import { newDay, step } from "./state.js";
import { drawScene } from "./scene.js";
import { drawLedger, drawOverlays } from "./ledger.js";
import { attachControls } from "./controls.js";
import { playSound } from "./sound.js";

const canvas = document.getElementById("water");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 20261213);
let state = newDay(seed);
let input = attachControls(canvas, state, {
  sound: (name) => playSound(state, name),
  newDay: () => { state = newDay(seed + Math.floor(Math.random() * 9999)); input = attachControls(canvas, state, { sound: (n) => playSound(state, n), newDay: () => location.reload() }); },
});

function seedCatches(s, rows) {
  for (const row of rows) {
    s.catches.push(row);
    s.earnings = Math.round((s.earnings + row.value) * 10) / 10;
  }
  s.catches.sort((a, b) => b.at - a.at);
}

function stageShot(name) {
  if (name === "cover") {
    // Mid-fight at dawn: fish on the line, three already counted in the log.
    state.minutes = 7 * 60 + 42;
    state.spot = 1;
    state.depth = 3.2;
    state.castM = 27.5;
    state.phase = "fighting";
    state.fish = { id: "bass", kg: 3.42, value: 177.8 };
    state.lineOut = 16.4;
    state.tension = 0.68;
    state.running = true;
    state.stamina = 0.55;
    state.stats = { casts: 9, bites: 7, hooked: 5, lost: 1, snapped: 0 };
    seedCatches(state, [
      { id: "perch", kg: 0.86, value: 18.9, spot: "Reed Shallows", depth: 1.8, castM: 18.2, at: 392 },
      { id: "bream", kg: 1.94, value: 58.2, spot: "Channel Drop", depth: 2.8, castM: 24.6, at: 428 },
      { id: "mullet", kg: 1.37, value: 24.7, spot: "Channel Drop", depth: 1.4, castM: 21.0, at: 451 },
    ]);
    state.message = "Estuary Bass running deep. Ease off, then wind it home.";
    state.messageKind = "good";
  } else if (name === "bite") {
    state.minutes = 17 * 60 + 58;
    state.spot = 2;
    state.depth = 3.8;
    state.castM = 23.8;
    state.phase = "bite";
    state.biteWindow = 0.8;
    state.fish = { id: "eel", kg: 1.46, value: 93.4 };
    state.tension = 0.12;
    state.stats = { casts: 21, bites: 15, hooked: 11, lost: 3, snapped: 1 };
    seedCatches(state, [
      { id: "sprat", kg: 0.24, value: 3.4, spot: "Reed Shallows", depth: 1.0, castM: 14.5, at: 371 },
      { id: "perch", kg: 1.12, value: 24.6, spot: "Old Pier Posts", depth: 2.2, castM: 19.8, at: 512 },
      { id: "bass", kg: 2.87, value: 149.2, spot: "Channel Drop", depth: 3.4, castM: 28.1, at: 704 },
      { id: "pike", kg: 3.65, value: 131.4, spot: "Channel Drop", depth: 2.6, castM: 25.4, at: 891 },
      { id: "bream", kg: 2.31, value: 69.3, spot: "Old Pier Posts", depth: 3.0, castM: 22.7, at: 1002 },
    ]);
    state.gear = { bait: 2, rod: 1, line: 1, net: 1 };
    state.spent = 133;
    state.message = "BITE at the pier posts, dusk. Strike now: SPACE or click.";
    state.messageKind = "good";
  } else if (name === "shop") {
    state.minutes = 12 * 60 + 24;
    state.spot = 0;
    state.depth = 1.8;
    state.castM = 19.6;
    state.phase = "waiting";
    state.waitLeft = 3.4;
    state.nibbles = 1;
    state.panel = "shop";
    state.stats = { casts: 14, bites: 10, hooked: 8, lost: 2, snapped: 0 };
    seedCatches(state, [
      { id: "mullet", kg: 1.58, value: 28.4, spot: "Reed Shallows", depth: 1.2, castM: 16.9, at: 405 },
      { id: "bream", kg: 2.44, value: 73.2, spot: "Channel Drop", depth: 3.0, castM: 26.3, at: 588 },
      { id: "pike", kg: 4.18, value: 150.5, spot: "Channel Drop", depth: 2.4, castM: 29.0, at: 663 },
      { id: "perch", kg: 0.97, value: 21.3, spot: "Reed Shallows", depth: 1.8, castM: 17.4, at: 719 },
    ]);
    state.gear = { bait: 1, rod: 1, line: 0, net: 0 };
    state.spent = 63;
    state.message = "Midday lull. Spend the takings, then fish the dusk rise.";
    state.messageKind = "info";
  } else if (name === "landed") {
    state.minutes = 9 * 60 + 16;
    state.spot = 1;
    state.depth = 4.4;
    state.castM = 31.2;
    state.phase = "landed";
    state.stats = { casts: 12, bites: 9, hooked: 7, lost: 2, snapped: 1 };
    seedCatches(state, [
      { id: "perch", kg: 0.74, value: 16.3, spot: "Reed Shallows", depth: 1.6, castM: 15.8, at: 388 },
      { id: "bass", kg: 3.05, value: 158.6, spot: "Channel Drop", depth: 3.6, castM: 27.9, at: 497 },
      { id: "sturgeon", kg: 6.84, value: 601.9, spot: "Channel Drop", depth: 4.4, castM: 31.2, at: 556 },
    ]);
    state.lastCatch = state.catches[0];
    state.message = "Lantern Sturgeon, 6.84 kg. Dock scale pays $601.9.";
    state.messageKind = "good";
  }
}

const shot = params.get("shot");
if (shot) stageShot(shot);

let last = performance.now();
let acc = 0;
let prevPhase = state.phase;
const status = document.getElementById("status");

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!shot) {
    acc += dt;
    while (acc >= 1 / 60) {
      step(state, 1 / 60, input);
      acc -= 1 / 60;
    }
    if (state.phase !== prevPhase) {
      if (state.phase === "bite") playSound(state, "bite");
      if (state.phase === "landed") playSound(state, "land");
      if (state.phase === "lost") playSound(state, "snap");
      if (state.phase === "waiting" && prevPhase === "flying") playSound(state, "splash");
      prevPhase = state.phase;
      if (status) status.textContent = state.message;
    }
  } else {
    state.t += dt;
  }
  drawScene(ctx, state);
  drawLedger(ctx, state);
  drawOverlays(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

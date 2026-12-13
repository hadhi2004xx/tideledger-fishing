// The day itself: one state object, advanced in fixed steps.
// Phases: idle -> charging -> flying -> waiting -> bite -> fighting -> landed/lost.

import { SPECIES, SPOTS, GEAR, DAY_START_MIN, DAY_END_MIN, speciesById, priceOf, phaseOfDay } from "./species.js";

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function newDay(seed) {
  return {
    rng: makeRng(seed),
    t: 0,
    minutes: DAY_START_MIN,
    phase: "idle",
    spot: 1,
    depth: 2.4,
    charge: 0,
    chargeDir: 1,
    castM: 0,
    bobber: { x: 0, y: 0, vx: 0, vy: 0, sink: 0 },
    waitLeft: 0,
    biteWindow: 0,
    nibbles: 0,
    fish: null,
    tension: 0,
    lineOut: 0,
    stamina: 1,
    runTimer: 0,
    running: false,
    catches: [],
    earnings: 0,
    spent: 0,
    gear: { bait: 0, rod: 0, line: 0, net: 0 },
    panel: "log",
    message: "Hold SPACE to charge the cast. Release to throw.",
    messageKind: "info",
    splash: [],
    ripples: [],
    lastCatch: null,
    dayOver: false,
    paused: false,
    muted: false,
    help: false,
    stats: { casts: 0, bites: 0, hooked: 0, lost: 0, snapped: 0 },
  };
}

export function spotOf(state) {
  return SPOTS[state.spot];
}

export function wallet(state) {
  return Math.round((state.earnings - state.spent) * 10) / 10;
}

function say(state, text, kind) {
  state.message = text;
  state.messageKind = kind || "info";
}

export function setSpot(state, index) {
  if (state.phase !== "idle" && state.phase !== "landed" && state.phase !== "lost") return;
  state.spot = Math.max(0, Math.min(SPOTS.length - 1, index));
  state.depth = Math.min(state.depth, spotOf(state).maxDepth);
  state.phase = "idle";
  say(state, spotOf(state).name + ": " + spotOf(state).note + ".");
}

export function adjustDepth(state, delta) {
  const max = spotOf(state).maxDepth;
  state.depth = Math.round(Math.max(0.3, Math.min(max, state.depth + delta)) * 10) / 10;
}

export function startCharge(state) {
  if (state.dayOver) return;
  if (state.phase === "idle" || state.phase === "landed" || state.phase === "lost") {
    state.phase = "charging";
    state.charge = 0;
    state.chargeDir = 1;
    state.lastCatch = null;
  }
}

export function releaseCast(state) {
  if (state.phase !== "charging") return;
  const power = 0.25 + state.charge * 0.75;
  const rodBonus = 1 + state.gear.rod * 0.14;
  state.castM = Math.round(power * 34 * rodBonus * 10) / 10;
  state.phase = "flying";
  state.bobber = { x: 0, y: 0, vx: power, vy: -1, sink: 0 };
  state.stats.casts += 1;
  state.minutes += 2;
}

function pickFish(state) {
  const pool = spotOf(state).pool;
  const phase = phaseOfDay(state.minutes);
  const bait = state.gear.bait;
  let best = null;
  let bestScore = -1;
  for (const id of pool) {
    const sp = speciesById(id);
    const mid = (sp.depth[0] + sp.depth[1]) / 2;
    const depthFit = Math.max(0, 1 - Math.abs(state.depth - mid) / 2.6);
    let weight = 0.25 + depthFit * 1.6;
    if (phase !== "day" && sp.priceKg >= 50) weight *= 1.7;
    if (phase === "dusk" && id === "eel") weight *= 2.2;
    weight *= 1 + bait * 0.22 * (sp.priceKg / 60);
    const score = weight * (0.35 + state.rng());
    if (score > bestScore) { bestScore = score; best = sp; }
  }
  const t = Math.pow(state.rng(), 1.6);
  const kg = Math.round((best.minKg + t * (best.maxKg - best.minKg)) * 100) / 100;
  return { id: best.id, kg, value: priceOf({ id: best.id, kg }) };
}

function armWait(state) {
  const phase = phaseOfDay(state.minutes);
  const baitCut = state.gear.bait * 0.7;
  const base = phase === "day" ? 6.5 : 4.2;
  state.waitLeft = Math.max(1.6, base - baitCut + state.rng() * 4.5);
  state.nibbles = 0;
}

export function pressAction(state) {
  // One button, three jobs: charge a cast, strike on the bite, start reeling.
  if (state.phase === "bite") {
    state.phase = "fighting";
    state.stats.hooked += 1;
    state.lineOut = state.castM;
    state.stamina = 1;
    state.tension = 0.35;
    state.runTimer = 1.2 + state.rng() * 1.6;
    state.running = false;
    say(state, "Hooked! Hold to reel, ease off when the line screams.", "good");
    return "hooked";
  }
  if (state.phase === "waiting") {
    say(state, "Too early. Watch the bobber, strike on the dip.", "warn");
    state.waitLeft += 1.5;
    return "early";
  }
  startCharge(state);
  return "charge";
}

function landFish(state) {
  const fish = state.fish;
  const slip = fish.kg < 0.4 && state.gear.net === 0 && state.rng() < 0.18;
  if (slip) {
    state.phase = "lost";
    state.stats.lost += 1;
    say(state, "It slipped the hook at the dock edge. A landing net would hold it.", "warn");
    state.fish = null;
    return;
  }
  const entry = {
    id: fish.id, kg: fish.kg, value: fish.value,
    spot: spotOf(state).name, depth: state.depth, castM: state.castM,
    at: state.minutes,
  };
  state.catches.unshift(entry);
  state.earnings = Math.round((state.earnings + fish.value) * 10) / 10;
  state.lastCatch = entry;
  state.phase = "landed";
  state.minutes += 4;
  say(state, speciesById(fish.id).name + ", " + fish.kg.toFixed(2) + " kg. Dock scale pays $" + fish.value.toFixed(1) + ".", "good");
  state.fish = null;
}

function loseFish(state, why) {
  state.phase = "lost";
  state.stats.lost += 1;
  if (why === "snap") state.stats.snapped += 1;
  say(state, why === "snap" ? "The line snapped. Braided line would have held." : "It shook free. Keep tension in the green band.", "warn");
  state.fish = null;
  state.minutes += 3;
}

export function buyGear(state, gearId) {
  const item = GEAR.find((g) => g.id === gearId);
  if (!item) return false;
  if (state.gear[gearId] >= item.max) { say(state, item.name + " is already at its best.", "warn"); return false; }
  const cost = item.cost + state.gear[gearId] * Math.round(item.cost * 0.6);
  if (wallet(state) < cost) { say(state, "Not enough in the tin for " + item.name + " ($" + cost + ").", "warn"); return false; }
  state.spent = Math.round((state.spent + cost) * 10) / 10;
  state.gear[gearId] += 1;
  say(state, "Bought " + item.name + " for $" + cost + ". " + item.note + ".", "good");
  return true;
}

export function gearCost(state, item) {
  return item.cost + state.gear[item.id] * Math.round(item.cost * 0.6);
}

export function daySummary(state) {
  const best = state.catches.reduce((a, c) => (!a || c.kg > a.kg ? c : a), null);
  const speciesSeen = new Set(state.catches.map((c) => c.id)).size;
  const totalKg = state.catches.reduce((a, c) => a + c.kg, 0);
  return { count: state.catches.length, best, speciesSeen, totalKg, earnings: state.earnings, wallet: wallet(state) };
}

export function step(state, dt, input) {
  if (state.paused) return;
  state.t += dt;
  if (!state.dayOver) state.minutes += dt * 0.55;
  if (state.minutes >= DAY_END_MIN && !state.dayOver) {
    state.dayOver = true;
    state.phase = "idle";
    state.panel = "log";
    say(state, "Last light. The ledger is the day: sell up and count it.", "good");
  }
  for (const r of state.ripples) { r.r += dt * 26; r.a -= dt * 0.5; }
  state.ripples = state.ripples.filter((r) => r.a > 0);
  for (const s of state.splash) { s.y += s.vy * dt; s.vy += 520 * dt; s.a -= dt * 1.4; }
  state.splash = state.splash.filter((s) => s.a > 0);

  if (state.phase === "charging") {
    state.charge += state.chargeDir * dt * 0.85;
    if (state.charge >= 1) { state.charge = 1; state.chargeDir = -1; }
    if (state.charge <= 0) { state.charge = 0; state.chargeDir = 1; }
  }

  if (state.phase === "flying") {
    const b = state.bobber;
    b.x += b.vx * dt * 1.5;
    b.y += b.vy * dt * 1.5;
    b.vy += dt * 2.6;
    if (b.y >= 0 && b.vy > 0) {
      state.phase = "waiting";
      armWait(state);
      state.ripples.push({ x: b.x, r: 4, a: 0.8 });
      say(state, "Cast " + state.castM.toFixed(1) + " m, bait at " + state.depth.toFixed(1) + " m. Wait for the dip.", "info");
    }
  }

  if (state.phase === "waiting") {
    state.bobber.sink = Math.min(1, state.bobber.sink + dt * 0.8);
    state.waitLeft -= dt;
    if (state.waitLeft < 1.4 && state.nibbles === 0) {
      state.nibbles = 1;
      state.ripples.push({ x: state.bobber.x, r: 3, a: 0.7 });
    }
    if (state.waitLeft <= 0) {
      state.fish = pickFish(state);
      state.phase = "bite";
      state.biteWindow = 0.95;
      state.stats.bites += 1;
      state.ripples.push({ x: state.bobber.x, r: 6, a: 1 });
      say(state, "BITE. Strike now: SPACE or click.", "good");
    }
  }

  if (state.phase === "bite") {
    state.biteWindow -= dt;
    if (state.biteWindow <= 0) {
      state.phase = "waiting";
      state.fish = null;
      armWait(state);
      state.waitLeft += 2;
      say(state, "Missed it. The bait is still down there.", "warn");
    }
  }

  if (state.phase === "fighting" && state.fish) {
    const sp = speciesById(state.fish.id);
    const heft = 0.55 + state.fish.kg / Math.max(1, sp.maxKg);
    state.runTimer -= dt;
    if (state.runTimer <= 0) {
      state.running = !state.running && state.rng() < 0.75;
      state.runTimer = state.running ? 0.7 + state.rng() * 0.9 : 1.1 + state.rng() * 1.8;
    }
    const reeling = input.hold;
    const pull = sp.fight * heft * (state.running ? 1.55 : 0.8);
    const rodEase = 1 - state.gear.rod * 0.09;
    if (reeling) {
      state.tension += dt * (0.44 + pull * 0.42) * rodEase;
      state.lineOut -= dt * (2.9 - heft * 0.9) * (1 - state.tension * 0.3);
      if (state.tension > 0.4 && state.tension < 0.88) state.stamina -= dt * 0.2;
    } else {
      state.tension -= dt * 0.95;
      state.lineOut += dt * pull * 1.15;
      state.stamina -= dt * 0.03;
    }
    if (state.running) state.tension += dt * 0.15 * rodEase;
    state.tension = Math.max(0, Math.min(1.15, state.tension));
    state.stamina = Math.max(0, state.stamina);
    const snapAt = 1 + state.gear.line * 0.09;
    if (state.tension >= snapAt) { loseFish(state, "snap"); return; }
    if (state.tension <= 0.02 && state.lineOut > state.castM + 6) { loseFish(state, "slack"); return; }
    if (state.lineOut <= 1.2) { landFish(state); return; }
    if (state.stamina <= 0) state.lineOut -= dt * 3.2;
  }
}

export { SPECIES };

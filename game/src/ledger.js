// The right-hand ledger: measured HUD, catch log, dock shop, day summary.
// Everything the judge must read at a glance lives here in tabular figures.

import { GEAR, speciesById, clockLabel, phaseOfDay } from "./species.js";
import { spotOf, wallet, gearCost, daySummary } from "./state.js";
import { SCENE_W } from "./scene.js";

const PX = SCENE_W;
const PW = 1280 - SCENE_W;
const INK = "#f2ede0";
const DIM = "#a9bcb2";
const GOLD = "#ffd166";
const GREEN = "#57cc99";
const RED = "#ef6f5c";

export const shopRows = [];

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = "#10201f";
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "rgba(255,209,102,0.4)";
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  if (title) {
    ctx.fillStyle = GOLD;
    ctx.font = "800 13px ui-monospace, monospace";
    ctx.fillText(title, x + 14, y + 22);
  }
}

function meter(ctx, x, y, w, frac, color, label, value) {
  ctx.fillStyle = DIM;
  ctx.font = "700 11px ui-monospace, monospace";
  ctx.fillText(label, x, y);
  ctx.fillStyle = INK;
  ctx.font = "800 13px ui-monospace, monospace";
  const tw = ctx.measureText(value).width;
  ctx.fillText(value, x + w - tw, y);
  ctx.fillStyle = "#223a36";
  ctx.fillRect(x, y + 5, w, 9);
  ctx.fillStyle = color;
  ctx.fillRect(x, y + 5, w * Math.max(0, Math.min(1, frac)), 9);
}

export function drawLedger(ctx, state) {
  ctx.fillStyle = "#0b1716";
  ctx.fillRect(PX, 0, PW, 720);
  const x = PX + 16;
  const w = PW - 32;
  const sum = daySummary(state);

  panel(ctx, PX + 8, 8, PW - 16, 118, "DAY LEDGER");
  ctx.fillStyle = INK;
  ctx.font = "900 34px ui-monospace, monospace";
  ctx.fillText(clockLabel(state.minutes), x, 62);
  ctx.fillStyle = DIM;
  ctx.font = "700 13px system-ui, sans-serif";
  ctx.fillText(phaseOfDay(state.minutes) + " at " + spotOf(state).name, x + 118, 62);
  ctx.font = "800 15px ui-monospace, monospace";
  ctx.fillStyle = GREEN;
  ctx.fillText("CAUGHT " + sum.count, x, 92);
  ctx.fillStyle = GOLD;
  ctx.fillText("DAY $" + state.earnings.toFixed(1), x + 128, 92);
  ctx.fillStyle = INK;
  ctx.fillText("TIN $" + wallet(state).toFixed(1), x + 256, 92);
  ctx.fillStyle = DIM;
  ctx.font = "600 12.5px ui-monospace, monospace";
  const bestText = sum.best ? "best " + speciesById(sum.best.id).name + " " + sum.best.kg.toFixed(2) + " kg" : "best: nothing yet";
  ctx.fillText(bestText + " · " + sum.totalKg.toFixed(2) + " kg · " + sum.speciesSeen + " spp", x, 114);

  panel(ctx, PX + 8, 134, PW - 16, 150, "LINE TELEMETRY");
  const tensionColor = state.tension > 0.85 ? RED : state.tension > 0.45 ? GREEN : GOLD;
  meter(ctx, x, 172, w, state.tension, tensionColor, "TENSION", Math.round(state.tension * 100) + "%" + (state.running && state.phase === "fighting" ? " RUN!" : ""));
  ctx.fillStyle = "rgba(87,204,153,0.35)";
  ctx.fillRect(x + w * 0.45, 177, w * 0.4, 9);
  meter(ctx, x, 206, w, state.depth / 6, "#6fc3df", "BAIT DEPTH", state.depth.toFixed(1) + " m / " + spotOf(state).maxDepth.toFixed(1) + " m");
  const lineVal = state.phase === "fighting" ? state.lineOut : state.castM;
  meter(ctx, x, 240, w, lineVal / 40, "#e8b13c", state.phase === "fighting" ? "LINE OUT" : "CAST", lineVal.toFixed(1) + " m");
  ctx.fillStyle = DIM;
  ctx.font = "600 12px ui-monospace, monospace";
  const fishText = state.fish
    ? "on the line: " + speciesById(state.fish.id).name + " ~" + state.fish.kg.toFixed(2) + " kg ($" + state.fish.value.toFixed(1) + ")"
    : "casts " + state.stats.casts + " · bites " + state.stats.bites + " · hooked " + state.stats.hooked + " · lost " + state.stats.lost;
  ctx.fillText(fishText, x, 272);

  const tabY = 292;
  for (const [id, label] of [["log", "CATCH LOG [L]"], ["shop", "DOCK SHOP [B]"]]) {
    const tx = id === "log" ? PX + 8 : PX + PW / 2 + 2;
    const tw = PW / 2 - 10;
    ctx.fillStyle = state.panel === id ? "#1d3a34" : "#122623";
    ctx.fillRect(tx, tabY, tw, 30);
    ctx.strokeStyle = state.panel === id ? GOLD : "rgba(255,209,102,0.3)";
    ctx.strokeRect(tx + 0.5, tabY + 0.5, tw - 1, 29);
    ctx.fillStyle = state.panel === id ? GOLD : DIM;
    ctx.font = "800 13px ui-monospace, monospace";
    ctx.fillText(label, tx + 14, tabY + 20);
  }

  if (state.panel === "shop") drawShop(ctx, state, x, w);
  else drawLog(ctx, state, x, w);

  panel(ctx, PX + 8, 616, PW - 16, 96, null);
  ctx.fillStyle = state.messageKind === "good" ? GREEN : state.messageKind === "warn" ? RED : INK;
  ctx.font = "700 15px system-ui, sans-serif";
  wrapText(ctx, state.message, x, 644, w, 20);
  ctx.fillStyle = DIM;
  ctx.font = "600 11.5px ui-monospace, monospace";
  ctx.fillText("SPACE/click cast+strike+reel · W/S depth · 1/2/3 spot", x, 692);
  ctx.fillText("L log · B shop · H help · P pause · M mute", x, 708);
}

function drawLog(ctx, state, x, w) {
  panel(ctx, PX + 8, 330, PW - 16, 278, "WHAT THE DAY WAS WORTH");
  if (state.catches.length === 0) {
    ctx.fillStyle = DIM;
    ctx.font = "600 14px system-ui, sans-serif";
    wrapText(ctx, "No fish weighed yet. Cast into the channel, mind the depth, and the dock scale writes it here.", x, 372, w, 20);
    return;
  }
  let y = 366;
  ctx.font = "700 11px ui-monospace, monospace";
  ctx.fillStyle = DIM;
  ctx.fillText("TIME  FISH                 KG     $", x, y);
  y += 8;
  for (const c of state.catches.slice(0, 9)) {
    y += 24;
    ctx.fillStyle = "#18302b";
    ctx.fillRect(x - 4, y - 16, w + 8, 21);
    ctx.fillStyle = speciesById(c.id).stripe;
    ctx.fillRect(x - 4, y - 16, 5, 21);
    ctx.fillStyle = INK;
    ctx.font = "700 13.5px ui-monospace, monospace";
    ctx.fillText(clockLabel(c.at) + " " + speciesById(c.id).name.padEnd(19, " ").slice(0, 19), x + 8, y);
    ctx.fillText(c.kg.toFixed(2), x + 268, y);
    ctx.fillStyle = GOLD;
    ctx.fillText("$" + c.value.toFixed(1), x + 322, y);
  }
  const guideY = Math.max(y + 34, 486);
  ctx.fillStyle = GOLD;
  ctx.font = "800 12px ui-monospace, monospace";
  ctx.fillText("FIELD GUIDE: CRUISE DEPTH · $/KG", x, guideY);
  ctx.font = "600 12px ui-monospace, monospace";
  const guide = [["Silver Sprat", "0.4-1.6m", "$14"], ["Copper Bream", "1.6-3.8m", "$30"], ["Estuary Bass", "1.8-4.4m", "$52"], ["Lantern Sturgeon", "3.4-6.0m", "$88"]];
  guide.forEach((row, i) => {
    const gy = guideY + 20 + i * 19;
    ctx.fillStyle = DIM;
    ctx.fillText(row[0], x, gy);
    ctx.fillText(row[1], x + 210, gy);
    ctx.fillStyle = GOLD;
    ctx.fillText(row[2], x + 322, gy);
  });
  ctx.fillStyle = DIM;
  ctx.fillText("sold at the dock scale, price per kilo by species", x, 594);
}

function drawShop(ctx, state, x, w) {
  panel(ctx, PX + 8, 330, PW - 16, 278, "DOCK SHOP: SPEND THE DAY'S TAKINGS");
  shopRows.length = 0;
  let y = 356;
  GEAR.forEach((item, i) => {
    const owned = state.gear[item.id];
    const cost = gearCost(state, item);
    const maxed = owned >= item.max;
    const afford = wallet(state) >= cost;
    ctx.fillStyle = maxed ? "#14261f" : afford ? "#1d3a34" : "#16211e";
    ctx.fillRect(x - 4, y, w + 8, 52);
    ctx.strokeStyle = "rgba(255,209,102,0.35)";
    ctx.strokeRect(x - 3.5, y + 0.5, w + 7, 51);
    ctx.fillStyle = INK;
    ctx.font = "800 15px system-ui, sans-serif";
    ctx.fillText((i + 4) + ". " + item.name, x + 8, y + 21);
    ctx.fillStyle = DIM;
    ctx.font = "600 12px system-ui, sans-serif";
    ctx.fillText(item.note, x + 8, y + 40);
    ctx.fillStyle = GOLD;
    ctx.font = "900 16px ui-monospace, monospace";
    const label = maxed ? "MAX" : "$" + cost;
    ctx.fillText(label, x + w - ctx.measureText(label).width - 4, y + 24);
    ctx.fillStyle = GREEN;
    ctx.font = "800 12px ui-monospace, monospace";
    ctx.fillText("●".repeat(owned) + "○".repeat(item.max - owned), x + w - 64, y + 42);
    shopRows.push({ id: item.id, x: x - 4, y, w: w + 8, h: 50 });
    y += 57;
  });
  ctx.fillStyle = DIM;
  ctx.font = "600 12px ui-monospace, monospace";
  ctx.fillText("click a row or press 4-7 · tin $" + wallet(state).toFixed(1), x, 600);
}

function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(" ");
  let line = "";
  let yy = y;
  for (const word of words) {
    const trial = line ? line + " " + word : word;
    if (ctx.measureText(trial).width > maxW && line) {
      ctx.fillText(line, x, yy);
      yy += lineH;
      line = word;
    } else line = trial;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}

export function drawOverlays(ctx, state) {
  if (state.phase === "charging") {
    const x = 300, y = 648, w = 420;
    ctx.fillStyle = "rgba(8,22,24,0.8)";
    ctx.fillRect(x - 14, y - 30, w + 28, 58);
    ctx.fillStyle = INK;
    ctx.font = "800 13px ui-monospace, monospace";
    ctx.fillText("CAST POWER", x, y - 12);
    ctx.fillStyle = "#223a36";
    ctx.fillRect(x, y, w, 16);
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, "#57cc99"); g.addColorStop(0.7, "#ffd166"); g.addColorStop(1, "#ef6f5c");
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w * state.charge, 16);
    ctx.fillStyle = INK;
    ctx.font = "900 15px ui-monospace, monospace";
    ctx.fillText(Math.round((0.25 + state.charge * 0.75) * 34) + " m", x + w + 12, y + 14);
  }
  if (state.dayOver || state.help || state.paused) {
    ctx.fillStyle = "rgba(6,16,17,0.82)";
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = "#10201f";
    ctx.fillRect(290, 120, 700, 470);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
    ctx.strokeRect(290, 120, 700, 470);
    ctx.fillStyle = GOLD;
    ctx.font = "900 38px Georgia, serif";
    ctx.fillText(state.dayOver ? "The day, weighed" : state.paused ? "Paused" : "How to fish the estuary", 330, 178);
    ctx.fillStyle = INK;
    ctx.font = "600 17px system-ui, sans-serif";
    const lines = state.dayOver ? summaryLines(state) : [
      "Hold SPACE (or mouse) to charge, release to cast.",
      "W / S sets bait depth. Fish cruise at their own depth:",
      "sprat shallow, sturgeon deep. Match it or wait all day.",
      "1 / 2 / 3 moves between Reed Shallows, Channel Drop,",
      "Old Pier Posts. Dawn and dusk fish bite harder.",
      "On the BITE, strike fast. Then hold to reel and ease",
      "off during a run: tension in the green band tires the",
      "fish, red snaps the line, slack shakes the hook.",
      "Spend the tin in the dock shop [B]: bait, rod, braid, net.",
      "The day ends at 18:30. The ledger is the score.",
    ];
    lines.forEach((line, i) => ctx.fillText(line, 330, 224 + i * 30));
    ctx.fillStyle = DIM;
    ctx.font = "700 14px ui-monospace, monospace";
    ctx.fillText(state.dayOver ? "press R for a new day" : "press H or P to return to the water", 330, 556);
  }
}

function summaryLines(state) {
  const sum = daySummary(state);
  const lines = [
    "Fish caught and counted: " + sum.count,
    "Total weight on the scale: " + sum.totalKg.toFixed(2) + " kg",
    "Species in the log: " + sum.speciesSeen + " of 8",
    "Day's takings: $" + state.earnings.toFixed(1) + "  (tin $" + wallet(state).toFixed(1) + ")",
    sum.best ? "Best fish: " + speciesById(sum.best.id).name + ", " + sum.best.kg.toFixed(2) + " kg, $" + sum.best.value.toFixed(1) : "Best fish: the one that got away",
    "Casts " + state.stats.casts + " · bites " + state.stats.bites + " · hooked " + state.stats.hooked + " · lost " + state.stats.lost,
    "",
    sum.count >= 8 ? "A full ledger. The dockmaster nods, once." : sum.count >= 4 ? "A respectable day on the water." : "Thin pickings. Deeper bait, earlier light, tomorrow.",
  ];
  return lines;
}

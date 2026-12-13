// Drawing the estuary: sky, water column, dock, angler, line and fish.
// The right 408 px belong to the ledger; the scene owns the rest.

import { speciesById, phaseOfDay } from "./species.js";
import { spotOf } from "./state.js";

export const SCENE_W = 872;
export const SURFACE_Y = 318;
export const DEPTH_PX = 44;

const SKIES = {
  dawn: ["#f2b879", "#e88f5a", "#7fb0a5"],
  day: ["#a8d3d8", "#6fa8b4", "#3f7d8c"],
  dusk: ["#e8975a", "#b85c48", "#4a6b74"],
};

export function bobberX(state) {
  return 330 + state.castM * 12.5;
}

export function depthY(depthM) {
  return SURFACE_Y + depthM * DEPTH_PX;
}

function sky(ctx, state) {
  const phase = phaseOfDay(state.minutes);
  const cols = SKIES[phase];
  const g = ctx.createLinearGradient(0, 0, 0, SURFACE_Y);
  g.addColorStop(0, cols[0]);
  g.addColorStop(0.62, cols[1]);
  g.addColorStop(1, cols[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE_W, SURFACE_Y);
  const dayT = (state.minutes - 360) / 750;
  const sunX = 90 + dayT * 660;
  const sunY = 250 - Math.sin(Math.max(0, Math.min(1, dayT)) * Math.PI) * 175;
  ctx.fillStyle = phase === "day" ? "#fff3c4" : "#ffd9a0";
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,240,200,0.35)";
  ctx.beginPath(); ctx.arc(sunX, sunY, 58, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 211 + state.t * (4 + i)) % 980) - 60;
    const cy = 52 + i * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 13, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 38, cy + 5, 44, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = phase === "day" ? "#4c7a72" : "#3d5c58";
  ctx.beginPath();
  ctx.moveTo(0, SURFACE_Y);
  for (let x = 0; x <= SCENE_W; x += 24) {
    ctx.lineTo(x, SURFACE_Y - 46 - Math.sin(x * 0.008 + 1.7) * 30 - Math.sin(x * 0.021) * 12);
  }
  ctx.lineTo(SCENE_W, SURFACE_Y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(20,40,38,0.55)";
  for (let i = 0; i < 26; i++) {
    const tx = 18 + i * 34 + Math.sin(i * 7.3) * 8;
    const th = 26 + (i % 5) * 7;
    ctx.beginPath();
    ctx.moveTo(tx, SURFACE_Y - 34);
    ctx.lineTo(tx + 7, SURFACE_Y - 34 - th);
    ctx.lineTo(tx + 14, SURFACE_Y - 34);
    ctx.closePath(); ctx.fill();
  }
}

function water(ctx, state) {
  const g = ctx.createLinearGradient(0, SURFACE_Y, 0, 720);
  g.addColorStop(0, "#2e7d86");
  g.addColorStop(0.35, "#1d5a68");
  g.addColorStop(1, "#0d2f3d");
  ctx.fillStyle = g;
  ctx.fillRect(0, SURFACE_Y, SCENE_W, 720 - SURFACE_Y);
  ctx.strokeStyle = "rgba(190,235,230,0.16)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const y = SURFACE_Y + 26 + i * 52;
    ctx.beginPath();
    for (let x = 0; x <= SCENE_W; x += 16) {
      const yy = y + Math.sin(x * 0.02 + state.t * 1.4 + i * 2.1) * 3;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,225,170,0.20)";
  for (let i = 0; i < 22; i++) {
    const gx = (i * 173 + Math.sin(state.t * 2 + i) * 14) % SCENE_W;
    ctx.fillRect(gx, SURFACE_Y + 4 + (i % 4) * 7, 26 - (i % 3) * 6, 2.5);
  }
  ctx.strokeStyle = "#bfe8e2";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 0; x <= SCENE_W; x += 10) {
    const y = SURFACE_Y + Math.sin(x * 0.045 + state.t * 2.6) * 2.2;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // depth ruler, left edge of the water column
  ctx.font = "600 12px ui-monospace, monospace";
  ctx.fillStyle = "rgba(220,245,240,0.85)";
  ctx.strokeStyle = "rgba(220,245,240,0.4)";
  ctx.lineWidth = 1;
  for (let m = 1; m <= 8; m++) {
    const y = depthY(m);
    if (y > 712) break;
    ctx.beginPath(); ctx.moveTo(SCENE_W - 28, y); ctx.lineTo(SCENE_W - 8, y); ctx.stroke();
    ctx.fillText(m + "m", SCENE_W - 58, y + 4);
  }
  const floorY = depthY(spotOf(state).maxDepth + 0.7);
  ctx.fillStyle = "#274b45";
  ctx.beginPath();
  ctx.moveTo(0, 720);
  for (let x = 0; x <= SCENE_W; x += 32) ctx.lineTo(x, floorY + Math.sin(x * 0.012 + state.spot * 3) * 14);
  ctx.lineTo(SCENE_W, 720);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(120,180,150,0.5)";
  for (let i = 0; i < 30; i++) {
    const wx = (i * 97 + state.spot * 41) % SCENE_W;
    const wy = floorY + 16 + (i % 4) * 9;
    ctx.fillRect(wx, wy - 20 - (i % 3) * 8, 3, 22 + (i % 3) * 8);
  }
}

export function drawFish(ctx, x, y, len, sp, flip, wobble) {
  const h = sp.shape === "deep" ? len * 0.46 : sp.shape === "long" ? len * 0.2 : len * 0.3;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -1 : 1, 1);
  ctx.rotate(Math.sin(wobble) * 0.08);
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(-len * 0.68, -h * 0.85);
  ctx.lineTo(-len * 0.6, 0);
  ctx.lineTo(-len * 0.68, h * 0.85);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-len * 0.05, -h * 0.42);
  ctx.lineTo(len * 0.14, -h * 0.95);
  ctx.lineTo(len * 0.3, -h * 0.4);
  ctx.closePath(); ctx.fill();
  const body = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  body.addColorStop(0, sp.body);
  body.addColorStop(0.55, sp.stripe);
  body.addColorStop(1, sp.body);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-len * 0.48, 0);
  ctx.quadraticCurveTo(-len * 0.1, -h * 0.62, len * 0.34, -h * 0.34);
  ctx.quadraticCurveTo(len * 0.56, -h * 0.1, len * 0.56, 0);
  ctx.quadraticCurveTo(len * 0.56, h * 0.14, len * 0.32, h * 0.36);
  ctx.quadraticCurveTo(-len * 0.12, h * 0.6, -len * 0.48, 0);
  ctx.fill();
  ctx.strokeStyle = "rgba(10,25,25,0.35)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(len * 0.3, 0, h * 0.34, -1.1, 1.1);
  ctx.stroke();
  if (sp.shape === "deep") {
    ctx.strokeStyle = sp.fin;
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(len * (0.05 - i * 0.16), -h * 0.4);
      ctx.lineTo(len * (0.0 - i * 0.16), h * 0.4);
      ctx.stroke();
    }
  }
  ctx.fillStyle = "#10201e";
  ctx.beginPath(); ctx.arc(len * 0.42, -h * 0.12, Math.max(2, len * 0.035), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(len * 0.435, -h * 0.16, Math.max(0.8, len * 0.013), 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function ambientFish(ctx, state) {
  const pool = spotOf(state).pool;
  for (let i = 0; i < 6; i++) {
    const sp = speciesById(pool[i % pool.length]);
    const speed = 14 + i * 5;
    const span = SCENE_W + 240;
    const raw = (state.t * speed + i * 263) % span;
    const flip = i % 2 === 1;
    const x = flip ? SCENE_W + 110 - raw : raw - 110;
    const mid = (sp.depth[0] + sp.depth[1]) / 2;
    const y = depthY(Math.min(mid, spotOf(state).maxDepth)) + Math.sin(state.t * 1.3 + i * 2.4) * 9;
    ctx.globalAlpha = 0.45;
    drawFish(ctx, x, y, 44 + (i % 3) * 16, sp, flip, state.t * 6 + i);
    ctx.globalAlpha = 1;
  }
}

function dockAndAngler(ctx, state) {
  ctx.fillStyle = "#5a4230";
  ctx.fillRect(0, SURFACE_Y - 8, 238, 14);
  ctx.fillStyle = "#6e5138";
  for (let i = 0; i < 6; i++) ctx.fillRect(6 + i * 39, SURFACE_Y - 8, 34, 5);
  ctx.fillStyle = "#463322";
  ctx.fillRect(28, SURFACE_Y + 4, 13, 130);
  ctx.fillRect(196, SURFACE_Y + 4, 13, 118);
  ctx.fillStyle = "#7a5c3e";
  ctx.fillRect(52, SURFACE_Y - 34, 44, 27);
  ctx.strokeStyle = "#463322"; ctx.lineWidth = 2;
  ctx.strokeRect(52, SURFACE_Y - 34, 44, 27);
  ctx.fillStyle = "#c96f2e";
  ctx.fillRect(104, SURFACE_Y - 26, 30, 19);
  const ax = 168;
  const ay = SURFACE_Y - 8;
  ctx.strokeStyle = "#20312e";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(ax, ay - 52); ctx.lineTo(ax - 12, ay); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax, ay - 52); ctx.lineTo(ax + 14, ay); ctx.stroke();
  ctx.strokeStyle = "#31544c";
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(ax, ay - 96); ctx.lineTo(ax + 3, ay - 50); ctx.stroke();
  ctx.fillStyle = "#d9a878";
  ctx.beginPath(); ctx.arc(ax + 5, ay - 112, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e8b13c";
  ctx.beginPath(); ctx.ellipse(ax + 5, ay - 120, 24, 6, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(ax - 8, ay - 134, 26, 13);
  const lean = state.phase === "fighting" ? -0.16 - state.tension * 0.14 : state.phase === "charging" ? 0.22 : 0.05;
  const handX = ax + 26;
  const handY = ay - 84;
  ctx.strokeStyle = "#31544c";
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(ax + 3, ay - 88); ctx.lineTo(handX, handY); ctx.stroke();
  const rodLen = 218;
  const rodAng = -0.62 + lean;
  const tipX = handX + Math.cos(rodAng) * rodLen;
  const tipY = handY + Math.sin(rodAng) * rodLen;
  ctx.strokeStyle = "#2b2118";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(handX - 22, handY + 16);
  ctx.quadraticCurveTo(handX + Math.cos(rodAng) * rodLen * 0.55, handY + Math.sin(rodAng) * rodLen * 0.55 - (state.phase === "fighting" ? state.tension * 26 : 4), tipX, tipY);
  ctx.stroke();
  ctx.fillStyle = "#c8d6d2";
  ctx.beginPath(); ctx.arc(handX + 4, handY + 10, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#20312e"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(handX + 4, handY + 10, 8, 0, Math.PI * 2); ctx.stroke();
  return { tipX, tipY };
}

function lineAndFish(ctx, state, tip) {
  const bx = bobberX(state);
  ctx.strokeStyle = "rgba(240,248,245,0.92)";
  ctx.lineWidth = 1.8;
  if (state.phase === "landed" && state.lastCatch) return;
  if (state.phase === "idle" || state.phase === "landed" || state.phase === "lost") {
    ctx.beginPath();
    ctx.moveTo(tip.tipX, tip.tipY);
    ctx.quadraticCurveTo(tip.tipX + 26, tip.tipY + 92, tip.tipX + 8, SURFACE_Y - 26);
    ctx.stroke();
    ctx.fillStyle = "#d84a35";
    ctx.beginPath(); ctx.arc(tip.tipX + 8, SURFACE_Y - 22, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f4efe2";
    ctx.beginPath(); ctx.arc(tip.tipX + 8, SURFACE_Y - 26, 6, Math.PI, Math.PI * 2); ctx.fill();
    return;
  }
  if (state.phase === "charging") {
    ctx.beginPath();
    ctx.moveTo(tip.tipX, tip.tipY);
    ctx.quadraticCurveTo(tip.tipX - 44, tip.tipY + 60, tip.tipX - 30, SURFACE_Y - 60);
    ctx.stroke();
    return;
  }
  if (state.phase === "flying") {
    const fx = tip.tipX + state.bobber.x * (bx - tip.tipX);
    const fy = tip.tipY + state.bobber.y * 190 + state.bobber.x * (SURFACE_Y - tip.tipY);
    ctx.beginPath(); ctx.moveTo(tip.tipX, tip.tipY); ctx.lineTo(fx, fy); ctx.stroke();
    ctx.fillStyle = "#d84a35";
    ctx.beginPath(); ctx.arc(fx, fy, 6, 0, Math.PI * 2); ctx.fill();
    return;
  }
  const dip = state.phase === "bite" ? 13 : state.nibbles ? 4 + Math.sin(state.t * 9) * 2 : Math.sin(state.t * 2.4) * 2;
  const by = SURFACE_Y + dip;
  const hookY = depthY(state.depth);
  if (state.phase === "fighting" && state.fish) {
    const sp = speciesById(state.fish.id);
    const close = 1 - Math.min(1, state.lineOut / Math.max(4, state.castM));
    const fx = bx - close * (bx - 300);
    const fy = hookY - close * (hookY - SURFACE_Y - 34) + Math.sin(state.t * 7) * 7;
    ctx.beginPath();
    ctx.moveTo(tip.tipX, tip.tipY);
    ctx.quadraticCurveTo((tip.tipX + fx) / 2, Math.min(tip.tipY, fy) - 18 - state.tension * 22, fx + 34, fy - 6);
    ctx.stroke();
    const len = 74 + Math.min(90, state.fish.kg * 17);
    drawFish(ctx, fx, fy, len, sp, true, state.t * 11);
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(fx - 30 + i * 15, fy - 22 - ((state.t * 60 + i * 23) % 26), 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  ctx.beginPath();
  ctx.moveTo(tip.tipX, tip.tipY);
  ctx.quadraticCurveTo((tip.tipX + bx) / 2, SURFACE_Y - 58, bx, by);
  ctx.stroke();
  ctx.strokeStyle = "rgba(240,248,245,0.55)";
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, hookY); ctx.stroke();
  ctx.fillStyle = "#d84a35";
  ctx.beginPath(); ctx.arc(bx, by, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f4efe2";
  ctx.beginPath(); ctx.arc(bx, by - 3, 7, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e8b13c";
  ctx.beginPath(); ctx.arc(bx, hookY, 4.5, 0, Math.PI * 2); ctx.fill();
  if (state.phase === "bite" && state.fish) {
    const sp = speciesById(state.fish.id);
    drawFish(ctx, bx - 8, hookY + 12, 84 + Math.min(70, state.fish.kg * 15), sp, false, state.t * 13);
    ctx.fillStyle = "#ffd23c";
    ctx.font = "900 54px system-ui, sans-serif";
    ctx.fillText("!", bx - 8, SURFACE_Y - 34);
  } else if (state.phase === "waiting") {
    const sp = speciesById(spotOf(state).pool[1]);
    ctx.globalAlpha = 0.75;
    drawFish(ctx, bx - 92 + Math.sin(state.t * 0.9) * 26, hookY + 16, 66, sp, false, state.t * 7);
    ctx.globalAlpha = 1;
  }
  for (const r of state.ripples) {
    ctx.strokeStyle = "rgba(210,245,240," + Math.max(0, r.a).toFixed(2) + ")";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(bobberX(state), SURFACE_Y + 3, r.r * 1.7, r.r * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export function drawScene(ctx, state) {
  sky(ctx, state);
  water(ctx, state);
  ambientFish(ctx, state);
  const tip = dockAndAngler(ctx, state);
  lineAndFish(ctx, state, tip);
  if (state.lastCatch && state.phase === "landed") {
    const sp = speciesById(state.lastCatch.id);
    drawFish(ctx, 330, SURFACE_Y - 64 + Math.sin(state.t * 5) * 4, 96 + Math.min(80, state.lastCatch.kg * 16), sp, false, state.t * 9);
    ctx.strokeStyle = "rgba(240,248,245,0.9)";
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(tip.tipX, tip.tipY); ctx.lineTo(372, SURFACE_Y - 70); ctx.stroke();
  }
  ctx.fillStyle = "rgba(8,22,24,0.72)";
  ctx.fillRect(14, 14, 356, 58);
  ctx.strokeStyle = "rgba(255,209,102,0.65)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(14, 14, 356, 58);
  ctx.fillStyle = "#ffd166";
  ctx.font = "900 30px Georgia, serif";
  ctx.fillText("TIDELEDGER", 28, 48);
  ctx.fillStyle = "#e8f2ee";
  ctx.font = "600 13px system-ui, sans-serif";
  ctx.fillText("one day on the estuary, weighed at the dock", 28, 66);
}

// Keyboard and mouse: one hold-button drives cast, strike and reel.

import { GEAR } from "./species.js";
import { pressAction, releaseCast, setSpot, adjustDepth, buyGear } from "./state.js";
import { shopRows } from "./ledger.js";

export function attachControls(canvas, state, hooks) {
  const input = { hold: false };

  function press() {
    if (state.paused || state.help) return;
    input.hold = true;
    const result = pressAction(state);
    if (result === "hooked") hooks.sound("hook");
    if (result === "charge") hooks.sound("charge");
  }

  function release() {
    if (!input.hold) return;
    input.hold = false;
    if (state.phase === "charging") {
      releaseCast(state);
      hooks.sound("cast");
    }
  }

  canvas.addEventListener("mousedown", (ev) => {
    const rect = canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) * (1280 / rect.width);
    const y = (ev.clientY - rect.top) * (720 / rect.height);
    if (state.panel === "shop") {
      const row = shopRows.find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
      if (row) { if (buyGear(state, row.id)) hooks.sound("buy"); return; }
    }
    if (x > 880 && y > 292 && y < 322) {
      state.panel = x < 1080 ? "log" : "shop";
      return;
    }
    press();
  });
  window.addEventListener("mouseup", release);
  canvas.addEventListener("touchstart", (ev) => { ev.preventDefault(); press(); }, { passive: false });
  canvas.addEventListener("touchend", (ev) => { ev.preventDefault(); release(); }, { passive: false });

  window.addEventListener("keydown", (ev) => {
    const k = ev.key.toLowerCase();
    if (k === " " || k === "arrowdown") {
      ev.preventDefault();
      if (!ev.repeat) press();
      return;
    }
    if (k === "w" || k === "arrowup") adjustDepth(state, -0.2);
    else if (k === "s") adjustDepth(state, 0.2);
    else if (k === "1" || k === "2" || k === "3") setSpot(state, Number(k) - 1);
    else if (k >= "4" && k <= "7") {
      const item = GEAR[Number(k) - 4];
      if (item && buyGear(state, item.id)) hooks.sound("buy");
    }
    else if (k === "l") state.panel = "log";
    else if (k === "b") state.panel = "shop";
    else if (k === "h") state.help = !state.help;
    else if (k === "p") state.paused = !state.paused;
    else if (k === "m") state.muted = !state.muted;
    else if (k === "r" && state.dayOver) hooks.newDay();
  });
  window.addEventListener("keyup", (ev) => {
    if (ev.key === " " || ev.key === "ArrowDown") release();
  });

  return input;
}

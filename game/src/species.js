// The estuary catalogue: every fish, spot and piece of gear the day can hold.
// Prices are per kilogram at the dock scale; depth is where the fish cruises.

export const SPECIES = [
  { id: "sprat",   name: "Silver Sprat",    minKg: 0.08, maxKg: 0.35, priceKg: 14, depth: [0.4, 1.6], fight: 0.25, body: "#c8d6d2", fin: "#7fa39b", stripe: "#eef4ef", shape: "slim" },
  { id: "perch",   name: "Reed Perch",      minKg: 0.3,  maxKg: 1.4,  priceKg: 22, depth: [0.8, 2.6], fight: 0.45, body: "#8aa653", fin: "#c96f2e", stripe: "#42511f", shape: "deep" },
  { id: "mullet",  name: "Grey Mullet",     minKg: 0.5,  maxKg: 2.2,  priceKg: 18, depth: [0.5, 2.0], fight: 0.55, body: "#9fb3b8", fin: "#5d747c", stripe: "#dfe9ea", shape: "slim" },
  { id: "bream",   name: "Copper Bream",    minKg: 0.6,  maxKg: 2.8,  priceKg: 30, depth: [1.6, 3.8], fight: 0.6,  body: "#b07a3f", fin: "#7a4a1e", stripe: "#e2b06a", shape: "deep" },
  { id: "pike",    name: "Channel Pike",    minKg: 1.2,  maxKg: 5.5,  priceKg: 36, depth: [1.2, 3.4], fight: 0.85, body: "#5c7a4a", fin: "#33491f", stripe: "#cfd9a0", shape: "long" },
  { id: "bass",    name: "Estuary Bass",    minKg: 0.9,  maxKg: 4.6,  priceKg: 52, depth: [1.8, 4.4], fight: 0.95, body: "#7d929e", fin: "#3d545f", stripe: "#e8eef0", shape: "deep" },
  { id: "eel",     name: "Glass Eel",       minKg: 0.4,  maxKg: 1.8,  priceKg: 64, depth: [2.6, 5.2], fight: 0.7,  body: "#4a5d54", fin: "#22302a", stripe: "#9fb8a4", shape: "long" },
  { id: "sturgeon",name: "Lantern Sturgeon",minKg: 3.5,  maxKg: 11.0, priceKg: 88, depth: [3.4, 6.0], fight: 1.35, body: "#6b6257", fin: "#3a332a", stripe: "#d8c9a3", shape: "long" },
];

export const SPOTS = [
  { id: "reeds",   name: "Reed Shallows",  key: "1", maxDepth: 3.0, pool: ["sprat", "perch", "mullet", "bream"],        note: "warm, quick bites, small fish" },
  { id: "channel", name: "Channel Drop",   key: "2", maxDepth: 6.0, pool: ["mullet", "bream", "pike", "bass", "sturgeon"], note: "deep edge, heavy runs" },
  { id: "pier",    name: "Old Pier Posts", key: "3", maxDepth: 4.6, pool: ["perch", "bass", "eel", "pike"],              note: "shade and snags, eels at dusk" },
];

export const GEAR = [
  { id: "bait", name: "Dockworm Bait",  cost: 18, max: 3, note: "+bite rate, rarer fish" },
  { id: "rod",  name: "Cane Rod Mk II", cost: 45, max: 3, note: "+cast distance, softer tension" },
  { id: "line", name: "Braided Line",   cost: 38, max: 3, note: "line breaks far less often" },
  { id: "net",  name: "Landing Net",    cost: 30, max: 1, note: "fish under 0.4 kg never slip off" },
];

export const DAY_START_MIN = 6 * 60;   // 06:00, first light
export const DAY_END_MIN = 18 * 60 + 30;

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

export function priceOf(fish) {
  return Math.round(fish.kg * speciesById(fish.id).priceKg * 10) / 10;
}

export function clockLabel(minutes) {
  const h = Math.floor(minutes / 60);
  const m = Math.floor(minutes % 60);
  return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
}

export function phaseOfDay(minutes) {
  if (minutes < 8 * 60) return "dawn";
  if (minutes < 16 * 60 + 30) return "day";
  return "dusk";
}

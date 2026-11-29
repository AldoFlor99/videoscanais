// lib/motion.js — molas de forma fechada e utilidades. Tudo é função pura do tempo.

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// Mola amortecida 0 → 1. k = rigidez, d = amortecimento.
export function spring(t, k = 170, d = 26) {
  if (t <= 0) return 0;
  const w = Math.sqrt(k), z = d / (2 * w);
  if (z >= 1) return 1 - Math.exp(-w * t) * (1 + w * t); // crítica (sem overshoot)
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t));
}

// Perfis prontos
export const SNAPPY  = [320, 30]; // botões, bordas que lideram
export const DEFAULT = [170, 26]; // cartões, câmera
export const HEAVY   = [90, 20];  // texto grande, logo, 3D
export const PLAYFUL = [220, 12]; // mascotes, stickers (overshoot visível)

// Valor com vários alvos: soma uma mola por mudança, sem reiniciar.
// keys = [[tempo, valor], ...] em ordem de tempo.
export function track(t, keys, k = 170, d = 26) {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) v += (keys[i][1] - keys[i - 1][1]) * spring(t - keys[i][0], k, d);
  return v;
}

// Indicador que estica: borda da frente mais rígida que a de trás.
export function stretch(t, stops, width = 120) {
  const a = track(t, stops, ...SNAPPY), b = track(t, stops, 140, 22);
  return { left: Math.min(a, b), right: Math.max(a, b) + width };
}

// Texto dentro de um elemento que muda: entra depois da mudança, sai antes da próxima.
export const swapAlpha = (t, tIn, tOut) =>
  Math.min(clamp((t - tIn - 0.08) / 0.12), clamp((tOut - 0.1 - t) / 0.1));

// Loop perfeito
export const loopT = (t, dur) => ((t % dur) + dur) % dur;

// Ruído com semente (nunca Math.random)
export function seeded(seed = 1) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

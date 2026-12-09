import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_ANON_KEY.includes("PASTE_");
export const db = configured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const STORAGE_CUSTOM_KEY = "gp_arcade_custom_chars_v3";
const STORAGE_OLD_V1_KEY = "gp_arcade_custom_chars_v1";
const STORAGE_OLD_V2_KEY = "gp_arcade_custom_chars_v2";
const STORAGE_ACTIVE_KEY = "gp_arcade_active_char_v1";
const STORAGE_SFX_KEY = "gp_arcade_sfx_v1";

/* ================= INLINE SVG ICON SYSTEM ================= */
export const ICONS = Object.freeze({
  wallet: `<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>`,
  trophy: `<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>`,
  volumeOn: `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>`,
  volumeOff: `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>`,
  sparkles: `<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>`,
  gamepad: `<line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="4"/>`,
  rocket: `<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>`,
  bolt: `<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>`,
  blocks: `<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>`,
  lock: `<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>`,
  check: `<polyline points="20 6 9 17 4 12"/>`,
  edit: `<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>`,
  trash: `<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>`,
  bomb: `<circle cx="11" cy="13" r="8"/><path d="m19.5 4.5-2.8 2.8"/><path d="M17 2v3"/><path d="M22 7h-3"/>`,
  gift: `<polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>`,
  arrowUp: `<polyline points="18 15 12 9 6 15"/>`,
  arrowDown: `<polyline points="6 9 12 15 18 9"/>`,
  arrowLeft: `<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>`,
  arrowUpRight: `<line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/>`,
  save: `<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>`,
  dice: `<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1" fill="currentColor"/>`,
  user: `<circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/>`,
  run: `<circle cx="15" cy="4" r="2"/><path d="m10 22 3-7 3 3v4"/><path d="m6 13 3-3 4 1 3-3 3 2"/>`,
  wind: `<path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/>`
});

export function svgIcon(name, cls = "arc-ico") {
  const body = ICONS[name] || "";
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

function shadeHexColor(hex, factor = 0.72) {
  const clean = String(hex || "#94a3b8").replace("#", "");
  if (clean.length !== 6) return "#475569";
  const r = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `#${[r, g, b].map(v => v.toString(16).padStart(2, "0")).join("")}`;
}

/* ================= 4 KARAKTER UTAMA (PATEN / TIDAK BISA DIUBAH) ================= */
export const MAIN_CHARACTERS = Object.freeze([
  Object.freeze({
    id: "elaina",
    isMain: true,
    name: "Elaina",
    title: "Ashen Witch",
    skillId: "score_master",
    skillText: "+15% Bonus Skor & Sihir Bintang",
    skinTone: "#ffe8d9",
    hairColor: "#e2e8f0",
    hairShade: "#94a3b8",
    hairStyle: "long",
    bangsStyle: "sharp",
    eyeStyle: "sparkle",
    eyeLeft: "#a855f7",
    eyeRight: "#a855f7",
    outfitStyle: "dress",
    outfitColor: "#4c1d95",
    accentColor: "#c084fc",
    hat: "witch",
    faceAcc: "none",
    photoMode: "none",
    photoDataUrl: null,
    scoreMult: 1.15,
    fireRateMult: 1.0,
    startShield: 20,
    jumpMult: 1.0,
    paddleBonus: 0,
    orbMagnet: 0
  }),
  Object.freeze({
    id: "kurumi",
    isMain: true,
    name: "Kurumi",
    title: "Crimson Spirit",
    skillId: "rapid_fire",
    skillText: "Tembakan Cepat +25% & Lompatan Tinggi",
    skinTone: "#ffe8d9",
    hairColor: "#18181b",
    hairShade: "#09090b",
    hairStyle: "twintail",
    bangsStyle: "side",
    eyeStyle: "cool",
    eyeLeft: "#ef4444",
    eyeRight: "#facc15",
    outfitStyle: "dress",
    outfitColor: "#991b1b",
    accentColor: "#fb7185",
    hat: "ribbon",
    faceAcc: "none",
    photoMode: "none",
    photoDataUrl: null,
    scoreMult: 1.0,
    fireRateMult: 0.78,
    startShield: 0,
    jumpMult: 1.1,
    paddleBonus: 0,
    orbMagnet: 0
  }),
  Object.freeze({
    id: "alya",
    isMain: true,
    name: "Alya",
    title: "Silver Frost",
    skillId: "heavy_shield",
    skillText: "Shield Awal +70 & Energy Paddle Lebar",
    skinTone: "#fff1e6",
    hairColor: "#f8fafc",
    hairShade: "#cbd5e1",
    hairStyle: "long",
    bangsStyle: "sharp",
    eyeStyle: "cool",
    eyeLeft: "#38bdf8",
    eyeRight: "#38bdf8",
    outfitStyle: "uniform",
    outfitColor: "#1e3a8a",
    accentColor: "#38bdf8",
    hat: "ribbon",
    faceAcc: "none",
    photoMode: "none",
    photoDataUrl: null,
    scoreMult: 1.0,
    fireRateMult: 1.0,
    startShield: 70,
    jumpMult: 1.0,
    paddleBonus: 30,
    orbMagnet: 0
  }),
  Object.freeze({
    id: "mahiru",
    isMain: true,
    name: "Mahiru",
    title: "Golden Angel",
    skillId: "magnet_aura",
    skillText: "Magnet Orb Luas & +10% Bonus Skor",
    skinTone: "#ffe8d9",
    hairColor: "#fde047",
    hairShade: "#eab308",
    hairStyle: "long",
    bangsStyle: "blunt",
    eyeStyle: "gentle",
    eyeLeft: "#d97706",
    eyeRight: "#d97706",
    outfitStyle: "dress",
    outfitColor: "#fef3c7",
    accentColor: "#a3e635",
    hat: "halo",
    faceAcc: "none",
    photoMode: "none",
    photoDataUrl: null,
    scoreMult: 1.1,
    fireRateMult: 0.92,
    startShield: 35,
    jumpMult: 1.04,
    paddleBonus: 14,
    orbMagnet: 80
  })
]);

export const SKILL_PRESETS = {
  score_master: {
    label: "Starlight Scholar (+15% Bonus Skor)",
    scoreMult: 1.15,
    fireRateMult: 1.0,
    startShield: 25,
    jumpMult: 1.0,
    paddleBonus: 0,
    orbMagnet: 0
  },
  rapid_fire: {
    label: "Chrono Trigger (Tembakan +25% & Lompatan Tinggi)",
    scoreMult: 1.0,
    fireRateMult: 0.78,
    startShield: 0,
    jumpMult: 1.1,
    paddleBonus: 0,
    orbMagnet: 0
  },
  heavy_shield: {
    label: "Aegis Frost (Shield +70 & Paddle Lebar)",
    scoreMult: 1.0,
    fireRateMult: 1.0,
    startShield: 70,
    jumpMult: 1.0,
    paddleBonus: 30,
    orbMagnet: 0
  },
  magnet_aura: {
    label: "Seraph Magnet (Magnet Orb Luas & +10% Skor)",
    scoreMult: 1.1,
    fireRateMult: 0.92,
    startShield: 35,
    jumpMult: 1.04,
    paddleBonus: 14,
    orbMagnet: 80
  }
};

/* ================= MANAJEMEN KARAKTER CUSTOM ================= */
export function getCustomCharacters() {
  try {
    const raw =
      localStorage.getItem(STORAGE_CUSTOM_KEY) ||
      localStorage.getItem(STORAGE_OLD_V2_KEY) ||
      localStorage.getItem(STORAGE_OLD_V1_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function saveCustomCharacters(list) {
  localStorage.setItem(STORAGE_CUSTOM_KEY, JSON.stringify(list));
}

export function getAllCharacters() {
  return [...MAIN_CHARACTERS, ...getCustomCharacters()];
}

export function getActiveCharacter() {
  const activeId = localStorage.getItem(STORAGE_ACTIVE_KEY) || "elaina";
  const all = getAllCharacters();
  return all.find(c => c.id === activeId) || MAIN_CHARACTERS[0];
}

export function setActiveCharacterId(id) {
  const all = getAllCharacters();
  if (all.some(c => c.id === id)) {
    localStorage.setItem(STORAGE_ACTIVE_KEY, id);
  }
}

export function upsertCustomCharacter(payload) {
  const cleanName = String(payload.name || "").trim().slice(0, 28);
  if (!cleanName) throw new Error("Nama karakter wajib diisi.");

  if (MAIN_CHARACTERS.some(m => m.id === payload.id)) {
    throw new Error("Karakter utama tidak dapat diubah.");
  }

  const preset = SKILL_PRESETS[payload.skillId] || SKILL_PRESETS.score_master;
  const list = getCustomCharacters();
  const charId = payload.id || `custom_${Date.now()}`;
  const existing = list.find(c => c.id === charId);

  const finalHairColor = payload.hairColor || "#38bdf8";
  const finalPhoto = payload.photoDataUrl !== undefined ? payload.photoDataUrl : (existing?.photoDataUrl || null);
  const finalPhotoMode = finalPhoto ? (payload.photoMode || "face") : "none";

  const record = {
    id: charId,
    isMain: false,
    name: cleanName,
    title: String(payload.title || "Custom Hero").trim().slice(0, 32) || "Custom Hero",
    skillId: payload.skillId || "score_master",
    skillText: preset.label,
    skinTone: payload.skinTone || "#ffe8d9",
    hairStyle: payload.hairStyle || "long",
    bangsStyle: payload.bangsStyle || "sharp",
    hairColor: finalHairColor,
    hairShade: shadeHexColor(finalHairColor, 0.72),
    eyeStyle: payload.eyeStyle || "sparkle",
    eyeLeft: payload.eyeLeft || "#38bdf8",
    eyeRight: payload.eyeRight || payload.eyeLeft || "#38bdf8",
    outfitStyle: payload.outfitStyle || "uniform",
    outfitColor: payload.outfitColor || "#1e293b",
    hat: payload.hat || "none",
    faceAcc: payload.faceAcc || "none",
    accentColor: payload.accentColor || "#a3e635",
    photoMode: finalPhotoMode,
    photoDataUrl: finalPhoto,
    ...preset
  };

  const nextList = existing
    ? list.map(c => (c.id === charId ? record : c))
    : [...list, record];

  saveCustomCharacters(nextList);
  setActiveCharacterId(charId);
  return record;
}

export function deleteCustomCharacter(id) {
  if (MAIN_CHARACTERS.some(m => m.id === id)) {
    throw new Error("Karakter utama tidak boleh dihapus.");
  }
  const next = getCustomCharacters().filter(c => c.id !== id);
  saveCustomCharacters(next);
  if (localStorage.getItem(STORAGE_ACTIVE_KEY) === id) {
    setActiveCharacterId("elaina");
  }
}

export function compressCharacterPhoto(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("Pilih file gambar (PNG/JPG/WebP)."));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.onload = ev => {
      const img = new Image();
      img.onerror = () => reject(new Error("Format gambar tidak didukung."));
      img.onload = () => {
        const size = 180;
        const off = document.createElement("canvas");
        off.width = size;
        off.height = size;
        const ctx = off.getContext("2d");

        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        resolve(off.toDataURL("image/png"));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
}

/* ================= RENDERER KARAKTER ANIME CHIBI DI CANVAS ================= */
const imageCache = new Map();

function getCachedImage(dataUrl) {
  if (!dataUrl) return null;
  if (imageCache.has(dataUrl)) return imageCache.get(dataUrl);
  const img = new Image();
  img.src = dataUrl;
  imageCache.set(dataUrl, img);
  return img;
}

export function drawAnimeCharacter(ctx, char, x, y, options = {}) {
  const {
    scale = 1,
    time = 0,
    running = false,
    ducking = false,
    broom = false
  } = options;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, ducking ? scale * 0.65 : scale);

  if (broom) {
    ctx.strokeStyle = char.accentColor || "#c084fc";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-22, 16);
    ctx.lineTo(22, 16);
    ctx.stroke();

    ctx.fillStyle = "#a3e635";
    ctx.beginPath();
    ctx.moveTo(-22, 16);
    ctx.lineTo(-30, 11);
    ctx.lineTo(-28, 21);
    ctx.closePath();
    ctx.fill();
  }

  if (char.photoMode === "sprite" && char.photoDataUrl) {
    const img = getCachedImage(char.photoDataUrl);
    const bob = running ? Math.sin(time * 16) * 2.5 : Math.sin(time * 5) * 1.5;
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -23, -27 + bob, 46, 50);
    }
    ctx.restore();
    return;
  }

  const sway = Math.sin(time * 7) * 3;
  const legSwing = running ? Math.sin(time * 16) * 6 : 0;
  const skin = char.skinTone || "#ffe8d9";
  const hairMain = char.hairColor || "#38bdf8";
  const hairBack = shadeHexColor(hairMain, 0.72);
  const outfit = char.outfitColor || "#1e293b";
  const accent = char.accentColor || "#a3e635";

  /* 1. RAMBUT BELAKANG */
  ctx.fillStyle = hairBack;
  if (char.hairStyle === "twintail") {
    ctx.beginPath();
    ctx.ellipse(-15 + sway * 0.6, 2, 6, 16, 0.25, 0, Math.PI * 2);
    ctx.ellipse(15 + sway * 0.6, 2, 6, 16, -0.25, 0, Math.PI * 2);
    ctx.fill();
  } else if (char.hairStyle === "ponytail") {
    ctx.beginPath();
    ctx.ellipse(14 + sway * 0.7, -4, 6.5, 16, -0.35, 0, Math.PI * 2);
    ctx.fill();
  } else if (char.hairStyle === "bob") {
    ctx.beginPath();
    ctx.roundRect(-15, -13, 30, 18, 9);
    ctx.fill();
  } else if (char.hairStyle === "spiky") {
    ctx.beginPath();
    ctx.moveTo(-15, -10);
    ctx.lineTo(-21, -18);
    ctx.lineTo(-10, -23);
    ctx.lineTo(0, -27);
    ctx.lineTo(10, -23);
    ctx.lineTo(21, -18);
    ctx.lineTo(15, -10);
    ctx.closePath();
    ctx.fill();
  } else if (char.hairStyle === "wolf") {
    ctx.beginPath();
    ctx.roundRect(-16 + sway * 0.3, -12, 32, 23, 8);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-16, 6);
    ctx.lineTo(-20, 14);
    ctx.lineTo(-11, 10);
    ctx.moveTo(16, 6);
    ctx.lineTo(20, 14);
    ctx.lineTo(11, 10);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.roundRect(-16 + sway * 0.4, -12, 32, 30, 10);
    ctx.fill();
  }

  /* 2. KAKI, SEPATU & LENGAN */
  ctx.fillStyle = skin;
  ctx.fillRect(-7 + legSwing * 0.5, 13, 5, 9);
  ctx.fillRect(2 - legSwing * 0.5, 13, 5, 9);

  ctx.beginPath();
  ctx.arc(-11, 8 - legSwing * 0.25, 3.2, 0, Math.PI * 2);
  ctx.arc(11, 8 + legSwing * 0.25, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = accent;
  ctx.fillRect(-8 + legSwing * 0.5, 19, 7, 4);
  ctx.fillRect(2 - legSwing * 0.5, 19, 7, 4);

  /* 3. MODEL BAJU / KOSTUM */
  ctx.fillStyle = outfit;
  if (char.outfitStyle === "hoodie") {
    ctx.beginPath();
    ctx.roundRect(-11, 1, 22, 14, 4);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(0, 14);
    ctx.stroke();
  } else if (char.outfitStyle === "uniform") {
    ctx.beginPath();
    ctx.moveTo(-9, 1);
    ctx.lineTo(9, 1);
    ctx.lineTo(12, 15);
    ctx.lineTo(-12, 15);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.moveTo(-6, 1);
    ctx.lineTo(0, 6);
    ctx.lineTo(6, 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.fillRect(-1.5, 4, 3, 7);
  } else if (char.outfitStyle === "cloak") {
    ctx.beginPath();
    ctx.moveTo(-12, 1);
    ctx.lineTo(12, 1);
    ctx.lineTo(15, 16);
    ctx.lineTo(-15, 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.8;
    ctx.stroke();
  } else if (char.outfitStyle === "kimono") {
    ctx.beginPath();
    ctx.moveTo(-10, 1);
    ctx.lineTo(10, 1);
    ctx.lineTo(13, 16);
    ctx.lineTo(-13, 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.fillRect(-11, 8, 22, 4);
  } else if (char.outfitStyle === "armor") {
    ctx.beginPath();
    ctx.roundRect(-12, 1, 24, 14, 3);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.fillRect(-13, 1, 5, 5);
    ctx.fillRect(8, 1, 5, 5);
    ctx.fillRect(-4, 5, 8, 5);
  } else {
    ctx.beginPath();
    ctx.moveTo(-9, 1);
    ctx.lineTo(9, 1);
    ctx.lineTo(13, 15);
    ctx.lineTo(-13, 15);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(0, 3, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  /* 4. KEPALA & WAJAH ANIME */
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(0, -10, 13, 0, Math.PI * 2);
  ctx.fill();

  if (char.photoMode === "face" && char.photoDataUrl) {
    const img = getCachedImage(char.photoDataUrl);
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, -10, 12.2, 0, Math.PI * 2);
    ctx.clip();
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -12.5, -22.5, 25, 25);
    }
    ctx.restore();
  } else {
    const eStyle = char.eyeStyle || "sparkle";
    const leftCol = char.eyeLeft || "#38bdf8";
    const rightCol = char.eyeRight || leftCol;

    if (eStyle === "happy") {
      ctx.strokeStyle = leftCol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-5, -8, 3, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = rightCol;
      ctx.beginPath();
      ctx.arc(5, -8, 3, Math.PI, 0);
      ctx.stroke();
    } else if (eStyle === "cool") {
      ctx.fillStyle = leftCol;
      ctx.beginPath();
      ctx.ellipse(-5, -9, 3, 2.5, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = rightCol;
      ctx.beginPath();
      ctx.ellipse(5, -9, 3, 2.5, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-6, -10, 1.5, 1.5);
      ctx.fillRect(4, -10, 1.5, 1.5);
    } else if (eStyle === "gentle") {
      ctx.fillStyle = leftCol;
      ctx.beginPath();
      ctx.arc(-5, -9, 3, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = rightCol;
      ctx.beginPath();
      ctx.arc(5, -9, 3, 0, Math.PI);
      ctx.fill();
    } else {
      ctx.fillStyle = leftCol;
      ctx.beginPath();
      ctx.ellipse(-5, -9, 2.8, 3.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = rightCol;
      ctx.beginPath();
      ctx.ellipse(5, -9, 2.8, 3.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-6, -11, 1.8, 1.8);
      ctx.fillRect(4, -11, 1.8, 1.8);
    }

    ctx.fillStyle = "rgba(255, 105, 135, 0.45)";
    ctx.fillRect(-9, -6, 3.5, 1.8);
    ctx.fillRect(5.5, -6, 3.5, 1.8);

    ctx.strokeStyle = "#9f1239";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(0, -5, 2, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  }

  /* 5. AKSESORI WAJAH */
  if (char.faceAcc === "glasses") {
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(-5, -9, 4.2, 0, Math.PI * 2);
    ctx.arc(5, -9, 4.2, 0, Math.PI * 2);
    ctx.moveTo(-1, -9);
    ctx.lineTo(1, -9);
    ctx.stroke();
  } else if (char.faceAcc === "visor") {
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.82;
    ctx.beginPath();
    ctx.roundRect(-10, -12, 20, 6, 3);
    ctx.fill();
    ctx.globalAlpha = 1;
  } else if (char.faceAcc === "bandaid") {
    ctx.fillStyle = "#fcd34d";
    ctx.fillRect(5, -6.5, 5, 2.5);
  } else if (char.faceAcc === "mask") {
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.roundRect(-8, -7, 16, 7, 3);
    ctx.fill();
  }

  /* 6. PONI RAMBUT DEPAN */
  ctx.fillStyle = hairMain;
  const bangs = char.bangsStyle || "sharp";
  if (bangs === "blunt") {
    ctx.beginPath();
    ctx.arc(0, -12, 13.5, Math.PI, 0);
    ctx.lineTo(13, -10);
    ctx.lineTo(-13, -10);
    ctx.closePath();
    ctx.fill();
  } else if (bangs === "curtain") {
    ctx.beginPath();
    ctx.arc(0, -12, 13.5, Math.PI, 0);
    ctx.lineTo(12, -6);
    ctx.lineTo(0, -14);
    ctx.lineTo(-12, -6);
    ctx.closePath();
    ctx.fill();
  } else if (bangs === "side") {
    ctx.beginPath();
    ctx.arc(0, -12, 13.5, Math.PI, 0);
    ctx.lineTo(13, -7);
    ctx.lineTo(-11, -13);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(0, -12, 13.5, Math.PI, 0);
    ctx.lineTo(12, -8);
    ctx.lineTo(6, -13);
    ctx.lineTo(0, -7);
    ctx.lineTo(-6, -13);
    ctx.lineTo(-12, -8);
    ctx.closePath();
    ctx.fill();
  }

  /* 7. AKSESORI KEPALA / TOPI */
  if (char.hat === "witch") {
    ctx.fillStyle = "#3b0764";
    ctx.beginPath();
    ctx.ellipse(0, -21, 18, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-10, -21);
    ctx.lineTo(2, -36);
    ctx.lineTo(10, -21);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else if (char.hat === "ribbon") {
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(-9, -27);
    ctx.lineTo(-7, -19);
    ctx.closePath();
    ctx.moveTo(0, -22);
    ctx.lineTo(9, -27);
    ctx.lineTo(7, -19);
    ctx.closePath();
    ctx.fill();
  } else if (char.hat === "halo") {
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -27, 9, 2.6, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (char.hat === "neko") {
    ctx.fillStyle = hairMain;
    ctx.beginPath();
    ctx.moveTo(-12, -18);
    ctx.lineTo(-9, -30);
    ctx.lineTo(-2, -21);
    ctx.closePath();
    ctx.moveTo(12, -18);
    ctx.lineTo(9, -30);
    ctx.lineTo(2, -21);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fb7185";
    ctx.beginPath();
    ctx.moveTo(-10, -19);
    ctx.lineTo(-8.5, -26.5);
    ctx.lineTo(-4, -21);
    ctx.closePath();
    ctx.moveTo(10, -19);
    ctx.lineTo(8.5, -26.5);
    ctx.lineTo(4, -21);
    ctx.closePath();
    ctx.fill();
  } else if (char.hat === "kitsune") {
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.moveTo(-13, -17);
    ctx.lineTo(-10, -32);
    ctx.lineTo(-2, -21);
    ctx.closePath();
    ctx.moveTo(13, -17);
    ctx.lineTo(10, -32);
    ctx.lineTo(2, -21);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fef3c7";
    ctx.beginPath();
    ctx.moveTo(-11, -18);
    ctx.lineTo(-9.5, -28);
    ctx.lineTo(-4, -21);
    ctx.closePath();
    ctx.moveTo(11, -18);
    ctx.lineTo(9.5, -28);
    ctx.lineTo(4, -21);
    ctx.closePath();
    ctx.fill();
  } else if (char.hat === "horns") {
    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.moveTo(-11, -19);
    ctx.quadraticCurveTo(-15, -28, -8, -31);
    ctx.quadraticCurveTo(-7, -25, -6, -21);
    ctx.closePath();
    ctx.moveTo(11, -19);
    ctx.quadraticCurveTo(15, -28, 8, -31);
    ctx.quadraticCurveTo(7, -25, 6, -21);
    ctx.closePath();
    ctx.fill();
  } else if (char.hat === "crown") {
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.moveTo(-8, -22);
    ctx.lineTo(-9, -30);
    ctx.lineTo(-4, -26);
    ctx.lineTo(0, -32);
    ctx.lineTo(4, -26);
    ctx.lineTo(9, -30);
    ctx.lineTo(8, -22);
    ctx.closePath();
    ctx.fill();
  } else if (char.hat === "headphone") {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -11, 15.5, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(-17, -14, 4, 9);
    ctx.fillRect(13, -14, 4, 9);
  } else if (char.hat === "cap") {
    ctx.fillStyle = outfit;
    ctx.beginPath();
    ctx.arc(0, -17, 13.5, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.fillRect(-2, -19, 17, 3);
  }

  ctx.restore();
}

/* ================= WEB AUDIO SYNTH SFX ================= */
let audioCtx = null;

export function isSfxEnabled() {
  return localStorage.getItem(STORAGE_SFX_KEY) !== "off";
}

export function toggleSfx() {
  const next = !isSfxEnabled();
  localStorage.setItem(STORAGE_SFX_KEY, next ? "on" : "off");
  if (next) SFX.powerup();
  return next;
}

function playTone(freq, type = "square", duration = 0.08, vol = 0.08, slideTo = null) {
  if (!isSfxEnabled()) return;
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (!audioCtx) return;
    if (audioCtx.state === "suspended") audioCtx.resume();

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);

    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration);
  } catch {
    // Abaikan jika browser memblokir autoplay audio
  }
}

export const SFX = {
  laser: () => playTone(880, "sawtooth", 0.07, 0.05, 220),
  hit: () => playTone(210, "square", 0.06, 0.06, 90),
  boom: () => playTone(130, "sawtooth", 0.25, 0.12, 32),
  powerup: () => {
    playTone(520, "triangle", 0.08, 0.08, 780);
    setTimeout(() => playTone(780, "triangle", 0.12, 0.08, 1040), 75);
  },
  jump: () => playTone(280, "square", 0.11, 0.06, 620),
  orb: () => playTone(960, "sine", 0.09, 0.07, 1320),
  bounce: () => playTone(440, "triangle", 0.05, 0.06, 560),
  gameover: () => {
    playTone(300, "sawtooth", 0.18, 0.09, 180);
    setTimeout(() => playTone(180, "sawtooth", 0.28, 0.09, 75), 160);
  }
};

/* ================= SUPABASE AUTH & REWARD HELPER ================= */
export async function getArcadeAccountState() {
  if (!db) return { user: null, displayName: "Tamu", claimsUsed: 0 };
  const { data: { user } } = await db.auth.getUser();
  if (!user) return { user: null, displayName: "Tamu", claimsUsed: 0 };

  const { data: profile } = await db
    .from("staff_profiles")
    .select("display_name")
    .eq("user_id", user.id)
    .maybeSingle();

  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());

  const { count } = await db
    .from("minigame_claims")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("claim_date", today);

  return {
    user,
    displayName: profile?.display_name || "Member",
    claimsUsed: count || 0
  };
}

export async function claimArcadeReward(gameId, score) {
  if (!db) throw new Error("Supabase belum terhubung.");
  const { data, error } = await db.rpc("claim_minigame_reward", {
    p_game: gameId,
    p_score: score
  });
  if (error) throw new Error(error.message);
  SFX.powerup();
  return data;
}

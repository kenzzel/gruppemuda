import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_ANON_KEY.includes("PASTE_");
export const db = configured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const STORAGE_CUSTOM_KEY = "gp_arcade_custom_chars_v2";
const STORAGE_ACTIVE_KEY = "gp_arcade_active_char_v1";
const STORAGE_SFX_KEY = "gp_arcade_sfx_v1";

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
    eyeLeft: "#a855f7",
    eyeRight: "#a855f7",
    outfitStyle: "dress",
    outfitColor: "#4c1d95",
    accentColor: "#c084fc",
    hat: "witch",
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
    eyeLeft: "#ef4444",
    eyeRight: "#facc15",
    outfitStyle: "dress",
    outfitColor: "#991b1b",
    accentColor: "#fb7185",
    hat: "ribbon",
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
    eyeLeft: "#38bdf8",
    eyeRight: "#38bdf8",
    outfitStyle: "uniform",
    outfitColor: "#1e3a8a",
    accentColor: "#38bdf8",
    hat: "ribbon",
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
    eyeLeft: "#d97706",
    eyeRight: "#d97706",
    outfitStyle: "dress",
    outfitColor: "#fef3c7",
    accentColor: "#a3e635",
    hat: "halo",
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
    const raw = localStorage.getItem(STORAGE_CUSTOM_KEY);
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
  const {
    id,
    name,
    title,
    skillId,
    skinTone,
    hairStyle,
    hairColor,
    eyeLeft,
    eyeRight,
    outfitStyle,
    outfitColor,
    hat,
    accentColor,
    photoMode,
    photoDataUrl
  } = payload;

  const cleanName = String(name || "").trim().slice(0, 28);
  if (!cleanName) throw new Error("Nama karakter wajib diisi.");

  if (MAIN_CHARACTERS.some(m => m.id === id)) {
    throw new Error("Karakter utama tidak dapat diubah.");
  }

  const preset = SKILL_PRESETS[skillId] || SKILL_PRESETS.score_master;
  const list = getCustomCharacters();
  const charId = id || `custom_${Date.now()}`;
  const existing = list.find(c => c.id === charId);

  const finalHairColor = hairColor || "#c084fc";
  const finalPhoto = photoDataUrl !== undefined ? photoDataUrl : (existing?.photoDataUrl || null);
  const finalPhotoMode = finalPhoto ? (photoMode || "face") : "none";

  const record = {
    id: charId,
    isMain: false,
    name: cleanName,
    title: String(title || "Custom Hero").trim().slice(0, 32) || "Custom Hero",
    skillId: skillId || "score_master",
    skillText: preset.label,
    skinTone: skinTone || "#ffe8d9",
    hairStyle: hairStyle || "long",
    hairColor: finalHairColor,
    hairShade: shadeHexColor(finalHairColor, 0.72),
    eyeLeft: eyeLeft || "#38bdf8",
    eyeRight: eyeRight || eyeLeft || "#38bdf8",
    outfitStyle: outfitStyle || "uniform",
    outfitColor: outfitColor || "#1e293b",
    hat: hat || "none",
    accentColor: accentColor || "#c084fc",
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

  // Sapu sihir / hoverboard neon saat mode Space Shooter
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

  // Jika memilih mode Full Sprite PNG transparan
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
  const hairMain = char.hairColor || "#e2e8f0";
  const hairBack = char.hairShade || shadeHexColor(hairMain, 0.72);
  const outfit = char.outfitColor || "#312e81";
  const accent = char.accentColor || "#c084fc";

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
    ctx.lineTo(-20, -18);
    ctx.lineTo(-10, -22);
    ctx.lineTo(0, -26);
    ctx.lineTo(10, -22);
    ctx.lineTo(20, -18);
    ctx.lineTo(15, -10);
    ctx.closePath();
    ctx.fill();
  } else {
    // Long hair default
    ctx.beginPath();
    ctx.roundRect(-16 + sway * 0.4, -12, 32, 30, 10);
    ctx.fill();
  }

  /* 2. KAKI, SEPATU & LENGAN */
  ctx.fillStyle = skin;
  ctx.fillRect(-7 + legSwing * 0.5, 13, 5, 9);
  ctx.fillRect(2 - legSwing * 0.5, 13, 5, 9);

  // Tangan chibi di samping badan
  ctx.beginPath();
  ctx.arc(-11, 8 - legSwing * 0.25, 3.2, 0, Math.PI * 2);
  ctx.arc(11, 8 + legSwing * 0.25, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Sepatu
  ctx.fillStyle = outfit;
  ctx.fillRect(-8 + legSwing * 0.5, 19, 7, 4);
  ctx.fillRect(2 - legSwing * 0.5, 19, 7, 4);

  /* 3. KOSTUM / BAJU CHIBI */
  ctx.fillStyle = outfit;
  if (char.outfitStyle === "hoodie") {
    // Jaket / Hoodie Cyber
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
    // Seragam Akademi / Sailor
    ctx.beginPath();
    ctx.moveTo(-9, 1);
    ctx.lineTo(9, 1);
    ctx.lineTo(12, 15);
    ctx.lineTo(-12, 15);
    ctx.closePath();
    ctx.fill();
    // Kerah putih + dasi pita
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
    // Jubah Petualang / RPG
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
  } else {
    // Gaun / Dress Chibi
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
    // Tempel foto wajah ke dalam kepala chibi (tetap memakai rambut & aksesori chibi!)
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
    // Mata Anime Besar
    ctx.fillStyle = char.eyeLeft || "#a855f7";
    ctx.beginPath();
    ctx.ellipse(-5, -9, 2.7, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = char.eyeRight || "#a855f7";
    ctx.beginPath();
    ctx.ellipse(5, -9, 2.7, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Kilau mata anime
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-6, -11, 1.8, 1.8);
    ctx.fillRect(4, -11, 1.8, 1.8);

    // Pipi merona & senyum
    ctx.fillStyle = "rgba(255, 105, 135, 0.45)";
    ctx.fillRect(-9, -6, 3.5, 1.8);
    ctx.fillRect(5.5, -6, 3.5, 1.8);

    ctx.strokeStyle = "#9f1239";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(0, -5, 2, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  }

  /* 5. PONI RAMBUT DEPAN */
  ctx.fillStyle = hairMain;
  ctx.beginPath();
  ctx.arc(0, -12, 13.5, Math.PI, 0);
  ctx.lineTo(12, -8);
  ctx.lineTo(6, -13);
  ctx.lineTo(0, -7);
  ctx.lineTo(-6, -13);
  ctx.lineTo(-12, -8);
  ctx.closePath();
  ctx.fill();

  /* 6. AKSESORI KEPALA */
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
    // Telinga Kucing Anime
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
    // Bagian dalam telinga pink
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

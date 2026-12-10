import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

export const db =
  SUPABASE_URL.startsWith("https://") && !SUPABASE_ANON_KEY.includes("PASTE_")
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

const STORAGE_CUSTOM_CHARS = "gp_arcade_custom_chars_v2";
const STORAGE_ACTIVE_CHAR = "gp_arcade_active_char_v2";
const STORAGE_SFX = "gp_arcade_sfx_v1";

export const SKILL_PRESETS = {
  score_master: {
    label: "Starlight Multiplier (+15% Skor Akhir)",
    scoreMult: 1.15,
    speedMult: 1,
    fireRateMult: 1,
    shieldBonus: 0,
    paddleMult: 1
  },
  swift_wind: {
    label: "Astral Dash (+18% Kecepatan Gerak)",
    scoreMult: 1,
    speedMult: 1.18,
    fireRateMult: 1,
    shieldBonus: 0,
    paddleMult: 1
  },
  rapid_magic: {
    label: "Arcane Barrage (+22% Kecepatan Tembak)",
    scoreMult: 1,
    speedMult: 1,
    fireRateMult: 1.22,
    shieldBonus: 0,
    paddleMult: 1
  },
  aegis_ward: {
    label: "Aegis Barrier (+1 Nyawa / Shield Awal)",
    scoreMult: 1,
    speedMult: 1,
    fireRateMult: 1,
    shieldBonus: 1,
    paddleMult: 1
  },
  wide_prism: {
    label: "Prism Guard (+22% Lebar Paddle & Magnet)",
    scoreMult: 1,
    speedMult: 1,
    fireRateMult: 1,
    shieldBonus: 0,
    paddleMult: 1.22
  }
};

export const MAIN_CHARACTERS = [
  {
    id: "main-elaina",
    isMain: true,
    name: "Elaina",
    title: "Ashen Witch",
    skinTone: "#fff1e6",
    hairStyle: "long",
    bangsStyle: "sharp",
    hairColor: "#e2e8f0",
    eyeStyle: "gentle",
    eyeLeft: "#a855f7",
    eyeRight: "#a855f7",
    outfitStyle: "dress",
    outfitColor: "#1e1b4b",
    hat: "witch",
    faceAcc: "none",
    accentColor: "#c084fc",
    skillId: "score_master",
    skillText: "Ashen Blessing: +15% Skor Akhir di semua game."
  },
  {
    id: "main-kurumi",
    isMain: true,
    name: "Kurumi",
    title: "Nightmare Spirit",
    skinTone: "#ffe8d9",
    hairStyle: "twintail",
    bangsStyle: "side",
    hairColor: "#18181b",
    eyeStyle: "cool",
    eyeLeft: "#ef4444",
    eyeRight: "#facc15",
    outfitStyle: "dress",
    outfitColor: "#7f1d1d",
    hat: "ribbon",
    faceAcc: "none",
    accentColor: "#f43f5e",
    skillId: "rapid_magic",
    skillText: "Zaphkiel Haste: +22% Kecepatan Tembak & Reflex."
  },
  {
    id: "main-alya",
    isMain: true,
    name: "Alya",
    title: "Silver Princess",
    skinTone: "#fff1e6",
    hairStyle: "long",
    bangsStyle: "curtain",
    hairColor: "#f8fafc",
    eyeStyle: "sparkle",
    eyeLeft: "#38bdf8",
    eyeRight: "#38bdf8",
    outfitStyle: "uniform",
    outfitColor: "#1e3a8a",
    hat: "ribbon",
    faceAcc: "none",
    accentColor: "#38bdf8",
    skillId: "aegis_ward",
    skillText: "Frost Crown: +1 Nyawa / Shield ekstra saat mulai."
  },
  {
    id: "main-mahiru",
    isMain: true,
    name: "Mahiru",
    title: "Golden Angel",
    skinTone: "#ffe8d9",
    hairStyle: "long",
    bangsStyle: "blunt",
    hairColor: "#fde047",
    eyeStyle: "happy",
    eyeLeft: "#d97706",
    eyeRight: "#d97706",
    outfitStyle: "uniform",
    outfitColor: "#78350f",
    hat: "halo",
    faceAcc: "none",
    accentColor: "#facc15",
    skillId: "wide_prism",
    skillText: "Angel Aura: +22% Lebar Paddle & Area Tangkap."
  },
  {
    id: "main-mai",
    isMain: true,
    name: "Mai",
    title: "Phantom Senpai",
    skinTone: "#ffe8d9",
    hairStyle: "long",
    bangsStyle: "sharp",
    hairColor: "#1e1b4b",
    eyeStyle: "cool",
    eyeLeft: "#6366f1",
    eyeRight: "#6366f1",
    outfitStyle: "uniform",
    outfitColor: "#0f172a",
    hat: "neko",
    faceAcc: "none",
    accentColor: "#818cf8",
    skillId: "swift_wind",
    skillText: "Phantom Step: +18% Kecepatan Gerak & Lompat."
  }
];

export function svgIcon(name, cls = "arc-ico") {
  const icons = {
    lock: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    sparkles: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>`,
    check: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    edit: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
    trash: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
    save: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>`,
    volumeOn: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
    volumeOff: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`
  };
  return icons[name] || "";
}

// ============================================================================
// KARAKTER CUSTOM & PENYIMPANAN LOKAL
// ============================================================================
export function getCustomCharacters() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_CUSTOM_CHARS) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveCustomCharacters(list) {
  localStorage.setItem(STORAGE_CUSTOM_CHARS, JSON.stringify(list));
}

export function getActiveCharacter() {
  const activeId = localStorage.getItem(STORAGE_ACTIVE_CHAR) || "main-elaina";
  const all = [...MAIN_CHARACTERS, ...getCustomCharacters()];
  const found = all.find(c => c.id === activeId) || MAIN_CHARACTERS[0];
  const preset = SKILL_PRESETS[found.skillId] || SKILL_PRESETS.score_master;
  return {
    ...found,
    skill: preset,
    skillText: found.skillText || preset.label
  };
}

export function setActiveCharacterId(id) {
  localStorage.setItem(STORAGE_ACTIVE_CHAR, String(id));
}

export function upsertCustomCharacter(data) {
  const list = getCustomCharacters();
  const preset = SKILL_PRESETS[data.skillId] || SKILL_PRESETS.score_master;
  const item = {
    ...data,
    id: data.id || `custom-${Date.now()}`,
    isMain: false,
    skillText: preset.label
  };
  const idx = list.findIndex(c => c.id === item.id);
  if (idx >= 0) list[idx] = item;
  else list.unshift(item);

  saveCustomCharacters(list);
  setActiveCharacterId(item.id);
  return item;
}

export function deleteCustomCharacter(id) {
  const next = getCustomCharacters().filter(c => c.id !== id);
  saveCustomCharacters(next);
  if (localStorage.getItem(STORAGE_ACTIVE_CHAR) === id) {
    setActiveCharacterId("main-elaina");
  }
}

export function compressCharacterPhoto(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("File harus berupa gambar."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 180;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        const scale = Math.max(size / img.width, size / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
        resolve(canvas.toDataURL("image/png"));
      };
      img.onerror = () => reject(new Error("Gagal membaca gambar."));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error("Gagal memuat file."));
    reader.readAsDataURL(file);
  });
}

// ============================================================================
// RENDERER KARAKTER ANIME CHIBI (CANVAS)
// ============================================================================
const photoCache = new Map();
function getCachedImage(url) {
  if (!url) return null;
  if (photoCache.has(url)) return photoCache.get(url);
  const img = new Image();
  img.src = url;
  photoCache.set(url, img);
  return img;
}

export function drawAnimeCharacter(ctx, char, x, y, opts = {}) {
  const scale = opts.scale || 1;
  const time = opts.time || 0;
  const running = Boolean(opts.running);
  const broom = Boolean(opts.broom);

  const bob = broom
    ? Math.sin(time * 5) * 4
    : running
      ? Math.abs(Math.sin(time * 12)) * -3
      : Math.sin(time * 3.5) * 2;

  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);

  if (char.photoMode === "sprite" && char.photoDataUrl) {
    const img = getCachedImage(char.photoDataUrl);
    if (img && img.complete && img.naturalWidth) {
      ctx.drawImage(img, -24, -28, 48, 56);
      ctx.restore();
      return;
    }
  }

  const hair = char.hairColor || "#38bdf8";
  const outfit = char.outfitColor || "#1e293b";
  const accent = char.accentColor || "#a3e635";
  const skin = char.skinTone || "#ffe8d9";

  // Sapu Terbang (Pose Broom)
  if (broom) {
    ctx.strokeStyle = "#92400e";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-24, 14);
    ctx.lineTo(22, 10);
    ctx.stroke();

    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.moveTo(-22, 14);
    ctx.lineTo(-32, 8);
    ctx.lineTo(-30, 19);
    ctx.closePath();
    ctx.fill();
  }

  // Rambut Belakang
  ctx.fillStyle = hair;
  if (char.hairStyle === "twintail") {
    ctx.beginPath();
    ctx.ellipse(-14, -4, 5, 16, 0.25, 0, Math.PI * 2);
    ctx.ellipse(14, -4, 5, 16, -0.25, 0, Math.PI * 2);
    ctx.fill();
  } else if (char.hairStyle === "ponytail") {
    ctx.beginPath();
    ctx.ellipse(12, -8, 6, 15, -0.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (char.hairStyle === "long" || char.hairStyle === "wolf") {
    ctx.beginPath();
    ctx.roundRect(-14, -18, 28, 34, 12);
    ctx.fill();
  }

  // Kaki & Sepatu
  const legSwing = running ? Math.sin(time * 12) * 4 : 0;
  ctx.fillStyle = skin;
  ctx.fillRect(-6, 13 + legSwing * 0.4, 4, 8);
  ctx.fillRect(2, 13 - legSwing * 0.4, 4, 8);
  ctx.fillStyle = accent;
  ctx.fillRect(-7, 20 + legSwing * 0.4, 6, 3);
  ctx.fillRect(1, 20 - legSwing * 0.4, 6, 3);

  // Kostum / Badan
  ctx.fillStyle = outfit;
  ctx.beginPath();
  ctx.moveTo(-9, 1);
  ctx.lineTo(9, 1);
  ctx.lineTo(12, 15);
  ctx.lineTo(-12, 15);
  ctx.closePath();
  ctx.fill();

  // Detail Aksen Kostum
  ctx.fillStyle = accent;
  ctx.fillRect(-2, 2, 4, 9);

  // Kepala
  if (char.photoMode === "face" && char.photoDataUrl) {
    const img = getCachedImage(char.photoDataUrl);
    if (img && img.complete && img.naturalWidth) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, -10, 12, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(img, -12, -22, 24, 24);
      ctx.restore();
    }
  } else {
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(0, -10, 11.5, 0, Math.PI * 2);
    ctx.fill();

    // Mata Kiri & Kanan
    ctx.fillStyle = char.eyeLeft || "#38bdf8";
    ctx.beginPath();
    ctx.ellipse(-4.3, -9.5, 2.1, 2.7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = char.eyeRight || "#38bdf8";
    ctx.beginPath();
    ctx.ellipse(4.3, -9.5, 2.1, 2.7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Kilau Mata
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-4.8, -10.5, 0.9, 0, Math.PI * 2);
    ctx.arc(3.8, -10.5, 0.9, 0, Math.PI * 2);
    ctx.fill();

    // Poni Depan
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.arc(0, -13, 12, Math.PI, 0);
    ctx.lineTo(11, -11);
    ctx.lineTo(4, -14);
    ctx.lineTo(0, -10);
    ctx.lineTo(-4, -14);
    ctx.lineTo(-11, -11);
    ctx.closePath();
    ctx.fill();
  }

  // Hiasan Kepala / Topi
  if (char.hat === "neko" || char.hat === "kitsune") {
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.moveTo(-10, -18);
    ctx.lineTo(-6, -27);
    ctx.lineTo(-1, -20);
    ctx.moveTo(10, -18);
    ctx.lineTo(6, -27);
    ctx.lineTo(1, -20);
    ctx.fill();
  } else if (char.hat === "witch") {
    ctx.fillStyle = outfit;
    ctx.beginPath();
    ctx.ellipse(0, -20, 16, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-9, -20);
    ctx.lineTo(0, -34);
    ctx.lineTo(9, -20);
    ctx.closePath();
    ctx.fill();
  } else if (char.hat === "halo") {
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -25, 8, 2.4, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (char.hat === "crown") {
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.moveTo(-7, -20);
    ctx.lineTo(-7, -26);
    ctx.lineTo(-3, -23);
    ctx.lineTo(0, -27);
    ctx.lineTo(3, -23);
    ctx.lineTo(7, -26);
    ctx.lineTo(7, -20);
    ctx.closePath();
    ctx.fill();
  } else if (char.hat === "ribbon") {
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(0, -21);
    ctx.lineTo(-7, -25);
    ctx.lineTo(-5, -18);
    ctx.moveTo(0, -21);
    ctx.lineTo(7, -25);
    ctx.lineTo(5, -18);
    ctx.fill();
  }

  // Aksesori Wajah
  if (char.faceAcc === "visor") {
    ctx.fillStyle = "rgba(56, 189, 248, 0.55)";
    ctx.fillRect(-9, -12, 18, 4.5);
  } else if (char.faceAcc === "glasses") {
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-7.5, -12, 6, 4.5);
    ctx.strokeRect(1.5, -12, 6, 4.5);
  }

  ctx.restore();
}

// ============================================================================
// AKUN & KLAIM REWARD GAME (UNLIMITED / TANPA BATAS HARIAN)
// ============================================================================
export async function getArcadeAccountState() {
  if (!db) {
    return { user: null, displayName: "Tamu", claimsUsed: 0, unlimited: true };
  }
  const { data: { user } } = await db.auth.getUser();
  if (!user) {
    return { user: null, displayName: "Tamu", claimsUsed: 0, unlimited: true };
  }
  const { data: profile } = await db
    .from("staff_profiles")
    .select("display_name")
    .eq("user_id", user.id)
    .maybeSingle();

  return {
    user,
    displayName: profile?.display_name || user.email?.split("@")[0] || "Member",
    claimsUsed: 0,
    unlimited: true
  };
}

/**
 * Klaim reward setiap kali bermain (+20 Poin & +35 Saldo) TANPA LIMIT HARIAN.
 * Otomatis menambah poin level di staff_profiles dan saldo belanja di member_wallets.
 */
export async function claimArcadeReward(gameId = "arcade", score = 0) {
  if (!db) {
    return { ok: false, message: "Database belum terhubung." };
  }
  const { data: { user } } = await db.auth.getUser();
  if (!user) {
    return { ok: false, message: "Login dulu di Dashboard Member untuk menerima reward!" };
  }

  const rewardPoints = 20;
  const rewardSaldo = 35;

  try {
    // 1. Ambil poin & saldo saat ini
    const [{ data: profile }, { data: wallet }] = await Promise.all([
      db.from("staff_profiles").select("points").eq("user_id", user.id).maybeSingle(),
      db.from("member_wallets").select("balance").eq("user_id", user.id).maybeSingle()
    ]);

    const currentPoints = Math.max(0, Number(profile?.points) || 0);
    const currentBalance = Math.max(0, Number(wallet?.balance) || 0);

    const nextPoints = currentPoints + rewardPoints;
    const nextBalance = currentBalance + rewardSaldo;

    // 2. Tambahkan +20 Poin Level
    const { error: ptErr } = await db
      .from("staff_profiles")
      .update({ points: nextPoints })
      .eq("user_id", user.id);

    if (ptErr) throw ptErr;

    // 3. Tambahkan +35 Saldo Toko (upsert jika wallet belum ada)
    const { error: walErr } = await db
      .from("member_wallets")
      .upsert(
        { user_id: user.id, balance: nextBalance },
        { onConflict: "user_id" }
      );

    if (walErr) throw walErr;

    // 4. Catat riwayat transaksi saldo
    await db.from("wallet_transactions").insert({
      user_id: user.id,
      amount: rewardSaldo,
      balance_after: nextBalance,
      note: `Reward Anime Arcade (${gameId} • Skor ${score})`
    });

    SFX.powerup();
    return {
      ok: true,
      pointsAdded: rewardPoints,
      saldoAdded: rewardSaldo,
      totalPoints: nextPoints,
      totalBalance: nextBalance,
      message: `Selamat! +${rewardPoints} Poin & +${rewardSaldo} Saldo berhasil masuk (Unlimited)!`
    };
  } catch (err) {
    return {
      ok: false,
      message: "Gagal memproses reward: " + (err?.message || "Coba lagi.")
    };
  }
}

// ============================================================================
// SOUND EFFECTS (WEB AUDIO API)
// ============================================================================
export function isSfxEnabled() {
  return localStorage.getItem(STORAGE_SFX) !== "off";
}

export function toggleSfx() {
  const next = !isSfxEnabled();
  localStorage.setItem(STORAGE_SFX, next ? "on" : "off");
  return next;
}

let audioCtx = null;
function beep(freq, duration = 0.08, type = "sine", vol = 0.08) {
  if (!isSfxEnabled()) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = vol;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.stop(audioCtx.currentTime + duration);
  } catch {}
}

export const SFX = {
  shoot: () => beep(680, 0.05, "square", 0.04),
  jump: () => beep(420, 0.09, "triangle", 0.07),
  bounce: () => beep(520, 0.06, "sine", 0.06),
  hit: () => beep(190, 0.1, "sawtooth", 0.07),
  powerup: () => {
    beep(523, 0.08, "triangle", 0.08);
    setTimeout(() => beep(659, 0.08, "triangle", 0.08), 70);
    setTimeout(() => beep(784, 0.14, "triangle", 0.09), 140);
  }
};

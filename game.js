import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

const $ = s => document.querySelector(s);
$("#year").textContent = new Date().getFullYear();

const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_ANON_KEY.includes("PASTE_");
const db = configured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

let currentUser = null;
let claimsUsedToday = 0;
let bestSessionScore = 0;
let pendingClaim = null;
let activeTab = "shooter";

/* ================= PROCEDURAL SYNTH AUDIO (WEB AUDIO API) ================= */
let audioCtx = null;
let sfxEnabled = true;

function playTone(freq, type = "square", duration = 0.08, vol = 0.08, slideTo = null) {
  if (!sfxEnabled) return;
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
    // Abaikan jika browser memblokir audio sebelum interaksi
  }
}

const SFX = {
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

$("#sfx-toggle").addEventListener("click", () => {
  sfxEnabled = !sfxEnabled;
  $("#sfx-toggle").textContent = sfxEnabled ? "🔊 SFX: ON" : "🔇 SFX: OFF";
  if (sfxEnabled) SFX.powerup();
});

/* ================= REWARD & SUPABASE INTEGRATION ================= */
function updateClaimUI() {
  const btn = $("#claim-reward-btn");
  const info = $("#claim-eligibility");
  const claimsLeft = Math.max(0, 3 - claimsUsedToday);
  $("#arcade-claims-left").textContent = currentUser ? `${claimsLeft} / 3` : "Login Dulu";

  if (!pendingClaim) {
    btn.disabled = true;
    info.textContent = "Capai target skor di salah satu game untuk membuka klaim reward.";
    return;
  }

  info.textContent = `Target tercapai! (${pendingClaim.label})`;
  btn.disabled = !currentUser || claimsLeft <= 0;
  if (!currentUser) {
    $("#claim-status").textContent = "Login di Dashboard Member untuk menyimpan reward ke akunmu.";
  } else if (claimsLeft <= 0) {
    $("#claim-status").textContent = "Batas klaim harian (3x) sudah habis. Kembali lagi besok!";
  }
}

function registerAchievement(game, score, label) {
  bestSessionScore = Math.max(bestSessionScore, score);
  $("#arcade-best-score").textContent = bestSessionScore.toLocaleString("id-ID");
  if (!pendingClaim || score > pendingClaim.score) {
    pendingClaim = { game, score, label };
  }
  $("#claim-status").textContent = "";
  updateClaimUI();
}

async function initAuth() {
  if (!db) return;
  const { data: { user } } = await db.auth.getUser();
  if (!user) {
    updateClaimUI();
    return;
  }
  currentUser = user;
  const { data: profile } = await db
    .from("staff_profiles")
    .select("display_name")
    .eq("user_id", user.id)
    .maybeSingle();
  $("#arcade-player-status").textContent = profile?.display_name || "Member";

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

  claimsUsedToday = count || 0;
  updateClaimUI();
}

$("#claim-reward-btn").addEventListener("click", async () => {
  if (!db || !currentUser || !pendingClaim) return;
  const btn = $("#claim-reward-btn");
  btn.disabled = true;
  $("#claim-status").textContent = "Memproses reward…";

  const { data, error } = await db.rpc("claim_minigame_reward", {
    p_game: pendingClaim.game,
    p_score: pendingClaim.score
  });

  if (error) {
    $("#claim-status").textContent = "Gagal klaim: " + error.message;
    btn.disabled = false;
    return;
  }

  claimsUsedToday += 1;
  pendingClaim = null;
  SFX.powerup();
  $("#claim-status").textContent = `Berhasil! +${data.points_added} Poin & +${data.saldo_added} Saldo masuk ke akunmu.`;
  updateClaimUI();
});

/* ================= TAB SWITCHER ================= */
document.querySelectorAll(".game-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    activeTab = tab.dataset.game;
    document.querySelectorAll(".game-tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".game-pane").forEach(p => p.classList.add("hidden"));
    tab.classList.add("active");
    $(`#pane-${activeTab}`).classList.remove("hidden");
  });
});

/* ============================================================================
   GAME 1: VOID VANGUARD (SPACE BULLET-HELL / WAVE SHOOTER)
   ============================================================================ */
(() => {
  const canvas = $("#shooter-canvas");
  const ctx = canvas.getContext("2d");
  const hud = $("#shooter-hud");
  const startBtn = $("#shooter-start");
  const bombBtn = $("#shooter-bomb");
  const W = canvas.width;
  const H = canvas.height;

  let running = false;
  let score = 0;
  let wave = 1;
  let combo = 1;
  let comboTimer = 0;
  let shake = 0;
  let fireCooldown = 0;
  let spawnTimer = 0;
  let enemiesSpawnedInWave = 0;
  let enemiesPerWave = 10;

  const stars = Array.from({ length: 70 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    s: 1 + Math.random() * 2,
    v: 35 + Math.random() * 110
  }));

  let player = { x: W / 2, y: H - 70, r: 16, hp: 100, shield: 0, weapon: 1, weaponTimer: 0, bombs: 1, invuln: 0 };
  let bullets = [];
  let enemyBullets = [];
  let enemies = [];
  let particles = [];
  let powerups = [];
  let floaters = [];

  const keys = {};
  let pointerPos = null;

  function addParticles(x, y, color, count = 14, speed = 180) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 30 + Math.random() * speed;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
        color,
        size: 2 + Math.random() * 3
      });
    }
  }

  function addFloater(x, y, text, color = "#c8ff00") {
    floaters.push({ x, y, text, color, life: 0.85 });
  }

  function triggerBomb() {
    if (!running || player.bombs <= 0) return;
    player.bombs -= 1;
    bombBtn.textContent = `💥 EMP Nova (${player.bombs})`;
    shake = 18;
    SFX.boom();
    enemyBullets = [];
    addParticles(player.x, player.y, "#c8ff00", 45, 360);
    addFloater(W / 2, H / 2, "EMP NOVA DETONATED!", "#c8ff00");
    enemies.forEach(e => {
      e.hp -= 120;
      addParticles(e.x, e.y, "#9d4edd", 12, 200);
    });
  }

  bombBtn.addEventListener("click", triggerBomb);

  function spawnEnemy() {
    const isBoss = enemiesSpawnedInWave === enemiesPerWave - 1 && wave % 3 === 0;
    if (isBoss) {
      enemies.push({
        type: "boss",
        x: W / 2,
        y: -50,
        targetY: 110,
        vx: 95,
        r: 42,
        hp: 380 + wave * 90,
        maxHp: 380 + wave * 90,
        shootTimer: 1.1,
        scoreVal: 600
      });
      addFloater(W / 2, 160, "⚠ DREADNOUGHT BOSS!", "#ff3b5c");
      return;
    }

    const roll = Math.random();
    if (roll < 0.25 && wave >= 2) {
      // Armored Cruiser
      enemies.push({
        type: "tank",
        x: 50 + Math.random() * (W - 100),
        y: -30,
        vy: 68 + wave * 4,
        vx: 0,
        r: 22,
        hp: 55 + wave * 12,
        maxHp: 55 + wave * 12,
        shootTimer: 1.4,
        scoreVal: 140
      });
    } else if (roll < 0.6) {
      // Zigzag Interceptor
      enemies.push({
        type: "zigzag",
        x: 40 + Math.random() * (W - 80),
        y: -25,
        vy: 120 + wave * 8,
        vx: (Math.random() < 0.5 ? -1 : 1) * 145,
        r: 15,
        hp: 24 + wave * 4,
        maxHp: 24 + wave * 4,
        shootTimer: 1.9,
        scoreVal: 90
      });
    } else {
      // Scout Drone
      enemies.push({
        type: "scout",
        x: 35 + Math.random() * (W - 70),
        y: -20,
        vy: 155 + wave * 10,
        vx: 0,
        r: 14,
        hp: 16 + wave * 3,
        maxHp: 16 + wave * 3,
        shootTimer: 99,
        scoreVal: 60
      });
    }
  }

  function resetGame() {
    score = 0;
    wave = 1;
    combo = 1;
    comboTimer = 0;
    shake = 0;
    enemiesSpawnedInWave = 0;
    enemiesPerWave = 9;
    player = { x: W / 2, y: H - 75, r: 16, hp: 100, shield: 40, weapon: 1, weaponTimer: 0, bombs: 1, invuln: 1 };
    bullets = [];
    enemyBullets = [];
    enemies = [];
    particles = [];
    powerups = [];
    floaters = [];
    bombBtn.textContent = "💥 EMP Nova (1)";
    running = true;
    startBtn.textContent = "Restart Misi ↻";
    SFX.powerup();
  }

  startBtn.addEventListener("click", resetGame);

  window.addEventListener("keydown", e => {
    keys[e.key.toLowerCase()] = true;
    if (e.key === " " && activeTab === "shooter" && running) {
      e.preventDefault();
      triggerBomb();
    }
  });
  window.addEventListener("keyup", e => {
    keys[e.key.toLowerCase()] = false;
  });

  function updatePointer(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    pointerPos = {
      x: ((clientX - rect.left) / rect.width) * W,
      y: ((clientY - rect.top) / rect.height) * H
    };
  }
  canvas.addEventListener("pointerdown", e => {
    if (!running) resetGame();
    updatePointer(e);
  });
  canvas.addEventListener("pointermove", e => {
    if (e.buttons > 0 || e.pointerType === "touch") updatePointer(e);
  });
  canvas.addEventListener("pointerup", () => { pointerPos = null; });

  function update(dt) {
    // Background stars
    stars.forEach(st => {
      st.y += st.v * dt;
      if (st.y > H) { st.y = 0; st.x = Math.random() * W; }
    });

    if (!running) return;

    if (shake > 0) shake = Math.max(0, shake - 45 * dt);
    if (player.invuln > 0) player.invuln -= dt;
    if (player.weaponTimer > 0) {
      player.weaponTimer -= dt;
      if (player.weaponTimer <= 0) player.weapon = 1;
    }
    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) combo = 1;
    }

    // Player movement
    const spd = 330;
    if (keys["arrowleft"] || keys["a"]) player.x -= spd * dt;
    if (keys["arrowright"] || keys["d"]) player.x += spd * dt;
    if (keys["arrowup"] || keys["w"]) player.y -= spd * dt;
    if (keys["arrowdown"] || keys["s"]) player.y += spd * dt;

    if (pointerPos) {
      player.x += (pointerPos.x - player.x) * Math.min(1, 18 * dt);
      player.y += (pointerPos.y - 34 - player.y) * Math.min(1, 18 * dt);
    }

    player.x = Math.max(22, Math.min(W - 22, player.x));
    player.y = Math.max(60, Math.min(H - 26, player.y));

    // Auto fire
    fireCooldown -= dt;
    if (fireCooldown <= 0) {
      fireCooldown = player.weapon === 3 ? 0.11 : 0.16;
      SFX.laser();
      bullets.push({ x: player.x, y: player.y - 18, vx: 0, vy: -560, dmg: 12 });
      if (player.weapon >= 2) {
        bullets.push({ x: player.x - 12, y: player.y - 10, vx: -75, vy: -540, dmg: 10 });
        bullets.push({ x: player.x + 12, y: player.y - 10, vx: 75, vy: -540, dmg: 10 });
      }
    }

    // Spawn wave enemies
    spawnTimer -= dt;
    if (spawnTimer <= 0 && enemiesSpawnedInWave < enemiesPerWave) {
      spawnEnemy();
      enemiesSpawnedInWave += 1;
      spawnTimer = Math.max(0.42, 1.05 - wave * 0.05);
    } else if (enemiesSpawnedInWave >= enemiesPerWave && enemies.length === 0) {
      wave += 1;
      enemiesSpawnedInWave = 0;
      enemiesPerWave = 9 + wave * 2;
      addFloater(W / 2, H / 2 - 40, `WAVE ${wave}`, "#c8ff00");
      SFX.powerup();
    }

    // Update bullets
    bullets.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; });
    bullets = bullets.filter(b => b.y > -20 && b.x > -20 && b.x < W + 20);

    enemyBullets.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; });
    enemyBullets = enemyBullets.filter(b => b.y < H + 20 && b.x > -20 && b.x < W + 20);

    // Update enemies
    enemies.forEach(e => {
      if (e.type === "boss") {
        if (e.y < e.targetY) e.y += 70 * dt;
        else {
          e.x += e.vx * dt;
          if (e.x < 65 || e.x > W - 65) e.vx *= -1;
        }
        e.shootTimer -= dt;
        if (e.shootTimer <= 0) {
          e.shootTimer = 0.85;
          [-110, -45, 0, 45, 110].forEach(vx => {
            enemyBullets.push({ x: e.x, y: e.y + 30, vx, vy: 240 });
          });
        }
      } else {
        e.y += e.vy * dt;
        e.x += e.vx * dt;
        if (e.x < 24 || e.x > W - 24) e.vx *= -1;
        e.shootTimer -= dt;
        if (e.shootTimer <= 0 && e.y > 40 && e.y < H - 150) {
          e.shootTimer = 2.1;
          const ang = Math.atan2(player.y - e.y, player.x - e.x);
          enemyBullets.push({ x: e.x, y: e.y + 12, vx: Math.cos(ang) * 210, vy: Math.sin(ang) * 210 });
        }
      }
    });

    // Bullet vs Enemy collisions
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      for (let j = enemies.length - 1; j >= 0; j--) {
        const e = enemies[j];
        if (Math.hypot(b.x - e.x, b.y - e.y) < e.r + 5) {
          e.hp -= b.dmg;
          bullets.splice(i, 1);
          addParticles(b.x, b.y, "#f4f4f6", 4, 90);
          SFX.hit();

          if (e.hp <= 0) {
            const gained = e.scoreVal * combo;
            score += gained;
            combo = Math.min(8, combo + 1);
            comboTimer = 3.2;
            shake = e.type === "boss" ? 20 : 7;
            SFX.boom();
            addParticles(e.x, e.y, e.type === "boss" ? "#c8ff00" : "#9d4edd", e.type === "boss" ? 42 : 18, 240);
            addFloater(e.x, e.y, `+${gained}${combo > 1 ? ` (${combo}x)` : ""}`);

            if (Math.random() < 0.22 || e.type === "boss") {
              const types = ["weapon", "shield", "bomb"];
              powerups.push({
                x: e.x,
                y: e.y,
                vy: 115,
                kind: types[Math.floor(Math.random() * types.length)]
              });
            }
            enemies.splice(j, 1);
          }
          break;
        }
      }
    }

    // Powerups
    powerups.forEach(p => { p.y += p.vy * dt; });
    for (let i = powerups.length - 1; i >= 0; i--) {
      const p = powerups[i];
      if (Math.hypot(p.x - player.x, p.y - player.y) < player.r + 16) {
        SFX.powerup();
        if (p.kind === "weapon") {
          player.weapon = Math.min(3, player.weapon + 1);
          player.weaponTimer = 11;
          addFloater(player.x, player.y - 20, "WEAPON UPGRADE!", "#c8ff00");
        } else if (p.kind === "shield") {
          player.shield = Math.min(100, player.shield + 45);
          player.hp = Math.min(100, player.hp + 20);
          addFloater(player.x, player.y - 20, "SHIELD +45", "#38bdf8");
        } else {
          player.bombs += 1;
          bombBtn.textContent = `💥 EMP Nova (${player.bombs})`;
          addFloater(player.x, player.y - 20, "+1 EMP NOVA", "#ff3b5c");
        }
        powerups.splice(i, 1);
      }
    }
    powerups = powerups.filter(p => p.y < H + 30);

    // Player damage check
    function damagePlayer(amount) {
      if (player.invuln > 0) return;
      player.invuln = 0.65;
      shake = 12;
      SFX.boom();
      if (player.shield > 0) {
        const absorbed = Math.min(player.shield, amount);
        player.shield -= absorbed;
        amount -= absorbed;
      }
      player.hp -= amount;
      addParticles(player.x, player.y, "#ff3b5c", 16, 200);
      if (player.hp <= 0) {
        player.hp = 0;
        running = false;
        SFX.gameover();
        if (score >= 1200) {
          registerAchievement("shooter", score, `Void Vanguard ${score.toLocaleString("id-ID")} pts`);
        }
      }
    }

    enemies.forEach(e => {
      if (Math.hypot(e.x - player.x, e.y - player.y) < e.r + player.r - 4) {
        damagePlayer(35);
      }
    });
    enemies = enemies.filter(e => e.y < H + 60);

    for (let i = enemyBullets.length - 1; i >= 0; i--) {
      const eb = enemyBullets[i];
      if (Math.hypot(eb.x - player.x, eb.y - player.y) < player.r) {
        enemyBullets.splice(i, 1);
        damagePlayer(22);
      }
    }

    // Particles & Floaters
    particles.forEach(pt => { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt; });
    particles = particles.filter(pt => pt.life > 0);
    floaters.forEach(fl => { fl.y -= 36 * dt; fl.life -= dt; });
    floaters = floaters.filter(fl => fl.life > 0);

    hud.textContent = `SKOR: ${score.toLocaleString("id-ID")} · WAVE: ${wave} · HP: ${player.hp}%`;
  }

  function draw() {
    ctx.save();
    if (shake > 0) {
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    }

    ctx.fillStyle = "#060608";
    ctx.fillRect(0, 0, W, H);

    // Stars
    stars.forEach(st => {
      ctx.fillStyle = st.s > 2 ? "#c8ff00" : "rgba(244,244,246,0.45)";
      ctx.fillRect(st.x, st.y, st.s, st.s);
    });

    // Powerups
    powerups.forEach(p => {
      ctx.fillStyle = p.kind === "weapon" ? "#c8ff00" : p.kind === "shield" ? "#38bdf8" : "#ff3b5c";
      ctx.fillRect(p.x - 11, p.y - 11, 22, 22);
      ctx.strokeStyle = "#f4f4f6";
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x - 11, p.y - 11, 22, 22);
      ctx.fillStyle = "#060608";
      ctx.font = "bold 12px monospace";
      ctx.textAlign = "center";
      ctx.fillText(p.kind[0].toUpperCase(), p.x, p.y + 4);
    });

    // Bullets
    ctx.fillStyle = "#c8ff00";
    bullets.forEach(b => ctx.fillRect(b.x - 2, b.y - 8, 4, 14));

    ctx.fillStyle = "#ff3b5c";
    enemyBullets.forEach(b => {
      ctx.beginPath();
      ctx.arc(b.x, b.y, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Enemies
    enemies.forEach(e => {
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.fillStyle = e.type === "boss" ? "#ff3b5c" : e.type === "tank" ? "#9d4edd" : "#f4f4f6";
      ctx.strokeStyle = "#c8ff00";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, e.r);
      ctx.lineTo(-e.r, -e.r * 0.7);
      ctx.lineTo(0, -e.r * 0.35);
      ctx.lineTo(e.r, -e.r * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (e.maxHp > 25) {
        const bw = e.r * 1.8;
        ctx.fillStyle = "#18181f";
        ctx.fillRect(-bw / 2, -e.r - 12, bw, 5);
        ctx.fillStyle = "#c8ff00";
        ctx.fillRect(-bw / 2, -e.r - 12, bw * Math.max(0, e.hp / e.maxHp), 5);
      }
      ctx.restore();
    });

    // Player Ship
    if (player.hp > 0 && (player.invuln <= 0 || Math.floor(player.invuln * 20) % 2 === 0)) {
      ctx.save();
      ctx.translate(player.x, player.y);
      // Thruster flame
      ctx.fillStyle = "#c8ff00";
      ctx.beginPath();
      ctx.moveTo(-6, 14);
      ctx.lineTo(0, 24 + Math.random() * 10);
      ctx.lineTo(6, 14);
      ctx.fill();

      // Hull
      ctx.fillStyle = "#f4f4f6";
      ctx.strokeStyle = "#9d4edd";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.lineTo(18, 15);
      ctx.lineTo(0, 9);
      ctx.lineTo(-18, 15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (player.shield > 0) {
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 25, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Particles & Floaters
    particles.forEach(pt => {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
    });
    ctx.globalAlpha = 1;

    floaters.forEach(fl => {
      ctx.fillStyle = fl.color;
      ctx.font = "bold 13px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(fl.text, fl.x, fl.y);
    });

    // Overlay Start / Game Over
    if (!running) {
      ctx.fillStyle = "rgba(6, 6, 8, 0.78)";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#c8ff00";
      ctx.font = "800 28px 'Space Grotesk', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(player.hp <= 0 ? "MISSION FAILED" : "VOID VANGUARD", W / 2, H / 2 - 24);
      ctx.fillStyle = "#f4f4f6";
      ctx.font = "700 14px 'JetBrains Mono', monospace";
      ctx.fillText(
        player.hp <= 0 ? `SKOR AKHIR: ${score.toLocaleString("id-ID")} (TARGET: 1.200)` : "TAP LAYAR ATAU KLIK MULAI MISI",
        W / 2,
        H / 2 + 12
      );
    }
    ctx.restore();
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (activeTab === "shooter") {
      update(dt);
      draw();
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();

/* ============================================================================
   GAME 2: NEON RUNNER 2099 (ENDLESS CYBER PLATFORMER)
   ============================================================================ */
(() => {
  const canvas = $("#runner-canvas");
  const ctx = canvas.getContext("2d");
  const hud = $("#runner-hud");
  const startBtn = $("#runner-start");
  const W = canvas.width;
  const H = canvas.height;
  const GROUND_Y = H - 54;

  let running = false;
  let distance = 0;
  let orbsCollected = 0;
  let speed = 340;
  let spawnTimer = 0;
  let shake = 0;

  let runner = { x: 96, y: GROUND_Y - 42, w: 32, h: 42, vy: 0, jumps: 0, ducking: false };
  let obstacles = [];
  let orbs = [];
  let particles = [];
  const buildings = Array.from({ length: 14 }, (_, i) => ({
    x: i * 65,
    w: 44 + (i % 3) * 14,
    h: 70 + ((i * 37) % 120)
  }));

  function doJump() {
    if (!running) {
      startRunner();
      return;
    }
    if (runner.jumps < 2) {
      runner.vy = runner.jumps === 0 ? -560 : -490;
      runner.jumps += 1;
      runner.ducking = false;
      SFX.jump();
      for (let i = 0; i < 10; i++) {
        particles.push({
          x: runner.x + 16,
          y: runner.y + runner.h,
          vx: -80 - Math.random() * 120,
          vy: (Math.random() - 0.5) * 120,
          life: 0.35,
          color: runner.jumps === 2 ? "#c8ff00" : "#9d4edd"
        });
      }
    }
  }

  function doDuck(active) {
    if (!running) return;
    runner.ducking = active;
    if (active && runner.y + runner.h < GROUND_Y) {
      runner.vy = 680; // Fast slam
    }
  }

  function startRunner() {
    distance = 0;
    orbsCollected = 0;
    speed = 350;
    spawnTimer = 0.8;
    shake = 0;
    runner = { x: 96, y: GROUND_Y - 42, w: 32, h: 42, vy: 0, jumps: 0, ducking: false };
    obstacles = [];
    orbs = [];
    particles = [];
    running = true;
    startBtn.textContent = "Ulangi Lari ↻";
    SFX.powerup();
  }

  startBtn.addEventListener("click", startRunner);
  $("#runner-jump").addEventListener("click", doJump);
  $("#runner-duck").addEventListener("pointerdown", () => doDuck(true));
  $("#runner-duck").addEventListener("pointerup", () => doDuck(false));
  canvas.addEventListener("pointerdown", doJump);

  window.addEventListener("keydown", e => {
    if (activeTab !== "runner") return;
    if (e.key === " " || e.key === "ArrowUp" || e.key.toLowerCase() === "w") {
      e.preventDefault();
      doJump();
    }
    if (e.key === "ArrowDown" || e.key.toLowerCase() === "s") {
      e.preventDefault();
      doDuck(true);
    }
  });
  window.addEventListener("keyup", e => {
    if (e.key === "ArrowDown" || e.key.toLowerCase() === "s") doDuck(false);
  });

  function update(dt) {
    if (!running) return;
    if (shake > 0) shake = Math.max(0, shake - 40 * dt);

    speed = Math.min(760, speed + 11 * dt);
    distance += (speed * dt) / 14;

    buildings.forEach(b => {
      b.x -= speed * 0.25 * dt;
      if (b.x + b.w < 0) b.x = W + 20;
    });

    // Runner physics
    const targetH = runner.ducking && runner.y + runner.h >= GROUND_Y - 2 ? 22 : 42;
    if (runner.h !== targetH) {
      runner.y += runner.h - targetH;
      runner.h = targetH;
    }

    runner.vy += 1580 * dt;
    runner.y += runner.vy * dt;
    if (runner.y + runner.h >= GROUND_Y) {
      runner.y = GROUND_Y - runner.h;
      runner.vy = 0;
      runner.jumps = 0;
    }

    // Spawn obstacles & energy orbs
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      const r = Math.random();
      if (r < 0.35) {
        // High Laser Drone (must duck or double-jump)
        obstacles.push({ x: W + 30, y: GROUND_Y - 66, w: 38, h: 24, type: "drone" });
      } else if (r < 0.7) {
        // Ground Spike Block
        obstacles.push({ x: W + 30, y: GROUND_Y - 36, w: 28, h: 36, type: "spike" });
      } else {
        // Tall Barrier
        obstacles.push({ x: W + 30, y: GROUND_Y - 58, w: 26, h: 58, type: "wall" });
      }

      // Line of orbs
      for (let i = 0; i < 3; i++) {
        orbs.push({ x: W + 45 + i * 34, y: GROUND_Y - 95 - (i % 2) * 24, r: 8 });
      }
      spawnTimer = Math.max(0.68, 1.45 - speed / 750);
    }

    obstacles.forEach(o => { o.x -= speed * dt; });
    obstacles = obstacles.filter(o => o.x + o.w > -30);

    orbs.forEach(o => { o.x -= speed * dt; });
    for (let i = orbs.length - 1; i >= 0; i--) {
      const o = orbs[i];
      if (
        o.x + o.r > runner.x &&
        o.x - o.r < runner.x + runner.w &&
        o.y + o.r > runner.y &&
        o.y - o.r < runner.y + runner.h
      ) {
        orbsCollected += 1;
        distance += 12;
        SFX.orb();
        orbs.splice(i, 1);
      }
    }
    orbs = orbs.filter(o => o.x > -20);

    // Obstacle collision
    const pad = 5;
    for (const o of obstacles) {
      if (
        runner.x + runner.w - pad > o.x + pad &&
        runner.x + pad < o.x + o.w - pad &&
        runner.y + runner.h - pad > o.y + pad &&
        runner.y + pad < o.y + o.h - pad
      ) {
        running = false;
        shake = 16;
        SFX.gameover();
        const finalScore = Math.floor(distance);
        if (finalScore >= 600) {
          registerAchievement("runner", finalScore, `Neon Runner ${finalScore}m`);
        }
        break;
      }
    }

    particles.forEach(pt => { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt; });
    particles = particles.filter(pt => pt.life > 0);

    hud.textContent = `JARAK: ${Math.floor(distance)}m · ORB: ${orbsCollected} · SPEED: ${(speed / 350).toFixed(1)}x`;
  }

  function draw() {
    ctx.save();
    if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);

    ctx.fillStyle = "#060608";
    ctx.fillRect(0, 0, W, H);

    // Parallax Cyber Skyline
    buildings.forEach(b => {
      ctx.fillStyle = "#101018";
      ctx.fillRect(b.x, GROUND_Y - b.h, b.w, b.h);
      ctx.strokeStyle = "rgba(157, 78, 221, 0.35)";
      ctx.strokeRect(b.x, GROUND_Y - b.h, b.w, b.h);
    });

    // Ground
    ctx.fillStyle = "#16161d";
    ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
    ctx.fillStyle = "#c8ff00";
    ctx.fillRect(0, GROUND_Y, W, 3);

    // Orbs
    orbs.forEach(o => {
      ctx.fillStyle = "#c8ff00";
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Obstacles
    obstacles.forEach(o => {
      ctx.fillStyle = o.type === "drone" ? "#9d4edd" : "#ff3b5c";
      ctx.fillRect(o.x, o.y, o.w, o.h);
      ctx.strokeStyle = "#f4f4f6";
      ctx.lineWidth = 2;
      ctx.strokeRect(o.x, o.y, o.w, o.h);
    });

    // Runner
    ctx.fillStyle = "#f4f4f6";
    ctx.fillRect(runner.x, runner.y, runner.w, runner.h);
    ctx.strokeStyle = "#c8ff00";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(runner.x, runner.y, runner.w, runner.h);
    // Visor
    ctx.fillStyle = "#c8ff00";
    ctx.fillRect(runner.x + 18, runner.y + 7, 12, 6);

    particles.forEach(pt => {
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x, pt.y, 4, 4);
    });

    if (!running) {
      ctx.fillStyle = "rgba(6, 6, 8, 0.78)";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#c8ff00";
      ctx.font = "800 26px 'Space Grotesk', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(distance > 0 ? `TERTABRAK DI ${Math.floor(distance)}M` : "NEON RUNNER 2099", W / 2, H / 2 - 16);
      ctx.fillStyle = "#f4f4f6";
      ctx.font = "700 13px 'JetBrains Mono', monospace";
      ctx.fillText("TAP LAYAR ATAU TEKAN SPASI UNTUK LOMPAT (TARGET: 600M)", W / 2, H / 2 + 16);
    }
    ctx.restore();
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (activeTab === "runner") {
      update(dt);
      draw();
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();

/* ============================================================================
   GAME 3: CYBER BREAKER DX (BRICK BREAKER + POWER-UPS + MULTI-BALL)
   ============================================================================ */
(() => {
  const canvas = $("#breaker-canvas");
  const ctx = canvas.getContext("2d");
  const hud = $("#breaker-hud");
  const startBtn = $("#breaker-start");
  const W = canvas.width;
  const H = canvas.height;

  let running = false;
  let score = 0;
  let stage = 1;
  let lives = 3;
  let shake = 0;

  let paddle = { x: W / 2 - 48, y: H - 36, w: 96, h: 14, wideTimer: 0 };
  let balls = [];
  let bricks = [];
  let capsules = [];
  let particles = [];

  function buildStage(num) {
    bricks = [];
    const rows = Math.min(7, 4 + num);
    const cols = 7;
    const gap = 6;
    const bw = (W - 36 - gap * (cols - 1)) / cols;
    const bh = 22;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const isTNT = (r + c + num) % 9 === 0;
        const hp = isTNT ? 1 : r < 2 && num >= 2 ? 2 : 1;
        bricks.push({
          x: 18 + c * (bw + gap),
          y: 54 + r * (bh + gap),
          w: bw,
          h: bh,
          hp,
          tnt: isTNT,
          color: isTNT ? "#ff3b5c" : hp === 2 ? "#9d4edd" : r % 2 === 0 ? "#c8ff00" : "#f4f4f6"
        });
      }
    }
  }

  function resetBall() {
    balls = [{
      x: paddle.x + paddle.w / 2,
      y: paddle.y - 12,
      vx: (Math.random() < 0.5 ? -1 : 1) * 210,
      vy: -340,
      r: 7
    }];
  }

  function startBreaker() {
    score = 0;
    stage = 1;
    lives = 3;
    paddle = { x: W / 2 - 48, y: H - 36, w: 96, h: 14, wideTimer: 0 };
    capsules = [];
    particles = [];
    buildStage(stage);
    resetBall();
    running = true;
    startBtn.textContent = "Restart Stage ↻";
    SFX.powerup();
  }

  startBtn.addEventListener("click", startBreaker);

  function movePaddleTo(clientX) {
    const rect = canvas.getBoundingClientRect();
    const relX = ((clientX - rect.left) / rect.width) * W;
    paddle.x = Math.max(8, Math.min(W - paddle.w - 8, relX - paddle.w / 2));
  }

  canvas.addEventListener("pointerdown", e => {
    if (!running) startBreaker();
    movePaddleTo(e.clientX);
  });
  canvas.addEventListener("pointermove", e => {
    if (running) movePaddleTo(e.clientX);
  });

  const keys = {};
  window.addEventListener("keydown", e => { keys[e.key.toLowerCase()] = true; });
  window.addEventListener("keyup", e => { keys[e.key.toLowerCase()] = false; });

  function burst(x, y, color) {
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 40 + Math.random() * 170;
      particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.4, color });
    }
  }

  function destroyBrick(idx) {
    const br = bricks[idx];
    if (!br) return;
    score += br.tnt ? 90 : 45;
    burst(br.x + br.w / 2, br.y + br.h / 2, br.color);
    const wasTnt = br.tnt;
    const cx = br.x + br.w / 2;
    const cy = br.y + br.h / 2;
    bricks.splice(idx, 1);

    if (Math.random() < 0.18) {
      capsules.push({ x: cx, y: cy, vy: 155, kind: Math.random() < 0.5 ? "multi" : "wide" });
    }

    if (wasTnt) {
      shake = 14;
      SFX.boom();
      for (let j = bricks.length - 1; j >= 0; j--) {
        const other = bricks[j];
        if (Math.hypot(other.x + other.w / 2 - cx, other.y + other.h / 2 - cy) < 88) {
          destroyBrick(j);
        }
      }
    } else {
      SFX.hit();
    }
  }

  function update(dt) {
    if (!running) return;
    if (shake > 0) shake = Math.max(0, shake - 40 * dt);

    if (keys["arrowleft"] || keys["a"]) paddle.x -= 440 * dt;
    if (keys["arrowright"] || keys["d"]) paddle.x += 440 * dt;
    paddle.x = Math.max(8, Math.min(W - paddle.w - 8, paddle.x));

    if (paddle.wideTimer > 0) {
      paddle.wideTimer -= dt;
      paddle.w = paddle.wideTimer > 0 ? 148 : 96;
    }

    // Capsules
    capsules.forEach(c => { c.y += c.vy * dt; });
    for (let i = capsules.length - 1; i >= 0; i--) {
      const c = capsules[i];
      if (c.x > paddle.x && c.x < paddle.x + paddle.w && c.y + 10 > paddle.y && c.y - 10 < paddle.y + paddle.h) {
        SFX.powerup();
        if (c.kind === "wide") {
          paddle.wideTimer = 12;
          paddle.w = 148;
        } else if (balls.length > 0) {
          const base = balls[0];
          balls.push({ x: base.x, y: base.y, vx: -base.vx, vy: base.vy, r: 7 });
          balls.push({ x: base.x, y: base.y, vx: base.vx * 0.6, vy: -Math.abs(base.vy), r: 7 });
        }
        capsules.splice(i, 1);
      }
    }
    capsules = capsules.filter(c => c.y < H + 20);

    // Balls
    for (let i = balls.length - 1; i >= 0; i--) {
      const b = balls[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      if (b.x - b.r < 6) { b.x = 6 + b.r; b.vx *= -1; SFX.bounce(); }
      if (b.x + b.r > W - 6) { b.x = W - 6 - b.r; b.vx *= -1; SFX.bounce(); }
      if (b.y - b.r < 6) { b.y = 6 + b.r; b.vy *= -1; SFX.bounce(); }

      // Paddle bounce
      if (
        b.vy > 0 &&
        b.y + b.r >= paddle.y &&
        b.y - b.r <= paddle.y + paddle.h &&
        b.x >= paddle.x - 4 &&
        b.x <= paddle.x + paddle.w + 4
      ) {
        const hitNorm = (b.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2);
        const speed = Math.min(540, Math.hypot(b.vx, b.vy) * 1.02);
        const angle = hitNorm * (Math.PI / 3);
        b.vx = Math.sin(angle) * speed;
        b.vy = -Math.cos(angle) * speed;
        b.y = paddle.y - b.r - 1;
        SFX.bounce();
      }

      // Brick bounce
      for (let j = bricks.length - 1; j >= 0; j--) {
        const br = bricks[j];
        if (b.x + b.r > br.x && b.x - b.r < br.x + br.w && b.y + b.r > br.y && b.y - b.r < br.y + br.h) {
          b.vy *= -1;
          br.hp -= 1;
          if (br.hp <= 0) {
            destroyBrick(j);
          } else {
            br.color = "#c8ff00";
            SFX.bounce();
          }
          break;
        }
      }

      if (b.y - b.r > H) {
        balls.splice(i, 1);
      }
    }

    if (balls.length === 0) {
      lives -= 1;
      shake = 12;
      if (lives <= 0) {
        running = false;
        SFX.gameover();
        if (score >= 1000) {
          registerAchievement("breaker", score, `Cyber Breaker ${score.toLocaleString("id-ID")} pts`);
        }
      } else {
        SFX.boom();
        resetBall();
      }
    }

    if (bricks.length === 0) {
      stage += 1;
      score += 250;
      SFX.powerup();
      buildStage(stage);
      resetBall();
    }

    particles.forEach(pt => { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt; });
    particles = particles.filter(pt => pt.life > 0);

    hud.textContent = `SKOR: ${score.toLocaleString("id-ID")} · STAGE: ${stage} · NYAWA: ${lives}`;
  }

  function draw() {
    ctx.save();
    if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);

    ctx.fillStyle = "#060608";
    ctx.fillRect(0, 0, W, H);

    // Bricks
    bricks.forEach(br => {
      ctx.fillStyle = br.color;
      ctx.fillRect(br.x, br.y, br.w, br.h);
      ctx.strokeStyle = "#060608";
      ctx.lineWidth = 2;
      ctx.strokeRect(br.x, br.y, br.w, br.h);
      if (br.tnt) {
        ctx.fillStyle = "#f4f4f6";
        ctx.font = "bold 10px monospace";
        ctx.textAlign = "center";
        ctx.fillText("TNT", br.x + br.w / 2, br.y + 15);
      }
    });

    // Capsules
    capsules.forEach(c => {
      ctx.fillStyle = c.kind === "multi" ? "#c8ff00" : "#9d4edd";
      ctx.fillRect(c.x - 14, c.y - 8, 28, 16);
      ctx.fillStyle = "#060608";
      ctx.font = "bold 10px monospace";
      ctx.textAlign = "center";
      ctx.fillText(c.kind === "multi" ? "3X" : "WIDE", c.x, c.y + 4);
    });

    // Paddle
    ctx.fillStyle = "#f4f4f6";
    ctx.fillRect(paddle.x, paddle.y, paddle.w, paddle.h);
    ctx.fillStyle = "#c8ff00";
    ctx.fillRect(paddle.x, paddle.y, paddle.w, 4);

    // Balls
    balls.forEach(b => {
      ctx.fillStyle = "#c8ff00";
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    });

    particles.forEach(pt => {
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x, pt.y, 4, 4);
    });

    if (!running) {
      ctx.fillStyle = "rgba(6, 6, 8, 0.78)";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#c8ff00";
      ctx.font = "800 28px 'Space Grotesk', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(lives <= 0 ? "GAME OVER" : "CYBER BREAKER DX", W / 2, H / 2 - 20);
      ctx.fillStyle = "#f4f4f6";
      ctx.font = "700 13px 'JetBrains Mono', monospace";
      ctx.fillText(
        lives <= 0 ? `SKOR AKHIR: ${score.toLocaleString("id-ID")} (TARGET: 1.000)` : "TAP LAYAR ATAU KLIK MULAI STAGE",
        W / 2,
        H / 2 + 14
      );
    }
    ctx.restore();
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (activeTab === "breaker") {
      update(dt);
      draw();
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();

initAuth();

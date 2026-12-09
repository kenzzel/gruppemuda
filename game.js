import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

const $ = s => document.querySelector(s);
$("#year").textContent = new Date().getFullYear();

const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_ANON_KEY.includes("PASTE_");
const db = configured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

let currentUser = null;
let claimsUsedToday = 0;
let bestSessionScore = 0;
let pendingClaim = null; // { game, score, label }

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
  $("#arcade-best-score").textContent = bestSessionScore;
  pendingClaim = { game, score, label };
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
  const { data: profile } = await db.from("staff_profiles").select("display_name").eq("user_id", user.id).maybeSingle();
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
  $("#claim-status").textContent = `Berhasil! +${data.points_added} Poin & +${data.saldo_added} Saldo masuk ke akunmu.`;
  updateClaimUI();
});

/* ---------------- TAB SWITCHER ---------------- */
document.querySelectorAll(".game-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".game-tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".game-pane").forEach(p => p.classList.add("hidden"));
    tab.classList.add("active");
    $(`#pane-${tab.dataset.game}`).classList.remove("hidden");
  });
});

/* ---------------- GAME 1: REFLEX TAP ---------------- */
(() => {
  const pad = $("#reflex-pad");
  const title = $("#reflex-title");
  const sub = $("#reflex-sub");
  const label = $("#reflex-score-label");
  let state = "idle"; // idle | waiting | ready
  let timer = null;
  let startTime = 0;
  let bestMs = Infinity;

  function trigger() {
    if (state === "idle") {
      state = "waiting";
      pad.className = "reflex-pad is-waiting";
      title.textContent = "TUNGGU WARNA HIJAU…";
      sub.textContent = "Bersiap…";
      const delay = 1400 + Math.random() * 2400;
      timer = setTimeout(() => {
        state = "ready";
        startTime = performance.now();
        pad.className = "reflex-pad is-ready";
        title.textContent = "TAP SEKARANG!!";
        sub.textContent = "Klik secepat kilat!";
      }, delay);
      return;
    }

    if (state === "waiting") {
      clearTimeout(timer);
      state = "idle";
      pad.className = "reflex-pad";
      title.textContent = "TERLALU CEPAT!";
      sub.textContent = "Tap lagi untuk mengulang.";
      return;
    }

    if (state === "ready") {
      const ms = Math.max(50, Math.round(performance.now() - startTime));
      state = "idle";
      pad.className = "reflex-pad";
      if (ms < bestMs) {
        bestMs = ms;
        label.textContent = `Tercepat: ${bestMs} ms`;
      }
      title.textContent = `${ms} MS`;
      if (ms <= 450) {
        sub.textContent = "Mantap! Refleks lolos target. Tap lagi jika ingin rekor baru.";
        registerAchievement("reflex", ms, `Reflex Tap ${ms} ms`);
      } else {
        sub.textContent = "Masih di atas 450 ms. Tap lagi untuk mencoba lebih cepat!";
      }
    }
  }

  pad.addEventListener("click", trigger);
  pad.addEventListener("keydown", e => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      trigger();
    }
  });
})();

/* ---------------- GAME 2: MEMORY MATRIX ---------------- */
(() => {
  const grid = $("#matrix-grid");
  const startBtn = $("#memory-start-btn");
  const msg = $("#memory-msg");
  const label = $("#memory-score-label");
  const cells = [];

  for (let i = 0; i < 16; i++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "matrix-cell";
    btn.dataset.idx = String(i);
    grid.appendChild(btn);
    cells.push(btn);
  }

  let sequence = [];
  let userStep = 0;
  let acceptingInput = false;

  const sleep = ms => new Promise(r => setTimeout(r, ms));

  async function playSequence() {
    acceptingInput = false;
    msg.textContent = "Perhatikan pola kotak…";
    await sleep(450);
    for (const idx of sequence) {
      cells[idx].classList.add("lit");
      await sleep(380);
      cells[idx].classList.remove("lit");
      await sleep(160);
    }
    userStep = 0;
    acceptingInput = true;
    msg.textContent = "Giliranmu! Ulangi urutan kotak tadi.";
  }

  function nextRound() {
    sequence.push(Math.floor(Math.random() * 16));
    label.textContent = `Level: ${sequence.length}`;
    playSequence();
  }

  startBtn.addEventListener("click", () => {
    sequence = [];
    startBtn.disabled = true;
    nextRound();
  });

  cells.forEach((cell, idx) => {
    cell.addEventListener("click", async () => {
      if (!acceptingInput) return;
      cell.classList.add("lit");
      setTimeout(() => cell.classList.remove("lit"), 180);

      if (idx !== sequence[userStep]) {
        acceptingInput = false;
        cell.classList.add("wrong");
        setTimeout(() => cell.classList.remove("wrong"), 400);
        const reached = sequence.length;
        msg.textContent = `Salah urutan! Kamu bertahan sampai Level ${reached}.`;
        startBtn.disabled = false;
        startBtn.textContent = "Main Lagi ↗";
        return;
      }

      userStep += 1;
      if (userStep === sequence.length) {
        acceptingInput = false;
        if (sequence.length >= 4) {
          registerAchievement("memory", sequence.length, `Memory Matrix Level ${sequence.length}`);
        }
        msg.textContent = "Benar! Lanjut ke level berikutnya…";
        await sleep(500);
        nextRound();
      }
    });
  });
})();

/* ---------------- GAME 3: NEO SNAKE ---------------- */
(() => {
  const canvas = $("#snake-canvas");
  const ctx = canvas.getContext("2d");
  const startBtn = $("#snake-start-btn");
  const label = $("#snake-score-label");
  const GRID = 18;
  const CELL = canvas.width / GRID;

  let snake = [];
  let dir = { x: 1, y: 0 };
  let nextDir = { x: 1, y: 0 };
  let food = { x: 10, y: 10 };
  let score = 0;
  let loop = null;

  function placeFood() {
    do {
      food = {
        x: Math.floor(Math.random() * GRID),
        y: Math.floor(Math.random() * GRID)
      };
    } while (snake.some(s => s.x === food.x && s.y === food.y));
  }

  function draw() {
    ctx.fillStyle = "#060608";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid garis tipis
    ctx.strokeStyle = "rgba(255,255,255,0.05)";
    for (let i = 0; i <= GRID; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL, 0);
      ctx.lineTo(i * CELL, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL);
      ctx.lineTo(canvas.width, i * CELL);
      ctx.stroke();
    }

    // Makanan (Acid Lime)
    ctx.fillStyle = "#c8ff00";
    ctx.fillRect(food.x * CELL + 2, food.y * CELL + 2, CELL - 4, CELL - 4);

    // Ular (Brutalist Purple & White head)
    snake.forEach((seg, idx) => {
      ctx.fillStyle = idx === 0 ? "#f4f4f6" : "#9d4edd";
      ctx.fillRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2);
    });
  }

  function setDirection(name) {
    if (name === "UP" && dir.y !== 1) nextDir = { x: 0, y: -1 };
    if (name === "DOWN" && dir.y !== -1) nextDir = { x: 0, y: 1 };
    if (name === "LEFT" && dir.x !== 1) nextDir = { x: -1, y: 0 };
    if (name === "RIGHT" && dir.x !== -1) nextDir = { x: 1, y: 0 };
  }

  function tick() {
    dir = nextDir;
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    if (
      head.x < 0 || head.x >= GRID ||
      head.y < 0 || head.y >= GRID ||
      snake.some(s => s.x === head.x && s.y === head.y)
    ) {
      clearInterval(loop);
      loop = null;
      startBtn.disabled = false;
      startBtn.textContent = "Main Lagi ↗";
      label.textContent = `Game Over · Skor: ${score}`;
      if (score >= 5) {
        registerAchievement("snake", score, `Neo Snake Skor ${score}`);
      }
      return;
    }

    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score += 1;
      label.textContent = `Skor: ${score}`;
      placeFood();
    } else {
      snake.pop();
    }
    draw();
  }

  function startGame() {
    if (loop) clearInterval(loop);
    snake = [
      { x: 6, y: 9 },
      { x: 5, y: 9 },
      { x: 4, y: 9 }
    ];
    dir = { x: 1, y: 0 };
    nextDir = { x: 1, y: 0 };
    score = 0;
    label.textContent = "Skor: 0";
    placeFood();
    draw();
    startBtn.disabled = true;
    loop = setInterval(tick, 135);
  }

  startBtn.addEventListener("click", startGame);

  document.querySelectorAll(".dpad button").forEach(btn => {
    btn.addEventListener("click", () => setDirection(btn.dataset.dir));
  });

  window.addEventListener("keydown", e => {
    if ($("#pane-snake").classList.contains("hidden")) return;
    const map = {
      ArrowUp: "UP", w: "UP", W: "UP",
      ArrowDown: "DOWN", s: "DOWN", S: "DOWN",
      ArrowLeft: "LEFT", a: "LEFT", A: "LEFT",
      ArrowRight: "RIGHT", d: "RIGHT", D: "RIGHT"
    };
    if (map[e.key]) {
      e.preventDefault();
      setDirection(map[e.key]);
    }
  });

  // Swipe gesture di layar HP
  let touchStart = null;
  canvas.addEventListener("touchstart", e => {
    touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });
  canvas.addEventListener("touchend", e => {
    if (!touchStart) return;
    const dx = e.changedTouches[0].clientX - touchStart.x;
    const dy = e.changedTouches[0].clientY - touchStart.y;
    if (Math.abs(dx) > Math.abs(dy)) {
      setDirection(dx > 0 ? "RIGHT" : "LEFT");
    } else {
      setDirection(dy > 0 ? "DOWN" : "UP");
    }
    touchStart = null;
  }, { passive: true });

  draw();
})();

initAuth();

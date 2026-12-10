import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

const $ = s => document.querySelector(s);
const db = SUPABASE_URL.startsWith("https://") && !SUPABASE_ANON_KEY.includes("PASTE_")
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

const fmtSaldo = n => new Intl.NumberFormat("id-ID").format(Number(n) || 0) + " saldo";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = n => new Intl.NumberFormat("id-ID").format(Number(n) || 0) + " poin";
const say = (id, s) => { const e = $(id); if (e) e.textContent = s || ""; };

let me = null, owner = false, profiles = [];

// Daftar 7 Border Anime Resmi
const ALLOWED_BORDERS = [
  { re: /^border\s*alya$/i, file: "frame-border-alya.png" },
  { re: /^border\s*mahiru$/i, file: "frame-border-mahiru.png" },
  { re: /^border\s*tohka$/i, file: "frame-border-tohka.png" },
  { re: /^border\s*mai$/i, file: "frame-border-mai.png" },
  { re: /^border\s*kurumi$/i, file: "frame-border-kurumi.png" },
  { re: /^border\s*elaina$/i, file: "frame-border-elaina.png" },
  { re: /^border\s*mai\s*blue$/i, file: "frame-border-mai-blue.png" }
];

function getAllowedBorderArt(item) {
  const itemName = String(item.name || item.item_name || "").trim();
  const raw = String(item.icon || "").toLowerCase().split("/").pop();
  const byName = ALLOWED_BORDERS.find(b => b.re.test(itemName));
  if (byName) return byName.file;
  const byFile = ALLOWED_BORDERS.find(b => b.file === raw);
  return byFile ? byFile.file : null;
}

function cosmeticPreview(item, small = false) {
  const itemName = String(item.name || item.item_name || "");
  const art = getAllowedBorderArt(item);
  const label = esc(itemName || "Border Anime");

  if (art) {
    return `<div class="cosmetic-preview custom-art-frame ${small ? "owned-preview" : ""}" role="img" aria-label="Pratinjau ${label}"><img class="cosmetic-frame-art" src="/${art}" alt="${label}" loading="lazy" onerror="this.closest('.custom-art-frame').classList.add('art-missing');this.remove()"></div>`;
  }
  return "";
}

function levelFor(points) {
  const p = Math.max(0, Number(points) || 0);
  const level = 1 + Math.floor(p / 100);
  const into = p % 100;
  return { level, percent: into, next: level + 1, remaining: 100 - into };
}

async function init() {
  if (!db) {
    say("#wallet-status", "Konfigurasi Supabase belum tersedia.");
    return;
  }
  const { data: { user }, error } = await db.auth.getUser();
  if (error || !user) {
    say("#wallet-status", "Login dulu melalui dashboard member.");
    setTimeout(() => (location.href = "/member.html"), 1000);
    return;
  }
  me = user;
  const { data: profile } = await db.from("staff_profiles").select("display_name,role").eq("user_id", me.id).maybeSingle();
  owner = String(profile?.role || "").toLowerCase() === "owner";
  if (owner) {
    $("#owner-link")?.classList.remove("hidden");
  }
  await Promise.all([loadMine(), loadShop(), loadMissions(), loadProfiles(), loadGifts()]);
}

async function loadMine() {
  const [{ data: w, error }, { data: profile }] = await Promise.all([
    db.from("member_wallets").select("balance").eq("user_id", me.id).maybeSingle(),
    db.from("staff_profiles").select("points").eq("user_id", me.id).maybeSingle()
  ]);

  if (error) {
    say("#wallet-status", "Gagal membaca saldo: " + error.message);
    if ($("#my-balance")) $("#my-balance").textContent = "—";
    return;
  }

  if ($("#my-balance")) $("#my-balance").textContent = fmtSaldo(w?.balance || 0);
  const { data: tx, error: te } = await db.from("wallet_transactions").select("amount,balance_after,note,created_at").eq("user_id", me.id).order("created_at", { ascending: false }).limit(50);

  if ($("#my-transactions")) {
    $("#my-transactions").innerHTML = te
      ? '<tr><td colspan="4">Gagal memuat riwayat.</td></tr>'
      : tx?.length
        ? tx.map(t => `<tr><td>${esc(new Date(t.created_at).toLocaleString("id-ID"))}</td><td class="${t.amount > 0 ? "wallet-positive" : "wallet-negative"}">${t.amount > 0 ? "+" : ""}${esc(fmtSaldo(t.amount))}</td><td>${esc(fmtSaldo(t.balance_after))}</td><td>${esc(t.note || "—")}</td></tr>`).join("")
        : '<tr><td colspan="4">Belum ada transaksi.</td></tr>';
  }

  const points = Math.max(0, Number(profile?.points) || 0);
  const lv = levelFor(points);
  if ($("#my-points")) $("#my-points").textContent = fmt(points);
  if ($("#level-name")) $("#level-name").textContent = `Level ${lv.level}`;
  if ($("#level-progress")) $("#level-progress").style.width = lv.percent + "%";
  if ($("#level-caption")) $("#level-caption").textContent = `${lv.remaining} poin lagi menuju Level ${lv.next} · 100 poin per level`;

  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const already = !!(await db.from("member_point_daily_claims").select("claim_date").eq("user_id", me.id).eq("claim_date", today).maybeSingle()).data;
  const dailyBtn = $("#daily-btn");
  if (dailyBtn) {
    dailyBtn.disabled = already;
    dailyBtn.textContent = already ? "✓ Bonus harian sudah diklaim" : "Klaim bonus harian +20";
  }
}

async function loadShop() {
  const { data, error } = await db.from("wallet_shop_items").select("*").eq("is_active", true).order("price");
  const borderItems = (data || []).filter(i => Boolean(getAllowedBorderArt(i)));

  const card = i => `<article class="wallet-card"><div class="wallet-icon">${cosmeticPreview(i)}</div><h3>${esc(i.name)}</h3><p class="muted">${esc(i.description)}</p><p><strong>${esc(fmtSaldo(i.price))}</strong></p><button class="btn primary buy-item" data-id="${esc(i.id)}">Beli untuk koleksi</button></article>`;

  if ($("#shop-items")) {
    $("#shop-items").innerHTML = error
      ? '<p class="muted">Gagal memuat toko: ' + esc(error.message) + '</p>'
      : borderItems.length
        ? borderItems.map(card).join("")
        : '<p class="muted">Belum ada border anime aktif.</p>';
  }

  document.querySelectorAll(".buy-item").forEach(b => b.addEventListener("click", async () => {
    b.disabled = true;
    const { error } = await db.rpc("wallet_purchase_item", { p_item_id: b.dataset.id });
    say("#wallet-status", error ? "Pembelian gagal: " + error.message : "Berhasil dibeli! Border masuk ke koleksi. Pembelian border memberi bonus poin sebesar 50% harga.");
    await loadMine();
    await loadShop();
    b.disabled = false;
  }));
}

async function loadMissions() {
  const { data: missions, error } = await db.from("wallet_missions").select("*").eq("is_active", true).order("created_at");
  const { data: claims } = await db.from("wallet_mission_claims").select("mission_id,period_key").eq("user_id", me.id);
  const now = new Date();
  const day = now.toISOString().slice(0, 10);
  const week = (() => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
    const y = d.getUTCFullYear();
    const first = new Date(Date.UTC(y, 0, 1));
    return y + "-" + String(Math.ceil((((d - first) / 86400000) + 1) / 7)).padStart(2, "0");
  })();
  const key = m => m.cadence === "daily" ? day : m.cadence === "weekly" ? week : "once";

  const targetIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ff2a4b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`;

  if ($("#mission-list")) {
    $("#mission-list").innerHTML = error
      ? '<p class="muted">Gagal memuat misi.</p>'
      : missions?.length
        ? missions.map(m => {
            const done = (claims || []).some(c => c.mission_id === m.id && c.period_key === key(m));
            return `<article class="wallet-card"><div class="wallet-icon">${targetIcon}</div><h3>${esc(m.title)}</h3><p class="muted">${esc(m.description)}</p><p><strong>+${esc(fmt(m.reward))}</strong> <span class="mini">· ${esc(m.cadence === "daily" ? "Harian" : m.cadence === "weekly" ? "Mingguan" : "Sekali")}</span></p><button class="btn ${done ? "secondary" : "primary"} claim-mission" data-id="${esc(m.id)}" ${done ? "disabled" : ""}>${done ? "Sudah diklaim" : "Klaim reward"}</button></article>`;
          }).join("")
        : '<p class="muted">Belum ada misi aktif.</p>';
  }

  document.querySelectorAll(".claim-mission").forEach(b => b.addEventListener("click", async () => {
    b.disabled = true;
    const { error } = await db.rpc("wallet_claim_mission", { p_mission_id: b.dataset.id });
    say("#wallet-status", error ? "Misi gagal diklaim: " + error.message : "Reward poin level berhasil diklaim; saldo belanja tidak berubah.");
    await Promise.all([loadMine(), loadMissions()]);
  }));
}

async function loadProfiles() {
  const { data } = await db.rpc("wallet_list_members");
  profiles = (data || []).map(p => ({ ...p, role: "member" }));
  if ($("#gift-member")) {
    $("#gift-member").innerHTML = '<option value="">Pilih member…</option>' + profiles.filter(p => p.user_id !== me.id).map(p => `<option value="${esc(p.user_id)}">${esc(p.display_name || "Member")}</option>`).join("");
  }
}

async function loadGifts() {
  const { data, error } = await db.from("wallet_gifts").select("sender_id,receiver_id,amount,note,created_at").order("created_at", { ascending: false }).limit(20);
  if (!$("#gift-history")) return;
  if (error) {
    $("#gift-history").innerHTML = '<tr><td colspan="5">Riwayat hadiah belum tersedia.</td></tr>';
    return;
  }
  const names = new Map(profiles.map(p => [p.user_id, p.display_name]));
  $("#gift-history").innerHTML = data?.length
    ? data.map(g => `<tr><td>${esc(new Date(g.created_at).toLocaleString("id-ID"))}</td><td>${esc(names.get(g.sender_id) || "Member")}</td><td>${esc(names.get(g.receiver_id) || "Member")}</td><td>${esc(fmtSaldo(g.amount))}</td><td>${esc(g.note || "—")}</td></tr>`).join("")
    : '<tr><td colspan="5">Belum ada hadiah.</td></tr>';
}

$("#daily-btn")?.addEventListener("click", async () => {
  const b = $("#daily-btn");
  b.disabled = true;
  const { error } = await db.rpc("wallet_claim_daily");
  say("#wallet-status", error ? "Bonus poin gagal diklaim: " + error.message : "Bonus harian +20 poin level berhasil diklaim! Saldo belanja tidak berubah.");
  await loadMine();
});

$("#gift-form")?.addEventListener("submit", async e => {
  e.preventDefault();
  const f = new FormData(e.currentTarget);
  const { error } = await db.rpc("wallet_send_gift", {
    p_receiver_id: f.get("receiver_id"),
    p_amount: Number(f.get("amount")),
    p_note: String(f.get("note") || "")
  });
  say("#gift-status", error ? "Gagal mengirim hadiah: " + error.message : "Hadiah berhasil dikirim.");
  if (!error) e.currentTarget.reset();
  await Promise.all([loadMine(), loadGifts()]);
});

init().catch(e => say("#wallet-status", "Terjadi kesalahan: " + e.message));

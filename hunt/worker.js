// Runs the hunt at dumpling.page/postcards
// Needs: a D1 database bound as DB, and a secret called ADMIN_KEY (12 characters or more)
import QUESTIONS from "./questions.js";
import IMAGES from "./images.js";
import { HEAD, COMMENTS, CSS, CLIENT } from "./look.js";
const PAGES = QUESTIONS.map(q => [q.title, q.text, q.question]);
const ANSWERS = QUESTIONS.map(q => q.answer);
const ALSO = Object.fromEntries(QUESTIONS.map((q, i) => [i + 1, q.also || []]));
const TIMES = QUESTIONS.map(q => q.seconds);
const LAST = 31;

const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const clean = s => String(s || "").normalize("NFD").toLowerCase().replace(/[^a-z0-9]/g, "");
const now = () => Math.floor(Date.now() / 1000);
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
const sha = async s => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
const cookie = (req, n) => ((req.headers.get("Cookie") || "").match(new RegExp("(?:^|; )" + n + "=([^;]*)")) || [])[1] || "";
const base = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex", "X-Frame-Options": "DENY" };
const page = (html, status = 200) => new Response(html, { status, headers: { ...base, "Content-Type": "text/html; charset=utf-8" } });
const go = (to, set) => new Response(null, { status: 303, headers: { ...base, Location: "/postcards/" + to, ...(set ? { "Set-Cookie": set } : {}) } });

let ready;
function setup(db) {
  return ready ||= db.batch([
    "CREATE TABLE IF NOT EXISTS players (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE COLLATE NOCASE, code TEXT NOT NULL UNIQUE, ip TEXT, step INTEGER NOT NULL DEFAULT 1, joined INTEGER, finished INTEGER, banned INTEGER NOT NULL DEFAULT 0, why TEXT, trusted INTEGER NOT NULL DEFAULT 0, bot INTEGER NOT NULL DEFAULT 0)",
    "CREATE TABLE IF NOT EXISTS steps (player INTEGER, step INTEGER, seen INTEGER, done INTEGER, wrong INTEGER DEFAULT 0, active INTEGER DEFAULT 0, away INTEGER DEFAULT 0, copies INTEGER DEFAULT 0, moves INTEGER DEFAULT 0, strokes INTEGER DEFAULT 0, straight INTEGER DEFAULT 0, jumps INTEGER DEFAULT 0, input INTEGER DEFAULT 0, PRIMARY KEY (player, step))",
    "CREATE TABLE IF NOT EXISTS limits (k TEXT PRIMARY KEY, n INTEGER, until INTEGER)",
    "CREATE TABLE IF NOT EXISTS settings (k TEXT PRIMARY KEY, v INTEGER)",
    "INSERT OR IGNORE INTO settings VALUES ('open', 0), ('autoban', 12)",
  ].map(s => db.prepare(s))).catch(e => { ready = null; throw e; });
}
// true if this has happened more than max times in this many seconds
async function tooMany(db, k, max, secs) {
  const t = now();
  const r = await db.prepare("INSERT INTO limits VALUES (?1, 1, ?2) ON CONFLICT(k) DO UPDATE SET n = CASE WHEN until < ?3 THEN 1 ELSE n + 1 END, until = CASE WHEN until < ?3 THEN ?2 ELSE until END RETURNING n").bind(k, t + secs, t).first();
  return r.n > max;
}

// ---------- the score ----------
const median = a => { a = [...a].sort((x, y) => x - y); const m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
const ranks = a => a.map(v => a.filter(w => w < v).length + (a.filter(w => w === v).length + 1) / 2);
function corr(a, b) {
  a = ranks(a); b = ranks(b); const m = (a.length + 1) / 2; let x = 0, y = 0, z = 0;
  a.forEach((v, i) => { x += (v - m) * (b[i] - m); y += (v - m) ** 2; z += (b[i] - m) ** 2; });
  return y && z ? x / Math.sqrt(y * z) : 0;
}
function judge(bot, rows, others) {
  let points = 0; const why = [];
  const add = (n, t) => { points += n; why.push("+" + n + " " + t); };
  const R = rows.filter(r => r.step < LAST), D = R.filter(r => r.done), sum = k => R.reduce((a, r) => a + r[k], 0);
  const time = r => r.done - r.seen, v = D.map(time);
  if (bot) add(12, "the browser said that a program was controlling it");
  const fast = D.filter(r => time(r) < TIMES[r.step - 1][0]).length;
  if (fast > 2) add(Math.min(6, fast - 2), fast + " steps were faster than reading and looking things up");
  if (v.length >= 15) {
    const m = v.reduce((a, b) => a + b) / v.length || 1, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length);
    if (sd / m < 0.35) add(3, "every step took about the same time");
    if (corr(v, D.map(r => TIMES[r.step - 1][1])) < 0.1) add(1, "hard steps did not take longer than easy ones");
  }
  if (others) {
    const c = D.filter(r => { const o = others[r.step] || []; return o.length >= 4 && time(r) < median(o) / 6; }).length;
    if (c >= 8) add(3, c + " steps were over 6 times faster than the other players");
  }
  const none = D.filter(r => r.moves + r.input === 0).length;
  if (D.length >= 5 && none > D.length * 0.6) add(3, "no mouse, touch, scrolling or typing on " + none + " pages");
  if (sum("jumps") >= 5) add(2, sum("jumps") + " clicks with no mouse movement before them");
  if (sum("strokes") >= 12 && sum("straight") / sum("strokes") > 0.6) add(3, sum("straight") + " of " + sum("strokes") + " mouse movements were perfectly straight");
  const cp = R.filter(r => r.copies > 0).length;
  if (cp >= 8) add(2, "copied text on " + cp + " steps");
  if (D.length >= 25 && sum("wrong") === 0) add(1, "no wrong guesses at all");
  return { points, why };
}
async function autoban(db, p) {
  if (p.banned || p.trusted) return;
  const limit = (await db.prepare("SELECT v FROM settings WHERE k = 'autoban'").first()).v;
  if (!limit) return;
  const { results } = await db.prepare("SELECT * FROM steps WHERE player = ?").bind(p.id).all();
  const j = judge(p.bot, results);
  if (j.points >= limit) await db.prepare("UPDATE players SET banned = 1, why = ? WHERE id = ? AND trusted = 0").bind("automatic: " + j.why.join("; "), p.id).run();
}

// ---------- pages people see ----------
function shell(title, sub, main, step, code) {
  return HEAD.replaceAll("{TITLE}", esc(title)).replace("{SUB}", esc(sub)) + "<main>\n<hr>\n" + main +
    (code ? `\n<p><small>Your code: <span data-clarity-mask="true">${esc(code)}</span><br>Use it to keep going on another device. Do not share it.</small></p>` : "") + "\n<hr>\n</main>\n" +
    (step ? COMMENTS.replaceAll("{ID}", "jan" + step) + `<script src="/postcards/hunt.js" data-step="${step}"></script>` : "") +
    '\n<footer><p>Go back to <a href="/">the main page</a>.</p><p>© 2026 Jeremy Huang</p></footer></body></html>';
}
const JOIN_MSG = { name: "Use 2 to 30 letters, numbers, spaces, dots, dashes or underscores.", taken: "Somebody already uses that name. If it is you, use your code.", code: "That code does not work.", slow: "Too many tries. Please wait a while.", blocked: "You cannot start a new hunt from here right now. If this is a mistake, message Hipparchus on AoPS." };
const joinPage = m => page(shell("The Dumpling's Postcards", "30 steps", `
<p>One morning the dumpling was gone. Then the postcards started to come.</p>
${JOIN_MSG[m] ? `<p><b>${JOIN_MSG[m]}</b></p>` : ""}
<form method="post" action="/postcards/join"><p><label for="n">Your AoPS username</label><br><input id="n" name="name" maxlength="30" required autocomplete="off"></p><p><button>Start</button></p></form>
<h3>Already started?</h3>
<form method="post" action="/postcards/resume"><p><label for="c">Your code</label><br><input id="c" name="code" maxlength="20" required autocomplete="off"></p><p><button>Keep going</button></p></form>
<p><small>To check for AI, this hunt saves your username, how long each step takes, mouse movement, copying, leaving the tab, wrong guesses, and a scrambled version of your IP address. Only Hipparchus can see it. If it looks like AI, the hunt can pause you until he checks.<br>This site also uses Microsoft Clarity, which records clicks, scrolling and mouse movement and sends them to Microsoft.</small></p>`));
const pausedPage = () => page(shell("Paused", "", "<p>Your hunt is paused, because something about it looked like AI.</p><p>It can be wrong. If it is, message Hipparchus on AoPS and tell him how you solved a few of the steps. Your progress is saved.</p>"), 403);
const soonPage = () => page(shell("Not yet", "", "<p>The scavenger hunt has not started yet, or it is over.</p>"));

async function player(req, db) {
  const c = cookie(req, "hunt");
  if (!/^[a-z0-9]{16}$/.test(c)) return null;
  const p = await db.prepare("SELECT * FROM players WHERE code = ?").bind(await sha(c)).first();
  if (p) p.plain = c;
  return p;
}
const huntCookie = c => `hunt=${c}; Path=/postcards; Max-Age=7776000; HttpOnly; Secure; SameSite=Lax`;

// ---------- your page ----------
const adminShell = b => page(`<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Hunt control</title><style>body{font-family:Georgia,serif;max-width:1100px;margin:20px auto;padding:0 14px}table{border-collapse:collapse;margin:8px 0}td,th{border:1px solid #999;padding:4px 8px;text-align:left;vertical-align:top}form{display:inline}.f{background:#ffe08a}.b{background:#f5c6c6}.wrap{overflow-x:auto}</style></head><body>${b}</body></html>`);
const btn = (act, label, id = "") => `<form method="post" action="/postcards/admin/${act}"><input type="hidden" name="id" value="${id}"><button>${label}</button></form>`;
const howLong = s => s < 90 ? s + " s" : s < 5400 ? Math.round(s / 60) + " min" : (s / 3600).toFixed(1) + " h";

async function admin(req, env, path, form, ip) {
  const db = env.DB;
  if (!env.ADMIN_KEY || env.ADMIN_KEY.length < 12) return adminShell("<p>Set a secret called ADMIN_KEY with 12 characters or more first.</p>");
  const pass = await sha("admin|" + env.ADMIN_KEY);
  if (path === "admin/login" && form) {
    if (await tooMany(db, "admin|" + ip, 10, 3600)) return adminShell("<p>Too many tries. Wait an hour.</p>");
    if (await sha("admin|" + (form.get("key") || "")) !== pass) return go("admin");
    await db.prepare("DELETE FROM limits WHERE k = ?").bind("admin|" + ip).run();
    return go("admin", `huntadmin=${pass}; Path=/postcards; Max-Age=2592000; HttpOnly; Secure; SameSite=Strict`);
  }
  if (cookie(req, "huntadmin") !== pass) return adminShell('<h1>Hunt control</h1><form method="post" action="/postcards/admin/login"><input type="password" name="key" aria-label="Password"> <button>Log in</button></form>');

  if (form) {
    const id = Number(form.get("id")) || 0, act = path.slice(6);
    if (act === "ban") await db.prepare("UPDATE players SET banned = 1, why = 'by hand' WHERE id = ?").bind(id).run();
    // unbanning also means the automatic check leaves them alone from now on
    if (act === "unban") await db.prepare("UPDATE players SET banned = 0, why = NULL, trusted = 1 WHERE id = ?").bind(id).run();
    if (act === "open") await db.prepare("UPDATE settings SET v = 1 - v WHERE k = 'open'").run();
    if (act === "autoban") await db.prepare("UPDATE settings SET v = ? WHERE k = 'autoban'").bind(Math.max(0, Math.min(99, Math.floor(Number(form.get("n")) || 0)))).run();
    if (act === "wipe" && form.get("sure") === "delete") await db.batch(["DELETE FROM players", "DELETE FROM steps", "DELETE FROM limits"].map(s => db.prepare(s)));
    return go("admin" + (id && form.get("back") ? "?p=" + id : ""));
  }

  const [pl, st, se] = await db.batch(["SELECT * FROM players ORDER BY step DESC, finished, joined", "SELECT * FROM steps ORDER BY step", "SELECT * FROM settings"].map(s => db.prepare(s)));
  const set = Object.fromEntries(se.results.map(r => [r.k, r.v])), mine = {}, times = {};
  for (const r of st.results) { (mine[r.player] ||= []).push(r); if (r.done) (times[r.step] ||= []).push(r.done - r.seen); }
  const one = Number(new URL(req.url).searchParams.get("p"));
  const p1 = pl.results.find(p => p.id === one);
  if (p1) {
    const rows = mine[p1.id] || [], j = judge(p1.bot, rows, times);
    return adminShell(`<p><a href="/postcards/admin">Back</a></p><h1>${esc(p1.name)}</h1><p>${p1.banned ? "<b>Banned</b> " + esc(p1.why || "") + " " + btn("unban", "Unban", p1.id) : btn("ban", "Ban", p1.id)}</p><p>${j.points} points</p>${j.why.map(w => `<p>${esc(w)}</p>`).join("")}<div class="wrap"><table><tr><th>Step<th>Time<th>Page open<th>Left tab<th>Copied<th>Wrong guesses</tr>${rows.filter(r => r.step < LAST).map(r => `<tr${r.done && r.done - r.seen < TIMES[r.step - 1][0] ? ' class="f"' : ""}><td>${r.step}. ${esc(PAGES[r.step - 1][0])}<td>${r.done ? howLong(r.done - r.seen) : "not solved"}<td>${r.active} s<td>${r.away}<td>${r.copies}<td>${r.wrong}</tr>`).join("")}</table></div>`);
  }
  const list = pl.results.map(p => {
    const j = judge(p.bot, mine[p.id] || [], times);
    return `<tr${p.banned ? ' class="b"' : j.points >= 5 ? ' class="f"' : ""}><td><a href="?p=${p.id}">${esc(p.name)}</a><td>${p.step === LAST ? "finished " + new Date(p.finished * 1000).toLocaleString("en-US", { timeZone: "America/New_York" }) : "step " + p.step}<td>${j.points}<td>${esc(p.banned ? p.why : j.why.join("; "))}<td>${p.banned ? btn("unban", "Unban", p.id) : btn("ban", "Ban", p.id)}</tr>`;
  }).join("");
  return adminShell(`<h1>Hunt control</h1><p>The hunt is <b>${set.open ? "open" : "closed"}</b>. ${btn("open", set.open ? "Close it" : "Open it")} You can always play while you are logged in here.</p>
<form method="post" action="/postcards/admin/autoban"><p>Ban automatically at <input name="n" type="number" min="0" max="99" value="${set.autoban}" aria-label="Points"> points <button>Save</button> (0 turns it off)</p></form>
<div class="wrap"><table><tr><th>Player<th>Where<th>Points<th>Why<th></tr>${list || "<tr><td colspan=5>Nobody yet.</tr>"}</table></div>
<p>When the hunt is over: <form method="post" action="/postcards/admin/wipe"><input name="sure" placeholder="type delete" aria-label="Type delete"> <button>Delete all players and data</button></form></p>`);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), path = url.pathname.replace(/^\/postcards\/?/, "").replace(/\/$/, "");
    if (!/^\/postcards(\/|$)/.test(url.pathname)) return new Response("Not found", { status: 404 });
    const file = { "hunt.js": [CLIENT, "text/javascript"], "postcards.css": [CSS, "text/css"] }[path] || IMAGES[path];
    if (file) return new Response(file[2] ? Uint8Array.from(atob(file[0]), c => c.charCodeAt(0)) : file[0], { headers: { "Content-Type": file[1], "Cache-Control": "public, max-age=300" } });

    const post = req.method === "POST";
    if (!post && req.method !== "GET" && req.method !== "HEAD") return new Response("No", { status: 405 });
    if (post && req.headers.get("Origin") !== url.origin) return new Response("No", { status: 403 });
    if (post && Number(req.headers.get("Content-Length") || 0) > 5000) return new Response("Too big", { status: 413 });
    const db = env.DB;
    await setup(db);
    const ip = await sha((env.ADMIN_KEY || "") + "|" + (req.headers.get("CF-Connecting-IP") || ""));
    const form = post && path !== "log" ? await req.formData().catch(() => new FormData()) : null;
    if (path === "admin" || path.startsWith("admin/")) return admin(req, env, path, form, ip);

    const isAdmin = env.ADMIN_KEY && cookie(req, "huntadmin") === await sha("admin|" + env.ADMIN_KEY);
    if (!isAdmin && !(await db.prepare("SELECT v FROM settings WHERE k = 'open'").first()).v) return path === "log" ? new Response(null, { status: 204 }) : soonPage();

    if (post && path === "join") {
      const name = (form.get("name") || "").trim();
      if (!/^[A-Za-z0-9_. -]{2,30}$/.test(name)) return go("?m=name");
      if (await tooMany(db, "join|" + ip, 10, 3600)) return go("?m=slow");
      if (!isAdmin && await db.prepare("SELECT 1 FROM players WHERE banned = 1 AND ip = ?").bind(ip).first()) return go("?m=blocked");
      const code = [...crypto.getRandomValues(new Uint8Array(16))].map(b => "abcdefghjkmnpqrstuvwxyz234567890"[b % 32]).join("");
      const r = await db.prepare("INSERT OR IGNORE INTO players (name, code, ip, joined) VALUES (?, ?, ?, ?)").bind(name, await sha(code), ip, now()).run();
      return r.meta.changes ? go("1", huntCookie(code)) : go("?m=taken");
    }
    if (post && path === "resume") {
      if (await tooMany(db, "resume|" + ip, 20, 3600)) return go("?m=slow");
      const code = clean(form.get("code"));
      const p = await db.prepare("SELECT step FROM players WHERE code = ?").bind(await sha(code)).first();
      return p ? go(String(p.step), huntCookie(code)) : go("?m=code");
    }

    const p = await player(req, db);
    if (!p) return path === "log" ? new Response(null, { status: 204 }) : path ? go("") : joinPage(url.searchParams.get("m"));

    if (path === "log" && post) {
      let d; try { d = JSON.parse((await req.text()).slice(0, 2000)); } catch { return new Response(null, { status: 400 }); }
      const n = k => Math.max(0, Math.min(100000, Math.floor(Number(d?.[k]) || 0)));
      const s = n("step");
      if (s >= 1 && s <= p.step) {
        const q = [db.prepare("UPDATE steps SET active = active + ?, away = away + ?, copies = copies + ?, moves = moves + ?, strokes = strokes + ?, straight = straight + ?, jumps = jumps + ?, input = input + ? WHERE player = ? AND step = ?").bind(n("active"), n("away"), n("copies"), n("moves"), n("strokes"), n("straight"), n("jumps"), n("input"), p.id, s)];
        if (d.bot) q.push(db.prepare("UPDATE players SET bot = 1 WHERE id = ?").bind(p.id));
        await db.batch(q);
        if (d.bot && !p.bot) await autoban(db, { ...p, bot: 1 });
      }
      return new Response(null, { status: 204 });
    }
    if (p.banned) return pausedPage();

    if (post && path === "answer") {
      const s = Number(form.get("step"));
      if (s !== p.step || s >= LAST) return go(String(s >= 1 && s < p.step ? s + 1 : p.step));
      const lim = await db.prepare("SELECT n FROM limits WHERE k = ? AND until >= ?").bind("guess|" + p.id, now()).first();
      if (lim && lim.n >= 8) return go(s + "?m=slow");
      const a = clean(form.get("answer"));
      if (a !== ANSWERS[s - 1] && !(ALSO[s] || []).includes(a)) {
        await tooMany(db, "guess|" + p.id, 8, 60);
        if (a) await db.prepare("UPDATE steps SET wrong = wrong + 1 WHERE player = ? AND step = ?").bind(p.id, s).run();
        return go(s + "?m=wrong");
      }
      const t = now();
      await db.batch([
        db.prepare("UPDATE steps SET done = ? WHERE player = ? AND step = ? AND done IS NULL").bind(t, p.id, s),
        db.prepare("UPDATE players SET step = ?1, finished = CASE WHEN ?1 = 31 THEN ?2 ELSE finished END WHERE id = ?3 AND step = ?4").bind(s + 1, t, p.id, s),
      ]);
      await autoban(db, p);
      return go(String(s + 1));
    }
    if (post) return go("");
    const s = Number(path);
    if (!Number.isInteger(s) || s < 1 || s > p.step) return go(String(p.step));
    await db.prepare("INSERT OR IGNORE INTO steps (player, step, seen) VALUES (?, ?, ?)").bind(p.id, s, now()).run();
    const [title, html, q] = PAGES[s - 1], m = { wrong: "That is not it.", slow: "Too many guesses. Wait a minute." }[url.searchParams.get("m")];
    let main = html;
    if (s < LAST) main += `\n<h3>${q}</h3>\n` + (m ? `<p><b>${m}</b></p>` : "") + (s < p.step
      ? `<p>You solved this one: <b>${esc(ANSWERS[s - 1])}</b></p><p><a href="/postcards/${s + 1}">Next postcard</a></p>`
      : `<form method="post" action="/postcards/answer"><input type="hidden" name="step" value="${s}"><p><input name="answer" maxlength="60" required autocomplete="off" aria-label="Your answer"> <button>Check</button></p></form>`);
    if (s > 1) main += `\n<p><small><a href="/postcards/${s - 1}">Last postcard</a></small></p>`;
    return page(shell(title, s < LAST ? `step ${s} of 30` : "the end", main, s, p.plain));
  },
};

// Arjuun nudges & stakes. pg_cron calls this every 15 minutes. It reads the small "pulse" each app
// saves (today's XP, streak, Codex seals) and decides whether Skullius or the ravens should speak up,
// emails the Sunday report to your accountability partner, and raises the alarm if you go quiet.
// Deploy with "Verify JWT" turned OFF: it checks the cron secret or your sign-in itself.
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

type Any = Record<string, any>;
const env = (k: string, d = "") => Deno.env.get(k) ?? d;
// Newer projects expose the server key as SUPABASE_SECRET_KEYS (JSON); older ones as SUPABASE_SERVICE_ROLE_KEY.
const SERVER_KEY = (() => {
  try { const j = JSON.parse(env("SUPABASE_SECRET_KEYS", "{}")); const k = j.default || Object.values(j)[0]; if (k) return String(k); } catch { /* fall through */ }
  return env("SUPABASE_SERVICE_ROLE_KEY");
})();
const db = createClient(env("SUPABASE_URL"), SERVER_KEY, { auth: { persistSession: false } });
const OWNER = env("KV_OWNER_COLUMN", "user_id");
const SITE = env("SITE_URL", "https://brendonmudyiwenyama-boop.github.io/morena-prudo/");
try { webpush.setVapidDetails(env("VAPID_SUBJECT", "mailto:nudges@example.com"), env("VAPID_PUBLIC_KEY"), env("VAPID_PRIVATE_KEY")); }
catch (e) { console.error("VAPID keys missing or invalid: set VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY", e); }

const DEF: Any = {
  tone: "firm", off: false, tz: "America/New_York", name: "Prudes",
  times: { morning: "08:30", midday: "13:00", evening: "19:30", last: "22:00", codex: "20:45", weekly: "09:00" },
  partners: [], copyMe: true, threshold: 2, forfeit: "", alarm: true,
};
const WINDOW = 45; // minutes after a slot's time during which it may still fire

// ---------------- helpers ----------------
function merge(a: Any, b: Any) {
  const o = JSON.parse(JSON.stringify(a));
  if (b && typeof b === "object") for (const k in b) {
    if (b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) && o[k] && typeof o[k] === "object") Object.assign(o[k], b[k]);
    else o[k] = b[k];
  }
  return o;
}
export function local(tz: string, now: Date) {
  let f: Intl.DateTimeFormat;
  try { f = new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short" }); }
  catch { return local(DEF.tz, now); }
  const p: Any = {};
  for (const x of f.formatToParts(now)) p[x.type] = x.value;
  return { date: `${p.year}-${p.month}-${p.day}`, min: (+p.hour % 24) * 60 + +p.minute, dow: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday) };
}
const addDays = (s: string, n: number) => { const d = new Date(s + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const daysBetween = (a: string, b: string) => Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 864e5);
const hm = (t: string) => { const [h, m] = String(t || "").split(":").map(Number); return (h || 0) * 60 + (m || 0); };
const nice = (d: string, o: Intl.DateTimeFormatOptions = { weekday: "short", month: "short", day: "numeric" }) => new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { ...o, timeZone: "UTC" });
const pausedOn = (al: Any | null, d: string) => !!(al?.pauses || []).find((p: string[]) => d >= p[0] && d < p[1]);
const pick = (arr: string[], seed: string) => { let h = 0; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0; return arr[h % arr.length]; };
const fill = (s: string, v: Any) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));
const escH = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as Any)[c]);

// A day's status from the pulse snapshots. Days the app never recorded count as missed.
export function dayStatus(al: Any | null, d: string): "ok" | "paused" | "missed" | "before" {
  if (!al) return "missed";
  if (al.start && d < al.start) return "before";
  if (pausedOn(al, d)) return "paused";
  for (const w of Object.values(al.weeks || {}) as Any[]) {
    const e = (w.days || []).find((x: Any) => x.d === d);
    if (e) return e.p ? "paused" : e.ok ? "ok" : "missed";
  }
  return "missed";
}

// ---------------- what Skullius and the ravens say ----------------
const LINES: Any = {
  morning: {
    gentle: ["Morning. {list} is waiting. Pick your energy and start small.", "New day, clean slate. Set your gear and take the first block."],
    firm: ["Day's open. {list} is waiting. Choose Floor, Standard or Stretch, then move.", "Morning, cultivator. Decide your gear. Then do the first task."],
    savage: ["Up. {list} is waiting and the dragon is hungry.", "The day started without you. Catch it."],
  },
  midday: {
    gentle: ["Halfway through the day and nothing logged yet. One small win counts: {next}.", "Still at zero XP. A Floor task takes 15 minutes."],
    firm: ["Zero XP at midday. Start with: {next}.", "Half the day is gone and the Log is still empty. {next}."],
    savage: ["Noon. Zero XP. Skullius is not impressed.", "Empty Log at midday. Are we cultivating or decorating? {next}."],
  },
  evening: {
    gentle: ["{streakTxt} Today needs 25 XP to count. There's still time.", "Evening check: today doesn't count yet. Try {next}."],
    firm: ["{streakTxt} It breaks at midnight unless you log 25 XP.", "Today doesn't count yet. Next up: {next}."],
    savage: ["{streakTxt} And tonight you're letting it die?", "The streak is bleeding out. Log something. {next}."],
  },
  last: {
    gentle: ["Last call for today. Even a Floor task keeps the streak alive.", "Nearly midnight. One small task and today counts."],
    firm: ["Last call. 25 XP or the streak goes back to zero.", "Two hours left. Floor task, now."],
    savage: ["Midnight takes your streak. Your move.", "Last call. Skullius has the whip out."],
  },
  codex: {
    gentle: ["The {seal} seal is at {have}/{need} with {daysLeft} left this week. A small entry counts.", "Nothing in the Codex today. {seal} could use one: {have}/{need}."],
    firm: ["{seal} seal: {have}/{need}, {daysLeft} left this week. Open the Codex.", "Nothing logged in the Codex today. {seal} is behind at {have}/{need}."],
    savage: ["The ravens circled the Codex today. Empty. {seal} sits at {have}/{need}.", "Óðrerir won't fill itself. {seal}: {have}/{need}, {daysLeft} left."],
  },
  codexGap: {
    gentle: ["It's been {gap} days since anything went into the Codex. A poem, a sketch, a page: anything counts."],
    firm: ["{gap} days without a Codex entry. Break the silence tonight."],
    savage: ["{gap} days. The ravens are starting to think you left."],
  },
  codexCold: {
    gentle: ["The Codex hasn't been opened this week yet. Even one entry gets the seals moving."],
    firm: ["The Codex hasn't been opened this week. The seals don't fill themselves."],
    savage: ["Not one look at the Codex this week. The mead's drying up."],
  },
  test: {
    gentle: ["Just checking the line works. I'll be gentle. Mostly."],
    firm: ["Test nudge. If you can read this, I can reach you. No more excuses."],
    savage: ["Test. Now you know I can reach you anywhere."],
  },
};
export const say = (slot: string, tone: string, v: Any, seed: string) => fill(pick((LINES[slot] || {})[tone] || LINES[slot].firm, seed + slot), v);

// ---------------- delivery ----------------
async function push(uid: string, app: "al" | "cx", payload: Any) {
  const { data: subs } = await db.from("push_subs").select("endpoint,app,sub").eq("user_id", uid);
  let list = (subs || []).filter((s: Any) => s.app === app);
  if (!list.length) list = subs || [];
  let sent = 0;
  for (const s of list) {
    const url = s.app === app ? "./" : app === "cx" ? "../codex/" : "../ascension/";
    try {
      await webpush.sendNotification(s.sub, JSON.stringify({ ...payload, url }), { TTL: 3600, urgency: "high" });
      sent++;
    } catch (e: any) {
      if (e?.statusCode === 404 || e?.statusCode === 410) await db.from("push_subs").delete().eq("endpoint", s.endpoint);
      else console.error("push failed", e?.statusCode, e?.body || e?.message);
    }
  }
  return sent;
}
async function mail(to: string[], cc: string[], subject: string, html: string, replyTo?: string) {
  const key = env("RESEND_API_KEY");
  if (!key || !to.length) return { skipped: true, to };
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ from: env("MAIL_FROM", "Skullius <onboarding@resend.dev>"), to, cc: cc.length ? cc : undefined, subject, html, reply_to: replyTo }),
  });
  return { ok: r.ok, status: r.status, body: r.ok ? "" : await r.text(), to };
}
// Mark a slot as sent for today. Returns false if it already went out.
async function claim(uid: string, day: string, slot: string) {
  const { data, error } = await db.from("nudge_log").upsert({ user_id: uid, day, slot }, { onConflict: "user_id,day,slot", ignoreDuplicates: true }).select();
  if (error) console.error("claim", error.message);
  return !error && !!data && data.length > 0;
}
async function state(uid: string) {
  const { data, error } = await db.from("kv").select("k,v").eq(OWNER, uid).in("k", ["nudge/settings", "al/pulse", "cx/pulse", "nudge/reminders"]);
  if (error) throw new Error("Reading kv failed (is KV_OWNER_COLUMN right?): " + error.message);
  const m: Any = Object.fromEntries((data || []).map((r: Any) => [r.k, r.v]));
  return { st: merge(DEF, m["nudge/settings"]), al: (m["al/pulse"] || null) as Any | null, cx: (m["cx/pulse"] || null) as Any | null, rem: (Array.isArray(m["nudge/reminders"]) ? m["nudge/reminders"] : []) as Any[] };
}
async function emailOf(uid: string) { const { data } = await db.auth.admin.getUserById(uid); return data?.user?.email || ""; }

// ---------------- the weekly report ----------------
export function weekReport(al: Any | null, cx: Any | null, ws: string) {
  const days = [] as { d: string; s: string }[];
  let ok = 0, missed = 0, paused = 0, before = 0;
  for (let i = 0; i < 7; i++) {
    const d = addDays(ws, i), s = dayStatus(al, d);
    days.push({ d, s });
    if (s === "ok") ok++; else if (s === "missed") missed++; else if (s === "paused") paused++; else before++;
  }
  return { ws, days, ok, missed, paused, of: 7 - paused - before, aw: al?.weeks?.[ws] || null, cw: cx?.weeks?.[ws] || null };
}
// The Great Ascent: renown, the realm he's reached, and this season's fight to bind Fenrir (with Týr's pledge on the line)
export function ascentHTML(cx: Any | null) {
  const a = cx?.ascent; if (!a) return "";
  const row = (k: string, v: string) => `<tr><td style="padding:6px 0;color:#a8b0a9">${k}</td><td style="padding:6px 0;text-align:right;font-weight:700;color:#eaeee9">${v}</td></tr>`;
  let h = `<table style="width:100%;border-collapse:collapse">${row("Realm of Yggdrasil", escH(a.realm || ""))}${row("Renown (Orðstírr)", String(a.ordstirr ?? 0))}${a.next ? row("Next realm", escH(a.next)) : ""}</table>`;
  const s = a.season; if (!s) return h;
  const strands = (s.strands || []).map((x: Any) => `${x.met}/${x.need}${x.forged ? "✓" : ""}`).join(" · ");
  const checks = (s.checks || []).map((c: Any) => `${escH(c.n)}: ${c.held === null ? "not yet tested" : c.held ? "held" : "snapped"}`).join(" · ");
  const state = s.outcome === "bound" ? "Fenrir is bound. Season won." : s.outcome === "vidarr" ? "Fenrir broke loose, but he survived Ragnarök Week." :
    s.outcome === "loose" ? "Fenrir broke free." : s.outcome === "ragnarok" ? "Fenrir is loose: Ragnarök Week, every seal doubled." : `Week ${s.week} of 13. Fenrir is a ${escH(s.form)}.`;
  h += `<p style="margin:12px 0 4px;color:#f0dfb0;font-family:Georgia,serif">Season ${s.num}: binding Fenrir</p><p style="margin:0 0 6px">${state}</p>
<table style="width:100%;border-collapse:collapse">${row("Gleipnir strands forged", `${s.forged}/6`)}${row("Weeks met per strand", strands)}${row("Chains", checks)}${row("Hati", s.hati === 0 ? "has caught the moon" : `${s.hati} length${s.hati === 1 ? "" : "s"} behind the moon`)}</table>`;
  if (s.pledge) h += s.outcome === "loose"
    ? `<div style="margin:14px 0;padding:14px;border-radius:12px;background:#3a1512;border:1px solid #c2412e"><b style="color:#ff8a76">Týr's pledge owed.</b> Fenrir broke free this season. His pledge: <b>${escH(s.pledge)}</b>. Hold him to it.</div>`
    : `<p style="color:#a8b0a9;font-size:13px">Týr's pledge on the line this season: <i>${escH(s.pledge)}</i>. It's owed if Fenrir breaks free.</p>`;
  return h;
}
export function reportHTML(st: Any, rep: Any, al: Any | null, cx: Any | null, preview: boolean) {
  const name = escH(st.name || "Prudes");
  const color: Any = { ok: "#3f9a6e", missed: "#c2412e", paused: "#6b7280", before: "#2a2f33" };
  const label: Any = { ok: "kept", missed: "missed", paused: "paused", before: "" };
  const squares = rep.days.map((x: Any) =>
    `<td style="padding:3px;text-align:center"><div style="width:36px;height:36px;border-radius:8px;background:${color[x.s]}"></div><div style="font-size:11px;color:#a8b0a9;margin-top:3px">${nice(x.d, { weekday: "short" })}</div><div style="font-size:10px;color:#a8b0a9">${label[x.s]}</div></td>`).join("");
  const aw = rep.aw, cw = rep.cw;
  const owed = rep.missed >= (st.threshold || 2);
  const lastOpen = al?.at ? nice(String(al.at).slice(0, 10)) : "never";
  const row = (k: string, v: string) => `<tr><td style="padding:6px 0;color:#a8b0a9">${k}</td><td style="padding:6px 0;text-align:right;font-weight:700;color:#eaeee9">${v}</td></tr>`;
  const seals = cw ? (cw.eclipse ? `<p style="color:#a8b0a9">He declared an eclipse (a planned rest week) for the Codex.</p>` :
    `<table style="width:100%;border-collapse:collapse">${(cw.seals || []).map((s: Any) => row(escH(s.n) + " seal", `${s.have}/${s.need} ${s.met ? "✓" : "✗"}`)).join("")}</table>`)
    : `<p style="color:#c2412e">The Codex wasn't opened at all this week.</p>`;
  const forfeit = st.forfeit
    ? owed
      ? `<div style="margin:18px 0;padding:14px;border-radius:12px;background:#3a1512;border:1px solid #c2412e"><b style="color:#ff8a76">Forfeit owed.</b> He missed ${rep.missed} day${rep.missed === 1 ? "" : "s"} (the line was ${st.threshold}). His promise: <b>${escH(st.forfeit)}</b>. Hold him to it.</div>`
      : `<div style="margin:18px 0;padding:14px;border-radius:12px;background:#13201d;border:1px solid #3f9a6e">Safe this week. The forfeit on the line was: <i>${escH(st.forfeit)}</i>.</div>`
    : "";
  return `<div style="background:#0a0f11;color:#eaeee9;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;padding:24px">
<div style="max-width:520px;margin:0 auto;background:#121a1b;border:1px solid #2a3433;border-radius:16px;padding:22px">
${preview ? `<p style="color:#f0dfb0;font-size:12px;margin:0 0 10px">PREVIEW: only you got this one.</p>` : ""}
<div style="font-family:Georgia,serif;color:#f0dfb0;font-size:13px;letter-spacing:.08em;text-transform:uppercase">Ascension Log · weekly report</div>
<h1 style="font-family:Georgia,serif;font-size:24px;margin:6px 0 2px">${name}'s week: ${rep.ok}/${rep.of} days kept</h1>
<div style="color:#a8b0a9;font-size:13px">${nice(rep.ws)} – ${nice(addDays(rep.ws, 6))}</div>
<table style="margin:16px 0;border-collapse:collapse"><tr>${squares}</tr></table>
${forfeit}
<h3 style="font-family:Georgia,serif;color:#f0dfb0;margin:18px 0 6px">Ascension Log</h3>
${aw ? `<table style="width:100%;border-collapse:collapse">${row("XP earned", String(aw.xp))}${row("Days fully cleared", String(aw.cleared))}${row("Low-energy (Floor) days", String(aw.floor))}${row("Weekly quests", `${aw.quests}/${aw.questsOf}`)}${row("Current streak", String(al?.streak ?? 0))}${row("Last opened", lastOpen)}</table>
${aw.questsLeft?.length ? `<p style="color:#a8b0a9;font-size:13px">Quests not finished: ${aw.questsLeft.map(escH).join(" · ")}</p>` : ""}` : `<p style="color:#c2412e">The Log wasn't opened at all this week. Last opened: ${lastOpen}.</p>`}
<h3 style="font-family:Georgia,serif;color:#f0dfb0;margin:18px 0 6px">Arjuun Codex</h3>
${seals}
${ascentHTML(cx)}
<p style="color:#7d877f;font-size:12px;margin-top:22px">You're getting this because ${name} asked you to hold him to his goals. Reply to this email to reach him directly. A day counts as kept when he logs at least 25 XP; paused days are planned breaks.</p>
</div></div>`;
}
async function weekly(uid: string, preview: boolean, ctx?: Any) {
  const { st, al, cx } = ctx || await state(uid);
  const L = local(st.tz, new Date());
  const ws = addDays(addDays(L.date, -L.dow), -7);   // the last full Sun–Sat week
  const rep = weekReport(al, cx, ws);
  const me = await emailOf(uid);
  const partners: string[] = (st.partners || []).filter(Boolean);
  const to = preview || !partners.length ? [me] : partners;
  const cc = !preview && partners.length && st.copyMe && me ? [me] : [];
  const subject = `${preview ? "[Preview] " : ""}${st.name || "Prudes"}'s week: ${rep.ok}/${rep.of} days kept${st.forfeit && rep.missed >= st.threshold ? " · forfeit owed" : ""}`;
  const r = await mail(to, cc, subject, reportHTML(st, rep, al, cx, preview), me || undefined);
  if (!preview) await push(uid, "al", {
    title: "Skullius", tag: "weekly",
    body: partners.length ? `Your weekly report just went to ${partners.length === 1 ? partners[0] : partners.length + " people"}: ${rep.ok}/${rep.of} days kept.` : `Week done: ${rep.ok}/${rep.of} days kept. Add an accountability partner to put something on the line.`,
  });
  return { slot: "weekly", ...r };
}
async function alarm(uid: string, st: Any, today: string) {
  const me = await emailOf(uid), name = escH(st.name || "Prudes");
  const html = `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;max-width:480px;padding:8px">
<p>Hi,</p><p>${name}'s Ascension Log shows nothing logged on <b>${nice(addDays(today, -2))}</b> or <b>${nice(addDays(today, -1))}</b>. He asked to be told on when he goes quiet for two days, so here we are.</p>
<p>A quick message asking how it's going is all it takes. Reply to this email to reach him.</p><p style="color:#777;font-size:12px">Sent by Skullius, his accountability system.</p></div>`;
  const r = await mail(st.partners, me ? [me] : [], `${st.name || "Prudes"} has gone quiet for 2 days`, html, me || undefined);
  await push(uid, "al", { title: "Skullius", tag: "alarm", body: "Two dark days. I told your accountability partner. Today's the day to come back." });
  return { slot: "alarm", ...r };
}

// ---------------- the 15-minute check ----------------
async function runUser(uid: string, now: Date) {
  const ctx = await state(uid);
  const { st, al, cx } = ctx;
  const L = local(st.tz, now), T = st.times, tone = st.tone, out: Any[] = [];
  const due = (t: string) => L.min >= hm(t) && L.min < hm(t) + WINDOW;
  // One-off reminders you set yourself ("nudge/reminders"): each fires at its times every day from `from`
  // to `until` until it is marked done. They ignore pauses and the nudges-off switch on purpose.
  for (const r of ctx.rem || []) {
    if (!r || r.done || !r.id || (r.from && L.date < r.from) || (r.until && L.date > r.until)) continue;
    for (const t of r.times || []) {
      if (due(t) && await claim(uid, L.date, `rem:${r.id}:${t}`)) {
        out.push({ slot: "rem:" + r.id, sent: await push(uid, "al", { title: r.title || "Reminder", tag: "rem-" + r.id, body: r.body || "" }) });
      }
    }
  }
  if (pausedOn(al, L.date)) return out;

  // Stakes run even when nudges are paused
  if (L.dow === 0 && due(T.weekly) && await claim(uid, L.date, "weekly")) out.push(await weekly(uid, false, ctx));
  const s1 = dayStatus(al, addDays(L.date, -1)), s2 = dayStatus(al, addDays(L.date, -2)), s3 = dayStatus(al, addDays(L.date, -3));
  if (st.alarm && al && (st.partners || []).length && due(T.morning) && s1 === "missed" && s2 === "missed" && s3 !== "missed" && await claim(uid, L.date, "alarm")) out.push(await alarm(uid, st, L.date));
  if (st.off) return out;

  const fresh = !!al && al.date === L.date;
  const xp = fresh ? al!.xpToday || 0 : 0, isCounted = fresh && !!al!.counted;
  const streak = al && (al.date === L.date || al.date === addDays(L.date, -1)) ? al.streak || 0 : 0;
  const v: Any = {
    list: fresh && al!.total ? `${al!.left} of ${al!.total} tasks` : "Today's list",
    next: fresh && al!.next?.[0] ? al!.next[0] : "one Floor task",
    streakTxt: streak > 0 ? `Your ${streak}-day streak is on the line.` : "No streak to protect yet, so start one tonight.",
  };
  const slots: [string, boolean][] = [["morning", xp === 0], ["midday", xp === 0], ["evening", !isCounted], ["last", !isCounted]];
  for (const [slot, need] of slots) {
    if (need && due(T[slot]) && await claim(uid, L.date, slot)) {
      const n = await push(uid, "al", { title: "Skullius", tag: slot, body: say(slot, tone, v, L.date) });
      out.push({ slot, sent: n });
    }
  }

  // The Codex: only when nothing went in today and a seal is behind (or it's been quiet for days)
  if (due(T.codex)) {
    const ws = addDays(L.date, -L.dow), cw = cx?.weeks?.[ws];
    const todayLogs = cx && cx.date === L.date ? cx.todayLogs || 0 : 0;
    const gap = cx?.lastLog ? daysBetween(cx.lastLog, L.date) : 99;
    let body = "";
    if (todayLogs === 0 && !(cw && cw.eclipse)) {
      if (!cw) body = say("codexCold", tone, {}, L.date);
      else if (gap >= 3 && gap < 99) body = say("codexGap", tone, { gap }, L.date);
      else {
        const behind = (cw.seals || []).filter((s: Any) => !s.met).sort((a: Any, b: Any) => (b.need - b.have) - (a.need - a.have))[0];
        if (behind) body = say("codex", tone, { seal: behind.n, have: behind.have, need: behind.need, daysLeft: L.dow === 6 ? "only today" : `${7 - L.dow} days` }, L.date);
      }
    }
    if (body && await claim(uid, L.date, "codex")) out.push({ slot: "codex", sent: await push(uid, "cx", { title: "Huginn & Muninn", tag: "codex", body }) });
  }
  return out;
}
async function runAll() {
  const now = new Date();
  const { data: a } = await db.from("push_subs").select("user_id");
  const { data: b } = await db.from("kv").select(OWNER).eq("k", "nudge/settings");
  const users = [...new Set([...(a || []).map((r: Any) => r.user_id), ...(b || []).map((r: Any) => r[OWNER])].filter(Boolean))];
  const results: Any = {};
  for (const u of users) { try { results[u] = await runUser(u, now); } catch (e: any) { results[u] = { error: String(e?.message || e) }; console.error(u, e); } }
  return { at: now.toISOString(), users: users.length, results };
}

// ---------------- the status line the iPhone Shortcuts read ----------------
async function statusText(key: string) {
  if (!key || key.length < 16) return null;
  const { data } = await db.from("kv").select(OWNER).eq("k", "nudge/settings").eq("v->>statusKey", key).limit(1);
  const uid = (data?.[0] as Any | undefined)?.[OWNER]; if (!uid) return null;
  const { st, al, cx } = await state(uid);
  const L = local(st.tz, new Date());
  if (pausedOn(al, L.date)) return "DONE. Paused today. Rest is part of the plan.";
  const fresh = !!al && al.date === L.date;
  const streak = al && (al.date === L.date || al.date === addDays(L.date, -1)) ? al.streak || 0 : 0;
  let log: string;
  if (fresh && al!.counted) log = `DONE. Log: ${al!.xpToday} XP today, counted. Streak ${streak}.${al!.left ? ` ${al!.left} task${al!.left === 1 ? "" : "s"} still open.` : ""}`;
  else if (fresh) log = `TODO. Log: ${al!.xpToday || 0} XP today, needs 25. ${al!.left} of ${al!.total} tasks open${al!.next?.[0] ? `. Next: ${al!.next[0]}` : ""}. ${streak ? `Streak ${streak} at risk.` : "No streak yet."}`;
  else log = `TODO. Log: not opened today. ${streak ? `Streak ${streak} at risk.` : "No streak yet."}`;
  const ws = addDays(L.date, -L.dow), cw = cx?.weeks?.[ws];
  const todayLogs = cx && cx.date === L.date ? cx.todayLogs || 0 : 0;
  let codex: string;
  if (!cw) codex = "Codex: not opened this week.";
  else if (cw.eclipse) codex = "Codex: eclipse week, resting.";
  else {
    const behind = (cw.seals || []).filter((x: Any) => !x.met).map((x: Any) => `${x.n} ${x.have}/${x.need}`);
    codex = `Codex: ${todayLogs ? todayLogs + " logged today" : "nothing today"}. ${behind.length ? "Behind: " + behind.join(", ") : "All seals met this week."}`;
  }
  return `${log}\n${codex}`;
}

// ---------------- entry point ----------------
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, "content-type": "application/json" } });
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    if (req.method === "GET") {
      const t = await statusText(new URL(req.url).searchParams.get("key") || "");
      return new Response(t ?? "Unknown status key. Copy the link again from ☁ › Nudges & stakes.", { status: t ? 200 : 404, headers: { ...CORS, "content-type": "text/plain; charset=utf-8" } });
    }
    const body = await req.json().catch(() => ({}));
    const secret = env("CRON_SECRET");
    if (secret && req.headers.get("x-cron-secret") === secret) return json(await runAll());
    const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    const { data } = await db.auth.getUser(token);
    const user = data?.user;
    if (!user) return json({ error: "Sign in to sync first." }, 401);
    if (body.action === "test") {
      const { st } = await state(user.id), app = body.app === "cx" ? "cx" : "al";
      const sent = await push(user.id, app, { title: app === "cx" ? "Huginn & Muninn" : "Skullius", tag: "test", body: say("test", st.tone, {}, String(Date.now())) });
      return json({ sent });
    }
    if (body.action === "weekly-preview") return json(await weekly(user.id, true));
    return json({ error: "Unknown action" }, 400);
  } catch (e: any) {
    console.error(e);
    return json({ error: String(e?.message || e) }, 500);
  }
});

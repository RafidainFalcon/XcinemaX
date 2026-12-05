const admin = require("firebase-admin");

function init() {
  if (!admin.apps.length) {
    const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || "null");
    if (!sa) throw new Error("FIREBASE_SERVICE_ACCOUNT is not set");
    admin.initializeApp({ credential: admin.credential.cert(sa), databaseURL: process.env.FIREBASE_DB_URL || "https://xwatch-546f6-default-rtdb.firebaseio.com" });
  }
  return admin;
}




const ADMIN_EMAIL = "hrh30956@gmail.com";
// perm: "owner" (only the owner), or a permission name ("stats","users","reports","economy")
async function adminUser(req, perm) {
  const h = req.headers.authorization || "";
  const t = h.startsWith("Bearer ") ? h.slice(7) : "";
  if (!t) return null;
  const dec = await init().auth().verifyIdToken(t);
  if (dec.email === ADMIN_EMAIL) return dec.uid;
  if (perm === "owner") return null;
  const m = (await init().database().ref(`admins/${dec.uid}`).get()).val();
  if (m && Array.isArray(m.perms) && m.perms.includes(perm)) return dec.uid;
  return null;
}
async function audit(db, by, action, uid, extra) {
  await db.ref("audit").push({ by, action, uid: uid || null, ...(extra || {}), at: admin.database.ServerValue.TIMESTAMP });
}
// Counters per day (server-only) + owner alerts
const today = () => new Date().toISOString().slice(0, 10);
async function bump(db, type, n = 1) {
  await db.ref(`stats/events/${today()}/${type}`).transaction(v => (v || 0) + n);
}
async function alertOwner(db, text) {
  const owner = (await db.ref("site/ownerUid").get()).val();
  if (!owner) return;
  await db.ref(`notifs/${owner}`).push({ ty: "sys", t: "🚨 " + text, from: owner, fn: "XWatch", at: admin.database.ServerValue.TIMESTAMP, read: false });
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ ok: false });
  try {
    const body = req.body || {};
    const action = body.action;
    const OWNER_ONLY = ["broadcast","audit","mods_list","mods_set"];
    const need = OWNER_ONLY.includes(action) ? "owner" : ["grant","setvip","reset_daily"].includes(action) ? "economy"
               : action === "close_report" || action === "list_reports" ? "reports"
               : action === "log" ? "users" : "users";
    const adminUid = await adminUser(req, need);
    if (!adminUid) return res.status(403).json({ ok: false, msg: "ليس لديك صلاحية" });
    const db = init().database();
    const { uid, amount, level, note, hours, reason, text, rid } = body;

    if (action === "broadcast") {
      const text = String(body.text || "").trim().slice(0, 300);
      if (!text) return res.json({ ok: false, msg: "اكتب نص الإشعار" });
      const users = Object.keys((await db.ref("users").get()).val() || {});
      const at = admin.database.ServerValue.TIMESTAMP;
      for (let i = 0; i < users.length; i += 50) {
        await Promise.all(users.slice(i, i + 50).map(u =>
          db.ref(`notifs/${u}`).push({ ty: "sys", t: text, from: adminUid, fn: "XWatch", at, read: false })));
      }
      await audit(db, adminUid, "broadcast", null, { count: users.length, text: text.slice(0, 80) });
      return res.json({ ok: true, sent: users.length });
    }
    if (action === "audit") {
      const rows = (await db.ref("audit").limitToLast(100).get()).val() || {};
      return res.json({ ok: true, rows: Object.values(rows).sort((a, b) => (b.at || 0) - (a.at || 0)) });
    }
    if (action === "mods_list") {
      const v = (await db.ref("admins").get()).val() || {};
      return res.json({ ok: true, rows: Object.keys(v).map(k => ({ uid: k, ...v[k] })) });
    }
    if (action === "mods_set") {
      const MP = ["stats", "users", "reports", "economy"];
      const mu = body.uid;
      if (!mu || typeof mu !== "string" || mu.length > 128) return res.json({ ok: false, msg: "معرّف غير صالح" });
      const list = (Array.isArray(body.perms) ? body.perms : []).filter(p => MP.includes(p));
      if (!list.length) await db.ref(`admins/${mu}`).remove();
      else await db.ref(`admins/${mu}`).set({ perms: list, by: adminUid, at: admin.database.ServerValue.TIMESTAMP });
      await audit(db, adminUid, list.length ? "mod_set" : "mod_remove", mu, { perms: list.join(",") });
      return res.json({ ok: true });
    }

    if (action === "log") { await audit(db, adminUid, String(text || "").slice(0, 120), null, {}); return res.json({ ok: true }); }
    if (action === "list_reports") {
      const rp = (await db.ref("reports").get()).val() || {};
      return res.json({ ok: true, rows: Object.keys(rp).map(k => ({ id: k, ...rp[k] })).sort((a, b) => (b.at || 0) - (a.at || 0)) });
    }
    if (action === "close_report") {
      if (!rid || typeof rid !== "string") return res.json({ ok: false, msg: "بلاغ غير صالح" });
      await db.ref(`reports/${rid}`).remove();
      await audit(db, adminUid, "close_report", null, { rid });
      return res.json({ ok: true });
    }
    if (!uid || typeof uid !== "string" || uid.length > 128) return res.json({ ok: false, msg: "معرّف مستخدم غير صالح" });

    if (action === "info") {
      const [coins, logs, tg, bn] = await Promise.all([
        db.ref(`coins/${uid}`).get(), db.ref(`coinLog/${uid}`).limitToLast(20).get(),
        db.ref(`tgLinks/${uid}`).get(), db.ref(`banned/${uid}`).get()
      ]);
      const l = logs.val() || {};
      return res.json({ ok: true, coins: coins.val() || {}, tg: tg.val() || null, ban: bn.val() ?? null,
        logs: Object.values(l).sort((a, b) => (b.at || 0) - (a.at || 0)) });
    }
    if (action === "grant") {
      const n = Math.trunc(Number(amount));
      if (!Number.isFinite(n) || n === 0 || Math.abs(n) > 1000000) return res.json({ ok: false, msg: "مبلغ غير صالح" });
      const out = await db.ref(`coins/${uid}`).transaction(cur => {
        cur = cur || { bal: 0 };
        if ((cur.bal || 0) + n < 0) return;
        cur.bal = (cur.bal || 0) + n; return cur;
      });
      if (!out.committed) return res.json({ ok: false, msg: "الرصيد لا يكفي للخصم" });
      await db.ref(`coinLog/${uid}`).push({ type: "admin", amount: n, by: adminUid, note: String(note || "").slice(0, 120), at: admin.database.ServerValue.TIMESTAMP });
      await audit(db, adminUid, "grant", uid, { amount: n });
      return res.json({ ok: true, bal: out.snapshot.val().bal });
    }
    if (action === "setvip") {
      const l = Math.trunc(Number(level));
      if (!(l >= 0 && l <= 12)) return res.json({ ok: false, msg: "رتبة غير صالحة" });
      await db.ref(`coins/${uid}/vip`).set(l);
      await audit(db, adminUid, "setvip", uid, { level: l });
      return res.json({ ok: true, vip: l });
    }
    if (action === "reset_daily") {
      await db.ref(`coins/${uid}`).update({ dailyAt: 0, spinDay: null });
      await audit(db, adminUid, "reset_daily", uid);
      return res.json({ ok: true });
    }
    if (action === "ban") {
      const h = Number(hours);
      if (!(h >= 0)) return res.json({ ok: false, msg: "مدة غير صالحة" });
      const until = h === 0 ? 0 : Date.now() + h * 3600 * 1000;
      await db.ref(`banned/${uid}`).set(until);
      await db.ref(`bans/${uid}`).set({ until, reason: String(reason || "").slice(0, 160), at: admin.database.ServerValue.TIMESTAMP, by: adminUid });
      await audit(db, adminUid, "ban", uid, { hours: h, reason: String(reason || "").slice(0, 160) });
      return res.json({ ok: true });
    }
    if (action === "unban") {
      await db.ref(`banned/${uid}`).remove(); await db.ref(`bans/${uid}`).remove();
      await audit(db, adminUid, "unban", uid);
      return res.json({ ok: true });
    }
    return res.json({ ok: false, msg: "إجراء غير معروف" });
  } catch (e) { console.error(e); res.status(500).json({ ok: false, msg: "خطأ في السيرفر" }); }
};

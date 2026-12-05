const admin = require("firebase-admin");
function init() {
  if (!admin.apps.length) {
    const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || "null");
    if (!sa) throw new Error("FIREBASE_SERVICE_ACCOUNT is not set");
    admin.initializeApp({ credential: admin.credential.cert(sa), databaseURL: process.env.FIREBASE_DB_URL || "https://xwatch-546f6-default-rtdb.firebaseio.com" });
  }
  return admin;
}
async function authUser(req) {
  const h = req.headers.authorization || "";
  const t = h.startsWith("Bearer ") ? h.slice(7) : "";
  if (!t) return null;
  return (await init().auth().verifyIdToken(t)).uid;
}
async function logCoin(db, uid, data) {
  await db.ref(`coinLog/${uid}`).push({ ...data, at: admin.database.ServerValue.TIMESTAMP });
}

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
    const uid = await authUser(req);
    if (!uid) return res.status(401).json({ ok: false, msg: "سجّل دخولك" });
    const db = init().database();
    const out = await db.ref(`coins/${uid}`).transaction(cur => {
      cur = cur || { bal: 0 };
      if (cur.welcomed) return;
      cur.welcomed = true; cur.bal = (cur.bal || 0) + 100; return cur;
    });
    if (out.committed) {
      await logCoin(db, uid, { type: "welcome", amount: 100 });
      await bump(db, "signup");
      const th = Number((await db.ref("site/config/alerts/signupsPerDay").get()).val()) || 0;
      if (th) {
        const n = Number((await db.ref(`stats/events/${today()}/signup`).get()).val()) || 0;
        const done = (await db.ref(`stats/alerted/${today()}/signup`).get()).val();
        if (n >= th && !done) { await db.ref(`stats/alerted/${today()}/signup`).set(true); await alertOwner(db, `وصل عدد التسجيلات اليوم إلى ${n}`); }
      }
    }
    res.json({ ok: true, granted: out.committed, bal: out.snapshot.val()?.bal || 0 });
  } catch (e) { console.error(e); res.status(500).json({ ok: false, msg: "خطأ في السيرفر" }); }
};

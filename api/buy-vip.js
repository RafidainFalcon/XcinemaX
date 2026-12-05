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


const VIP_PRICE_DEFAULT = [0, 1000, 2500, 5000, 9000, 15000, 25000, 40000, 65000, 100000, 160000, 250000];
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
    const level = Number((req.body || {}).level);
    if (!Number.isInteger(level) || level < 1 || level > 12) return res.json({ ok: false, msg: "رتبة غير صالحة" });
    const db = init().database();
    const cfg = (await db.ref("site/config/vipPrices").get()).val();
    const P = (Array.isArray(cfg) && Number(cfg[level]) > 0) ? Number(cfg[level]) : VIP_PRICE_DEFAULT[level];
    const out = await db.ref(`coins/${uid}`).transaction(cur => {
      cur = cur || { bal: 0 };
      if ((cur.vip || 0) !== level - 1) return;          // only the next rank can be bought
      if ((cur.bal || 0) < P) return;      // not enough coins
      cur.bal -= P;
      cur.vip = level;
      return cur;
    });
    if (!out.committed) {
      const v = out.snapshot.val() || {};
      if ((v.vip || 0) >= level) return res.json({ ok: false, msg: "أنت بهذي الرتبة أو أعلى" });
      if ((v.vip || 0) !== level - 1) return res.json({ ok: false, msg: "اشترِ الرتبة السابقة أولاً" });
      return res.json({ ok: false, msg: "رصيدك غير كافٍ" });
    }
    await db.ref(`coinLog/${uid}`).push({ type: "vip", amount: -P, level, at: admin.database.ServerValue.TIMESTAMP });
    await bump(db, "vip");
    if (level === 12) await alertOwner(db, "مستخدم اشترى VIP 12 (أعلى رتبة)");
    res.json({ ok: true, level, bal: out.snapshot.val().bal });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false, msg: "خطأ في السيرفر" });
  }
};

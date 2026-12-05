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
const crypto = require("crypto");
const PRIZES = [{ v: 50, w: 25 }, { v: 100, w: 20 }, { v: 200, w: 15 }, { v: 500, w: 12 }, { v: 1000, w: 10 }, { v: 2000, w: 7 }, { v: 5000, w: 6 }, { v: 10000, w: 5 }];
function pickIndex() {
  const r = crypto.randomInt(0, 100);
  let acc = 0;
  for (let i = 0; i < PRIZES.length; i++) { acc += PRIZES[i].w; if (r < acc) return i; }
  return PRIZES.length - 1;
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
    const today = new Date().toISOString().slice(0, 10);
    const idx = pickIndex();
    const prize = PRIZES[idx].v;
    const out = await db.ref(`coins/${uid}`).transaction(cur => {
      cur = cur || { bal: 0 };
      if (cur.spinDay === today) return;
      cur.spinDay = today; cur.bal = (cur.bal || 0) + prize; return cur;
    });
    if (!out.committed) return res.json({ ok: false, msg: "تقدر تلف العجلة مرة وحدة باليوم" });
    await logCoin(db, uid, { type: "spin", amount: prize });
    await bump(db, "spin");
    if (prize >= 10000) await alertOwner(db, "ربح مستخدم الجائزة الكبرى 10,000 XCoin");
    res.json({ ok: true, idx, v: prize, bal: out.snapshot.val()?.bal || 0 });
  } catch (e) { console.error(e); res.status(500).json({ ok: false, msg: "خطأ في السيرفر" }); }
};

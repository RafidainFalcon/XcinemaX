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

const DAY = 24 * 60 * 60 * 1000;
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ ok: false });
  try {
    const uid = await authUser(req);
    if (!uid) return res.status(401).json({ ok: false, msg: "سجّل دخولك" });
    const db = init().database();
    const out = await db.ref(`coins/${uid}`).transaction(cur => {
      cur = cur || { bal: 0 };
      if (Date.now() - (cur.dailyAt || 0) < DAY) return;
      cur.dailyAt = Date.now(); cur.bal = (cur.bal || 0) + 100; return cur;
    });
    if (out.committed) await logCoin(db, uid, { type: "daily", amount: 100 });
    const v = out.snapshot.val() || {};
    res.json({ ok: true, granted: out.committed, bal: v.bal || 0, nextIn: Math.max(0, (v.dailyAt || 0) + DAY - Date.now()) });
  } catch (e) { console.error(e); res.status(500).json({ ok: false, msg: "خطأ في السيرفر" }); }
};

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

// Claims a coin button from the admin popup. The amount is read from the database, never from the client.
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ ok: false });
  try {
    const uid = await authUser(req);
    if (!uid) return res.status(401).json({ ok: false, msg: "سجّل دخولك" });
    const db = init().database();
    const popup = (await db.ref("site/popup").get()).val();
    if (!popup || !popup.version) return res.json({ ok: false, msg: "لا توجد هدية حالياً" });
    const i = Number((req.body || {}).i);
    const btn = (popup.buttons || [])[i];
    if (!btn || btn.type !== "coins" || !(Number(btn.amount) > 0))
      return res.json({ ok: false, msg: "زر غير صالح" });
    const key = String(popup.version).replace(/[.#$\[\]\/]/g, "_");
    const out = await db.ref(`coins/${uid}`).transaction(cur => {
      cur = cur || { bal: 0 };
      cur.popups = cur.popups || {};
      if (cur.popups[key]) return;                    // abort: already claimed this version
      cur.popups[key] = true;
      cur.bal = (cur.bal || 0) + Number(btn.amount);
      return cur;
    });
    if (!out.committed) return res.json({ ok: false, msg: "استلمت هذي الهدية قبل" });
    await db.ref(`coinLog/${uid}`).push({ type: "popup", amount: Number(btn.amount), at: admin.database.ServerValue.TIMESTAMP });
    res.json({ ok: true, amount: Number(btn.amount), bal: out.snapshot.val()?.bal || 0 });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false, msg: "خطأ في السيرفر" });
  }
};

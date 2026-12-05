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
    if (!(await adminUser(req, "owner"))) return res.status(403).json({ ok: false, msg: "للإدارة فقط" });
    const rows = (await init().database().ref("audit").limitToLast(100).get()).val() || {};
    res.json({ ok: true, rows: Object.values(rows).sort((a, b) => (b.at || 0) - (a.at || 0)) });
  } catch (e) { console.error(e); res.status(500).json({ ok: false, msg: "خطأ في السيرفر" }); }
};

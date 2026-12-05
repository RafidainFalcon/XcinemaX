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

const crypto = require("crypto");
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ ok: false });
  try {
    const uid = await authUser(req);
    if (!uid) return res.status(401).json({ ok: false, msg: "سجّل دخولك أولاً" });
    const bot = (process.env.TELEGRAM_BOT_USERNAME || "").replace(/^@/, "");
    if (!bot) return res.status(500).json({ ok: false, msg: "إعدادات تيليجرام ناقصة" });
    const code = crypto.randomBytes(9).toString("base64url");   // 12 safe chars for the /start parameter
    await init().database().ref(`tgCodes/${code}`).set({ uid, at: Date.now() });
    res.json({ ok: true, url: `https://t.me/${bot}?start=${code}` });
  } catch (e) { console.error(e); res.status(500).json({ ok: false, msg: "خطأ في السيرفر" }); }
};

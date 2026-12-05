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

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  if (req.headers["x-telegram-bot-api-secret-token"] !== process.env.TELEGRAM_WEBHOOK_SECRET) return res.status(403).end();
  const msg = (req.body || {}).message;
  if (!msg || !msg.text || !msg.from) return res.json({ ok: true });
  const m = msg.text.match(/^\/start(?:@\w+)?\s+([A-Za-z0-9_-]{6,64})$/);
  if (!m) return res.json({ ok: true });
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const reply = t => fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: msg.chat.id, text: t })
  }).catch(() => {});
  try {
    const db = init().database();
    const code = m[1];
    const snap = (await db.ref(`tgCodes/${code}`).get()).val();
    if (!snap || Date.now() - snap.at > 24 * 60 * 60 * 1000) {
      await reply("❌ الرابط منتهي. ارجع للموقع واضغط زر الربط من جديد.");
      return res.json({ ok: true });
    }
    const tgId = String(msg.from.id);
    const bind = await db.ref(`tgIds/${tgId}`).transaction(cur => (cur === null ? snap.uid : cur));
    if (bind.snapshot.val() !== snap.uid) {
      await reply("⚠️ حساب تيليجرام هذا مربوط بحساب ثاني في XWatch.");
      return res.json({ ok: true });
    }
    await db.ref(`tgLinks/${snap.uid}`).set({ id: tgId, username: msg.from.username || null, at: Date.now() });
    await db.ref(`tgCodes/${code}`).remove();
    await reply("✅ تم ربط حسابك. ارجع للموقع واضغط \"تحقق واستلم\".");
    res.json({ ok: true });
  } catch (e) { console.error(e); res.json({ ok: true }); }
};

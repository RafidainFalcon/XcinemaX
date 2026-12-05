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

async function isMember(token, chat, userId) {
  const r = await fetch(`https://api.telegram.org/bot${token}/getChatMember?chat_id=${encodeURIComponent(chat)}&user_id=${userId}`);
  const j = await r.json();
  if (!j.ok) return { ok: false, err: j.description };
  return { ok: true, joined: ["member", "administrator", "creator"].includes(j.result.status) };
}
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ ok: false });
  try {
    const uid = await authUser(req);
    if (!uid) return res.status(401).json({ ok: false, msg: "سجّل دخولك أولاً" });
    const token = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHANNEL;
    if (!token || !chat) return res.status(500).json({ ok: false, msg: "إعدادات تيليجرام ناقصة" });
    const db = init().database();
    const link = (await db.ref(`tgLinks/${uid}`).get()).val();
    if (!link) return res.json({ ok: true, granted: false, msg: "افتح البوت أولاً واربط حسابك" });
    if ((await db.ref(`coins/${uid}/tgReward`).get()).val()) return res.json({ ok: true, granted: false, msg: "استلمت هذي المكافأة قبل" });
    const m = await isMember(token, chat, link.id);
    if (!m.ok) return res.status(502).json({ ok: false, msg: "تعذر التحقق من القناة: " + m.err });
    if (!m.joined) return res.json({ ok: true, granted: false, msg: "ما لقينا انضمامك للقناة. انضم ثم اضغط مرة ثانية" });
    const out = await db.ref(`coins/${uid}`).transaction(cur => {
      cur = cur || { bal: 0 };
      if (cur.tgReward) return;
      cur.tgReward = true; cur.bal = (cur.bal || 0) + 50; return cur;
    });
    if (out.committed) await db.ref(`coinLog/${uid}`).push({ type: "telegram", amount: 50, at: admin.database.ServerValue.TIMESTAMP });
    res.json({ ok: true, granted: out.committed, msg: out.committed ? "🎉 حصلت 50 XCoin لانضمامك للقناة" : "استلمت هذي المكافأة قبل" });
  } catch (e) { console.error(e); res.status(500).json({ ok: false, msg: "خطأ في السيرفر" }); }
};

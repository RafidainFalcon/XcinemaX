const admin = require("firebase-admin");
const DAY = 24 * 60 * 60 * 1000;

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

// Day k of the 7-day cycle gives 100 + 50*(k-1) coins. Day 7 also grants VIP 1.
const rewardFor = (d, base) => base + 50 * (d - 1);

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
    const now = Date.now();
    const base = Number((await db.ref("site/config/dailyBase").get()).val()) || 100;
    const out = await db.ref(`coins/${uid}`).transaction(cur => {
      cur = cur || { bal: 0 };
      const last = cur.dailyAt || 0;
      if (now - last < DAY) return;                       // abort: already claimed in the last 24h
      const continues = last > 0 && now - last < 2 * DAY; // claimed yesterday -> streak continues
      cur.streak = continues ? ((cur.streak || 0) % 7) + 1 : 1;
      const reward = rewardFor(cur.streak, base);
      cur.dailyAt = now;
      cur.bal = (cur.bal || 0) + reward;
      if (cur.streak === 7) cur.vip = Math.max(cur.vip || 0, 1);
      cur.lastReward = reward;
      return cur;
    });
    const v = out.snapshot.val() || {};
    if (out.committed) {
      await bump(db, "daily");
      await db.ref("stats/daily/" + new Date().toISOString().slice(0, 10)).transaction(n => (n || 0) + 1);
      await db.ref(`coinLog/${uid}`).push({ type: "daily", amount: v.lastReward, day: v.streak, at: admin.database.ServerValue.TIMESTAMP });
    }
    res.json({
      ok: true,
      granted: out.committed,
      day: v.streak || 1,
      reward: v.lastReward || 0,
      vip: v.vip || 0,
      bal: v.bal || 0,
      nextIn: Math.max(0, (v.dailyAt || 0) + DAY - now)
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false, msg: "خطأ في السيرفر" });
  }
};

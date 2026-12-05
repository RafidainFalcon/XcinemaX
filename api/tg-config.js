// Public: only a clean bot username (never the token). Strips a leading @ and validates the format.
module.exports = async (req, res) => {
  let u = (process.env.TELEGRAM_BOT_USERNAME || "").trim().replace(/^@/, "");
  if (!/^[A-Za-z0-9_]{5,32}$/.test(u)) u = null;
  res.json({ username: u });
};

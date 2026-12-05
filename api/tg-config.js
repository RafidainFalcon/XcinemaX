module.exports = async (req, res) => {
  res.json({ username: process.env.TELEGRAM_BOT_USERNAME || null });
};

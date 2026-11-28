require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { reply } = require('./chat');

const app = express();
const origins = (process.env.CLIENT_URL || '').split(',').map((s) => s.trim()).filter(Boolean);
app.use(cors({ origin: origins.length ? origins : true }));
app.use(express.json({ limit: '20kb' }));

const Message = mongoose.models.Message || mongoose.model('Message',
  new mongoose.Schema({ name: String, email: String, message: String }, { timestamps: true }));

let connecting;
async function db() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI missing');
  if (!connecting) connecting = mongoose.connect(process.env.MONGODB_URI);
  await connecting;
}

app.get('/', (_, res) => res.json({ ok: true, service: 'Armeen portfolio API' }));
app.get('/api/health', (_, res) => res.json({ ok: true }));

app.post('/api/contact', async (req, res) => {
  const { name, email, message } = req.body || {};
  const okEmail = typeof email === 'string' && /^\S+@\S+\.\S+$/.test(email);
  if (!name || !okEmail || !message || message.length > 2000)
    return res.status(400).json({ ok: false, error: 'Please fill all fields correctly.' });
  try {
    await db();
    await Message.create({ name: String(name).slice(0, 100), email, message });
    res.json({ ok: true });
  } catch (e) {
    console.error(e.message);
    res.status(500).json({ ok: false, error: 'Could not save message right now.' });
  }
});

app.post('/api/chat', async (req, res) => {
  try { res.json({ reply: await reply(req.body && req.body.messages) }); }
  catch (e) { console.error(e.message); res.json({ reply: 'Something went wrong, please try again or email armeenashraf805@gmail.com.' }); }
});

module.exports = app;
if (require.main === module) {
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`API running on http://localhost:${port}`));
}

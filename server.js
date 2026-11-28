
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { reply } = require('./chat');

const app = express();

// CORS configuration
const allowedOrigins = [
  'https://portfolio-frontend-mu-lake.vercel.app'
];

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('Not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 204
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json({ limit: '20kb' }));

// MongoDB connection
const Message = mongoose.models.Message || mongoose.model(
  'Message',
  new mongoose.Schema(
    {
      name: String,
      email: String,
      message: String
    },
    { timestamps: true }
  )
);

let connecting;

async function db() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI missing');
  }

  if (!connecting) {
    connecting = mongoose.connect(process.env.MONGODB_URI).catch((error) => {
      connecting = null;
      throw error;
    });
  }

  await connecting;
}

// Health routes
app.get('/', (req, res) => {
  res.json({
    ok: true,
    service: 'Armeen Portfolio API'
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    message: 'Backend is running successfully'
  });
});

// Contact API
app.post('/api/contact', async (req, res) => {
  const { name, email, message } = req.body || {};

  const validEmail =
    typeof email === 'string' &&
    /^\S+@\S+\.\S+$/.test(email);

  if (
    typeof name !== 'string' ||
    !name.trim() ||
    !validEmail ||
    typeof message !== 'string' ||
    !message.trim() ||
    message.length > 2000
  ) {
    return res.status(400).json({
      ok: false,
      error: 'Please fill all fields correctly.'
    });
  }

  try {
    await db();

    await Message.create({
      name: name.trim().slice(0, 100),
      email: email.trim(),
      message: message.trim()
    });

    return res.json({
      ok: true,
      message: 'Your message was sent successfully.'
    });
  } catch (error) {
    console.error('Contact API Error:', error.message);

    return res.status(500).json({
      ok: false,
      error: 'Could not save message right now.'
    });
  }
});

// Chatbot API
app.post('/api/chat', async (req, res) => {
  try {
    const messages = req.body?.messages;

    const chatReply = await reply(messages);

    return res.json({
      reply: chatReply
    });
  } catch (error) {
    console.error('Chat API Error:', error.message);

    return res.status(500).json({
      reply: 'Something went wrong. Please try again or email armeenashraf805@gmail.com.'
    });
  }
});

// Export for Vercel
module.exports = app;

// Local development
if (require.main === module) {
  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`API running on http://localhost:${PORT}`);
  });
}

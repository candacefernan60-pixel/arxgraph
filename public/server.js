// server.js
const express = require('express');
const cors = require('cors');
const { PublicKey } = require('@solana/web3.js');
const nacl = require('tweetnacl');

const app = express();
app.use(cors());
app.use(express.json());

// در حافظه نگه می‌داریم برای تست محلی
const challenges = new Map(); // challengeId -> { challenge, expiresAt }
const users = new Map(); // publicKey -> { username, createdAt }

// ساخت چالنج ساده
app.post('/auth/phantom-challenge', (req, res) => {
  try {
    const { publicKey } = req.body;
    if (!publicKey) return res.status(400).json({ error: 'publicKey required' });

    const challengeId = Date.now().toString(36) + Math.random().toString(36).slice(2,8);
    const challenge = `Sign this message to authenticate. id:${challengeId} time:${Date.now()}`;
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes

    challenges.set(challengeId, { challenge, expiresAt, publicKey });
    return res.json({ challengeId, challenge });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server error' });
  }
});

app.post('/auth/phantom-verify', (req, res) => {
  try {
    const { publicKey, username, signature, challengeId } = req.body;
    if (!publicKey || !signature || !challengeId || !username) return res.status(400).json({ error: 'missing fields' });

    const entry = challenges.get(challengeId);
    if (!entry) return res.status(400).json({ error: 'invalid challengeId' });
    if (Date.now() > entry.expiresAt) {
      challenges.delete(challengeId);
      return res.status(400).json({ error: 'challenge expired' });
    }
    if (entry.publicKey !== publicKey) return res.status(400).json({ error: 'publicKey mismatch' });

    const msg = new TextEncoder().encode(entry.challenge);
    const sig = Uint8Array.from(signature); // expecting array of numbers
    const pkBytes = new PublicKey(publicKey).toBytes();

    const ok = nacl.sign.detached.verify(msg, sig, pkBytes);
    if (!ok) return res.status(400).json({ error: 'invalid signature' });

    // verified -> create or get user
    if (!users.has(publicKey)) {
      users.set(publicKey, { username, createdAt: Date.now() });
    }

    // issue a fake access token (برای تست)
    const token = `test-token-${publicKey}-${Date.now()}`;
    challenges.delete(challengeId);

    return res.json({ access_token: token, token_type: 'Bearer' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server error' });
  }
});

// optional: login normal (username/password) dummy endpoint
app.post('/auth/login', (req, res) => {
  // در تست محلی همیشه لاگین موفق برمی‌گرداند
  const token = `local-token-${Date.now()}`;
  res.json({ access_token: token, token_type: 'Bearer' });
});

app.listen(3001, () => console.log('Auth backend listening on http://localhost:3001'));

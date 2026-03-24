const express = require('express');
const path = require('path');
const { MongoClient } = require('mongodb');
const app = express();

app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// ── MongoDB Connection ──
const MONGO_URI = process.env.MONGODB_URI || '';
const DB_NAME = 'orphan_prosperity';
const COLLECTION = 'appdata';

let mongoClient = null;
let collection = null;

async function connectMongo() {
  if (!MONGO_URI) {
    console.warn('⚠️  MONGODB_URI not set! Data will NOT be saved permanently.');
    return false;
  }
  try {
    mongoClient = new MongoClient(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    await mongoClient.connect();
    const db = mongoClient.db(DB_NAME);
    collection = db.collection(COLLECTION);
    await collection.createIndex({ key: 1 }, { unique: true });
    console.log('✅ MongoDB connected successfully');
    return true;
  } catch (e) {
    console.error('❌ MongoDB connection failed:', e.message);
    return false;
  }
}

async function dbGet(key) {
  if (!collection) return null;
  const doc = await collection.findOne({ key });
  return doc ? doc.value : null;
}

async function dbSet(key, value) {
  if (!collection) return false;
  await collection.updateOne(
    { key },
    { $set: { key, value, updatedAt: new Date().toISOString() } },
    { upsert: true }
  );
  return true;
}

// ── In-memory cache ──
let dbCache = null;
let logoCache = null;
let lastSaved = null;

// ── API: GET database ──
app.get('/api/db', async (req, res) => {
  try {
    if (collection && dbCache === null) {
      dbCache = await dbGet('mainDB');
    }
    res.json({ ok: true, data: dbCache, lastSaved });
  } catch (e) {
    res.json({ ok: true, data: dbCache, lastSaved });
  }
});

// ── API: POST (save) database ──
app.post('/api/db', async (req, res) => {
  try {
    dbCache = req.body.data;
    lastSaved = new Date().toISOString();
    dbSet('mainDB', dbCache).catch(e => console.error('MongoDB write error:', e.message));
    res.json({ ok: true, lastSaved });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

// ── API: GET logo ──
app.get('/api/logo', async (req, res) => {
  try {
    if (collection && logoCache === null) {
      logoCache = await dbGet('logo') || '';
    }
    res.json({ ok: true, logo: logoCache || '' });
  } catch (e) {
    res.json({ ok: true, logo: logoCache || '' });
  }
});

// ── API: POST logo ──
app.post('/api/logo', async (req, res) => {
  try {
    logoCache = req.body.logo || '';
    dbSet('logo', logoCache).catch(e => console.error('Logo write error:', e.message));
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

// ── API: Health check ──
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    lastSaved,
    mongoConnected: !!collection,
    records: dbCache ? Object.keys(dbCache).length : 0
  });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;

connectMongo().then(() => {
  if (collection) {
    Promise.all([dbGet('mainDB'), dbGet('logo')]).then(([db, logo]) => {
      if (db) { dbCache = db; console.log('📦 Data loaded from MongoDB'); }
      if (logo) { logoCache = logo; }
    }).catch(e => console.error('Preload error:', e.message));
  }
  app.listen(PORT, () => {
    console.log(`🚀 Orphan Prosperity running on port ${PORT}`);
    console.log(`🗄️  Storage: ${collection ? 'MongoDB Atlas (PERSISTENT)' : '⚠️ IN-MEMORY ONLY (set MONGODB_URI!)'}`);
  });
});

import express    from 'express';
import cors       from 'cors';
import dotenv     from 'dotenv';
import authRouter     from './routes/auth.js';
import productsRouter from './routes/products.js';
import ordersRouter   from './routes/orders.js';
import contactRouter  from './routes/contact.js';
import usersRouter    from './routes/users.js';

dotenv.config();

const app  = express();
const PORT = process.env.PORT || 3000;

// ── CORS ─────────────────────────────────────────────
// In production, replace '*' with your exact frontend domain
// e.g. 'https://printforge.netlify.app'
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// ── PARSERS ──────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // for login form-urlencoded

// ── HEALTH CHECK ─────────────────────────────────────
app.get('/', (_req, res) => {
  res.json({ status: 'ok', service: 'PrintForge API', version: '1.0.0' });
});

// ── ROUTES ───────────────────────────────────────────
app.use('/api/auth',     authRouter);
app.use('/api/products', productsRouter);
app.use('/api/orders',   ordersRouter);
app.use('/api/contact',  contactRouter);
app.use('/api/users',    usersRouter);

// ── 404 ──────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ detail: 'Route not found.' }));

// ── GLOBAL ERROR ─────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('API Error:', err.message || err);
  res.status(err.status || 500).json({ detail: err.message || 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`\n🚀  PrintForge API running on http://localhost:${PORT}`);
  console.log(`📦  Routes: /api/auth  /api/products  /api/orders  /api/contact  /api/users\n`);
});

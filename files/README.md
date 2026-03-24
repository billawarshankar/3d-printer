# PrintForge — Complete 3D Printing E-Commerce Website

A full-stack 3D printing store with customer storefront + admin dashboard.

---

## Project Structure

```
printforge/
├── frontend/
│   ├── store.html        ← Customer storefront
│   └── admin.html        ← Admin dashboard
├── backend/
│   ├── src/
│   │   ├── index.js      ← Express server entry point
│   │   ├── supabase.js   ← Supabase client
│   │   ├── middleware/
│   │   │   └── auth.js   ← JWT auth + admin check
│   │   └── routes/
│   │       ├── auth.js      ← Register + Login
│   │       ├── products.js  ← Public read + admin CRUD
│   │       ├── orders.js    ← Place order + admin manage
│   │       ├── contact.js   ← Custom requests
│   │       └── users.js     ← Admin customer list
│   ├── package.json
│   └── .env.example
└── database/
    └── schema.sql        ← Run this in Supabase SQL Editor
```

---

## API Routes

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | /api/products | — | List products (optional ?category=) |
| POST | /api/products | Admin | Add product |
| PUT | /api/products/:id | Admin | Edit product |
| DELETE | /api/products/:id | Admin | Delete product |
| POST | /api/auth/register | — | Register user |
| POST | /api/auth/login | — | Login (form-urlencoded) |
| POST | /api/orders | User JWT | Place order |
| GET | /api/orders | Admin | All orders with totals |
| PATCH | /api/orders/:id/status | Admin | Update order status |
| POST | /api/contact | — | Submit custom request |
| GET | /api/contact | Admin | List all requests |
| GET | /api/users | Admin | All customers with spend |

---

## ─── STEP 1: Supabase Setup ───

### 1. Create project
- Go to https://supabase.com → New project
- Note your **Project URL** and **service_role key** from:
  Settings → API → Project API Keys

### 2. Disable email confirmation (for immediate login)
- Dashboard → Authentication → Providers → Email
- Toggle **"Confirm email"** → OFF

### 3. Run schema
- Dashboard → SQL Editor → New query
- Paste the entire contents of `database/schema.sql`
- Click **Run**

### 4. Make yourself admin
- Dashboard → Table Editor → users
- Find your account row → set `is_admin = true`

---

## ─── STEP 2: Backend Setup ───

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
PORT=3000
```

```bash
npm install
npm run dev       # development (auto-reload)
npm start         # production
```

Test:
```bash
curl http://localhost:3000/
# → {"status":"ok","service":"PrintForge API","version":"1.0.0"}

curl http://localhost:3000/api/products
# → [ array of products ]
```

---

## ─── STEP 3: Frontend Setup ───

Both HTML files have one config line at the top of their `<script>` block:

```js
const API = 'http://localhost:3000';   // ← local dev
```

For production, change to your deployed backend URL:
```js
const API = 'https://your-app.onrender.com';
```

Open the files directly in a browser, or host them on:
- **Netlify**: drag & drop the `frontend/` folder
- **Vercel**: import `frontend/` folder
- **GitHub Pages**: push `frontend/` to a repo

---

## ─── STEP 4: Deploy Backend ───

### Option A — Render (recommended, free tier)

1. Push `backend/` folder to GitHub
2. Go to https://render.com → New Web Service → Connect repo
3. Settings:
   - **Root Directory**: `backend`
   - **Build command**: `npm install`
   - **Start command**: `npm start`
   - **Node version**: 18
4. Environment Variables → Add:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
5. Deploy → copy your URL: `https://printforge-api.onrender.com`

### Option B — Railway

```bash
npm install -g @railway/cli
cd backend
railway login
railway init
railway up
railway variables set SUPABASE_URL=https://...
railway variables set SUPABASE_SERVICE_ROLE_KEY=...
```

### Option C — Fly.io

```bash
cd backend
fly launch
fly secrets set SUPABASE_URL=https://...
fly secrets set SUPABASE_SERVICE_ROLE_KEY=...
fly deploy
```

---

## ─── STEP 5: Update Frontend ───

After backend is deployed, update `const API` in both HTML files:

**store.html** (near bottom of `<script>`):
```js
const API = 'https://your-backend-url.onrender.com';
```

**admin.html** (near bottom of `<script>`):
```js
const API = 'https://your-backend-url.onrender.com';
```

Then re-upload/redeploy your frontend files.

---

## Features

### Customer Store (store.html)
- ✅ Browse & filter products by category
- ✅ Product detail modal with full description
- ✅ Add to cart (persistent via localStorage)
- ✅ Register / login with JWT auth
- ✅ Checkout with delivery address
- ✅ Order confirmation modal
- ✅ Custom print order request form
- ✅ Backend health check with error banner
- ✅ Fully responsive

### Admin Dashboard (admin.html)
- ✅ Admin-only login (is_admin check)
- ✅ Dashboard with revenue, orders, product & customer counts
- ✅ Order status breakdown with progress bars
- ✅ Full order management with status updates
- ✅ Complete product CRUD (add/edit/delete)
- ✅ Customer list with total spend (from /api/users)
- ✅ Custom request inbox
- ✅ Search & filter on all tables
- ✅ Confirm dialogs for destructive actions

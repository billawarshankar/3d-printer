import { Router } from 'express';
import { supabase } from '../supabase.js';

const router = Router();

// ── POST /api/auth/register ──────────────────────────
// Body (JSON): { name, email, password }
// Returns:     { access_token, user }
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim() || !email?.trim() || !password)
      return res.status(400).json({ detail: 'name, email and password are required.' });
    if (password.length < 6)
      return res.status(400).json({ detail: 'Password must be at least 6 characters.' });

    // Create Supabase auth user
    const { data: auth, error: authErr } = await supabase.auth.signUp({ email, password });
    if (authErr) {
      const msg = authErr.message.toLowerCase().includes('already registered')
        ? 'An account with this email already exists.'
        : authErr.message;
      return res.status(400).json({ detail: msg });
    }

    // Save profile to public.users
    await supabase.from('users').upsert({
      id:       auth.user.id,
      name:     name.trim(),
      email:    email.trim().toLowerCase(),
      is_admin: false
    });

    // Sign in to get live access token
    const { data: session, error: sessErr } = await supabase.auth.signInWithPassword({ email, password });
    if (sessErr) throw sessErr;

    return res.status(201).json({
      access_token: session.session.access_token,
      user: { id: auth.user.id, name: name.trim(), email: email.trim().toLowerCase(), is_admin: false }
    });
  } catch (err) { next(err); }
});

// ── POST /api/auth/login ─────────────────────────────
// Body (x-www-form-urlencoded): username=<email>&password=<pass>
// Returns: { access_token, user }
router.post('/login', async (req, res, next) => {
  try {
    const email    = (req.body.username || req.body.email || '').trim();
    const password = req.body.password;

    if (!email || !password)
      return res.status(400).json({ detail: 'Email and password are required.' });

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return res.status(401).json({ detail: 'Invalid email or password.' });

    const { data: profile } = await supabase
      .from('users').select('id, name, email, is_admin').eq('id', data.user.id).single();

    const user = profile || { id: data.user.id, email: data.user.email, name: data.user.email, is_admin: false };

    return res.json({ access_token: data.session.access_token, user });
  } catch (err) { next(err); }
});

export default router;

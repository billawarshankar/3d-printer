import { Router } from 'express';
import { supabase } from '../supabase.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

// ── POST /api/contact  (public) ──────────────────────
router.post('/', async (req, res, next) => {
  try {
    const { name, email, message } = req.body;
    if (!name?.trim() || !email?.trim() || !message?.trim())
      return res.status(400).json({ detail: 'name, email and message are required.' });

    const { error } = await supabase.from('contacts').insert({
      name: name.trim(), email: email.trim().toLowerCase(), message: message.trim()
    });
    if (error) throw error;
    res.json({ detail: 'Message received! We will get back to you within 24 hours.' });
  } catch (err) { next(err); }
});

// ── GET /api/contact  (admin — list all) ─────────────
router.get('/', requireAdmin, async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('contacts').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    res.json(data);
  } catch (err) { next(err); }
});

export default router;

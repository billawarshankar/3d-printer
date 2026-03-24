import { Router } from 'express';
import { supabase } from '../supabase.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

// ── GET /api/products[?category=] ───────────────────
router.get('/', async (req, res, next) => {
  try {
    let q = supabase
      .from('products')
      .select('id, name, category, price, old_price, emoji, badge, description, in_stock')
      .order('id');
    if (req.query.category) q = q.eq('category', req.query.category);
    const { data, error } = await q;
    if (error) throw error;
    res.json(data);
  } catch (err) { next(err); }
});

// ── POST /api/products  (admin) ──────────────────────
router.post('/', requireAdmin, async (req, res, next) => {
  try {
    const { name, category, price, old_price, emoji, badge, description, in_stock } = req.body;
    if (!name?.trim() || !price) return res.status(400).json({ detail: 'name and price are required.' });

    const { data, error } = await supabase.from('products')
      .insert({ name: name.trim(), category, price: Number(price),
                old_price: old_price ? Number(old_price) : null,
                emoji: emoji || '🖨️', badge: badge || null,
                description: description || null, in_stock: in_stock !== false })
      .select().single();
    if (error) throw error;
    res.status(201).json(data);
  } catch (err) { next(err); }
});

// ── PUT /api/products/:id  (admin) ───────────────────
router.put('/:id', requireAdmin, async (req, res, next) => {
  try {
    const { name, category, price, old_price, emoji, badge, description, in_stock } = req.body;
    const { data, error } = await supabase.from('products')
      .update({ name, category, price: Number(price),
                old_price: old_price ? Number(old_price) : null,
                emoji, badge: badge || null, description, in_stock })
      .eq('id', req.params.id).select().single();
    if (error) throw error;
    if (!data) return res.status(404).json({ detail: 'Product not found.' });
    res.json(data);
  } catch (err) { next(err); }
});

// ── DELETE /api/products/:id  (admin) ────────────────
router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const { error } = await supabase.from('products').delete().eq('id', req.params.id);
    if (error) throw error;
    res.status(204).send();
  } catch (err) { next(err); }
});

export default router;

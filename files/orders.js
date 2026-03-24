import { Router } from 'express';
import { supabase } from '../supabase.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

// ── GET /api/orders  (admin — all orders with totals) ─
router.get('/', requireAdmin, async (req, res, next) => {
  try {
    const { data: orders, error } = await supabase
      .from('orders')
      .select(`id, address, status, created_at,
               order_items ( quantity, products ( price, name ) )`)
      .order('created_at', { ascending: false });
    if (error) throw error;

    const enriched = orders.map(o => ({
      id:         o.id,
      address:    o.address,
      status:     o.status,
      created_at: o.created_at,
      items:      o.order_items,
      total:      o.order_items.reduce((s, i) => s + i.quantity * (i.products?.price || 0), 0)
    }));
    res.json(enriched);
  } catch (err) { next(err); }
});

// ── POST /api/orders  (auth user — place order) ──────
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { items, address } = req.body;
    if (!address?.trim())      return res.status(400).json({ detail: 'Delivery address is required.' });
    if (!Array.isArray(items) || !items.length)
      return res.status(400).json({ detail: 'Cart is empty.' });

    for (const i of items) {
      if (!i.product_id || !i.quantity || i.quantity < 1)
        return res.status(400).json({ detail: 'Each item needs product_id and quantity ≥ 1.' });
    }

    const { data: order, error: oErr } = await supabase
      .from('orders')
      .insert({ user_id: req.user.id, address: address.trim() })
      .select('id').single();
    if (oErr) throw oErr;

    const { error: iErr } = await supabase.from('order_items').insert(
      items.map(i => ({ order_id: order.id, product_id: i.product_id, quantity: Number(i.quantity) }))
    );
    if (iErr) throw iErr;

    res.status(201).json({ id: order.id });
  } catch (err) { next(err); }
});

// ── PATCH /api/orders/:id/status  (admin) ────────────
router.patch('/:id/status', requireAdmin, async (req, res, next) => {
  try {
    const VALID = ['pending','confirmed','printing','shipped','delivered','cancelled'];
    const { status } = req.body;
    if (!VALID.includes(status))
      return res.status(400).json({ detail: `status must be one of: ${VALID.join(', ')}` });

    const { data, error } = await supabase
      .from('orders').update({ status }).eq('id', req.params.id).select('id, status').single();
    if (error) throw error;
    if (!data) return res.status(404).json({ detail: 'Order not found.' });
    res.json(data);
  } catch (err) { next(err); }
});

export default router;

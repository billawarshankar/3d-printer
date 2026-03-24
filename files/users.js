import { Router } from 'express';
import { supabase } from '../supabase.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

// ── GET /api/users  (admin — customers with spend) ───
router.get('/', requireAdmin, async (req, res, next) => {
  try {
    const { data: users, error } = await supabase
      .from('users')
      .select(`id, name, email, is_admin, created_at,
               orders ( id, status, order_items ( quantity, products ( price ) ) )`)
      .order('created_at', { ascending: false });
    if (error) throw error;

    const enriched = users.map(u => ({
      id:       u.id,
      name:     u.name,
      email:    u.email,
      is_admin: u.is_admin,
      joined:   u.created_at,
      orders:   u.orders.length,
      total:    u.orders.reduce((sum, o) =>
        sum + o.order_items.reduce((s, i) => s + i.quantity * (i.products?.price || 0), 0), 0)
    }));
    res.json(enriched);
  } catch (err) { next(err); }
});

export default router;

import { supabase } from '../supabase.js';

export async function requireAuth(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '').trim();
  if (!token) return res.status(401).json({ detail: 'Authentication required.' });

  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) return res.status(401).json({ detail: 'Invalid or expired token. Please log in again.' });

  const { data: profile } = await supabase
    .from('users')
    .select('id, name, email, is_admin')
    .eq('id', user.id)
    .single();

  req.user = profile || { id: user.id, email: user.email, name: user.email, is_admin: false };
  next();
}

export async function requireAdmin(req, res, next) {
  // Run auth check first
  let done = false;
  await requireAuth(req, res, () => { done = true; });
  if (!done) return; // auth already sent error response
  if (!req.user?.is_admin) {
    return res.status(403).json({ detail: 'Admin access required.' });
  }
  next();
}

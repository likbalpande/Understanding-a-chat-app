import { verifyToken } from '../utils/jwt.js';

// Normal requests carry the JWT in the Authorization header ("Bearer <token>").
// The SSE stream (GET /events) carries it in ?token= instead, because the
// browser's EventSource can't set headers.
function extractToken(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) return header.slice(7);
  if (req.query.token) return req.query.token;
  return null;
}

// Verifies the token and attaches req.user.
export function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  try {
    const payload = verifyToken(token);
    req.user = { username: payload.username };
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }
}

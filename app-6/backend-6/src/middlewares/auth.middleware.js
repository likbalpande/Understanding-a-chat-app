import { verifyToken } from '../utils/jwt.js';

// Reads the JWT from the Authorization header ("Bearer <token>"), verifies it,
// and attaches req.user. (The WebSocket connection is not authenticated here.)
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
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

import { getInDto } from './dto/get-in.dto.js';
import { findUser, createUser } from './service.js';
import { signToken } from '../../utils/jwt.js';

// POST /get-in
// New username -> create + log in. Existing username -> match password + log in.
export function getIn(req, res) {
  const parsed = getInDto.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }

  const { username, password } = parsed.data;
  const existing = findUser(username);

  if (existing) {
    if (existing.password !== password) {
      return res.status(401).json({ error: 'Wrong password for this username' });
    }
  } else {
    createUser(username, password);
  }

  const token = signToken({ username });
  // Return the JWT in the body; the frontend stores it in localStorage.
  return res.json({ username, token });
}

// GET /me — used by the frontend to check the current session.
export function me(req, res) {
  return res.json({ username: req.user.username });
}

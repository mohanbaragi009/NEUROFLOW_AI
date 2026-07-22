import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { httpError } from '../utils/httpError.js';

export function authenticate(req, res, next) {
  const token = req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7) : null;
  if (!token) return next(httpError(401, 'Authentication required'));
  try {
    req.user = jwt.verify(token, env.jwtSecret);
    next();
  } catch {
    next(httpError(401, 'Invalid or expired token'));
  }
}

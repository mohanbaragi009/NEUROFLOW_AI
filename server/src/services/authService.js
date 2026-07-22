import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { httpError } from '../utils/httpError.js';

const publicUser = ({ password, ...user }) => user;
const tokenFor = (user) => jwt.sign({ id: user.id, email: user.email }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

export function createAuthService(repository) {
  return {
    async register({ name, email, password }) {
      if (!name?.trim() || !email?.trim() || !password) throw httpError(400, 'Name, email, and password are required');
      if (password.length < 6) throw httpError(400, 'Password must be at least 6 characters');
      const normalizedEmail = email.trim().toLowerCase();
      if (await repository.getOne('users', { email: normalizedEmail })) throw httpError(409, 'Email is already registered');
      const user = await repository.create('users', { name: name.trim(), email: normalizedEmail, password: await bcrypt.hash(password, 12) });
      return { user: publicUser(user), token: tokenFor(user) };
    },
    async login({ email, password }) {
      const user = await repository.getOne('users', { email: email?.trim().toLowerCase() });
      if (!user || !await bcrypt.compare(password || '', user.password)) throw httpError(401, 'Invalid email or password');
      return { user: publicUser(user), token: tokenFor(user) };
    },
    async me(userId) {
      const user = await repository.getById('users', userId);
      if (!user) throw httpError(401, 'User no longer exists');
      return publicUser(user);
    }
  };
}

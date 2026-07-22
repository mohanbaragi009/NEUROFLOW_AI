import { asyncHandler } from '../utils/asyncHandler.js';

export const authController = (auth) => ({
  register: asyncHandler(async (req, res) => res.status(201).json(await auth.register(req.body))),
  login: asyncHandler(async (req, res) => res.json(await auth.login(req.body))),
  me: asyncHandler(async (req, res) => res.json({ user: await auth.me(req.user.id) }))
});

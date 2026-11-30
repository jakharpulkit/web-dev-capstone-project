import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { signAccess, signRefresh, hashToken, cookieOptions } from '../utils/tokens.js';

const publicUser = user => ({ id: user._id, name: user.name, email: user.email, role: user.role });
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required' });
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 12), role: 'owner' });
    res.status(201).json({ message: 'Registration successful', user: publicUser(user) });
  } catch (e) { next(e); }
}
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password +refreshTokenHash');
    if (!user || !(await bcrypt.compare(password || '', user.password))) return res.status(401).json({ message: 'Invalid email or password' });
    const refresh = signRefresh(user);
    user.refreshTokenHash = hashToken(refresh);
    await user.save();
    res.cookie('refreshToken', refresh, cookieOptions());
    res.json({ accessToken: signAccess(user), user: publicUser(user) });
  } catch (e) { next(e); }
}
export async function refresh(req, res, next) {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ message: 'Refresh token missing' });
    const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(payload.sub).select('+refreshTokenHash');
    if (!user || user.refreshTokenHash !== hashToken(token)) return res.status(401).json({ message: 'Refresh token is invalid or revoked' });
    const newRefresh = signRefresh(user);
    user.refreshTokenHash = hashToken(newRefresh);
    await user.save();
    res.cookie('refreshToken', newRefresh, cookieOptions());
    res.json({ accessToken: signAccess(user), user: publicUser(user) });
  } catch (e) { next(Object.assign(new Error('Invalid or expired refresh token'), { statusCode: 401 })); }
}
export async function logout(req, res, next) {
  try {
    const token = req.cookies.refreshToken;
    if (token) {
      try {
        const p = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
        await User.findByIdAndUpdate(p.sub, { $unset: { refreshTokenHash: 1 } });
      } catch {}
    }
    res.clearCookie('refreshToken', cookieOptions());
    res.json({ message: 'Logged out successfully' });
  } catch (e) { next(e); }
}
export async function me(req, res) { res.json({ user: publicUser(req.user) }); }

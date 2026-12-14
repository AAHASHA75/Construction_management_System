import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { User } from './models.js';
import projects from './projects.js';
import employees from './employees.js';
import { run, fail, mobile, text } from './util.js';
const { MONGODB_URI, JWT_SECRET, PORT = 5000, NODE_ENV } = process.env;
if (!MONGODB_URI || !JWT_SECRET || JWT_SECRET.length < 32) throw new Error('Set MONGODB_URI and a 32+ character JWT_SECRET in backend/.env');
const app = express();
app.set('trust proxy', 1);
app.use(helmet(), express.json({ limit: '50kb' }));
const cookie = { httpOnly: true, sameSite: 'strict', secure: NODE_ENV === 'production' };
const publicUser = u => ({ name: u.name, businessName: u.businessName });
function login(res, u, remember) {
  const days = remember ? 30 : 1;
  const token = jwt.sign({ id: u.id, business: u.business, role: u.role }, JWT_SECRET, { expiresIn: `${days}d` });
  res.cookie('token', token, { ...cookie, ...(remember && { maxAge: days * 864e5 }) }).json(publicUser(u));
}
const limit = rateLimit({ windowMs: 15 * 60e3, limit: 20 });
app.post('/api/auth/register', limit, run(async (req, res) => {
  const d = z.object({ name: text, businessName: text, mobile, password: z.string().min(8).max(72) }).parse(req.body);
  const u = await User.create({ ...d, business: new mongoose.Types.ObjectId(), password: await bcrypt.hash(d.password, 12) });
  login(res, u);
}));
app.post('/api/auth/login', limit, run(async (req, res) => {
  const u = await User.findOne({ mobile: String(req.body.mobile) });
  if (!u || !await bcrypt.compare(String(req.body.password), u.password)) throw fail(401, 'Wrong mobile number or password');
  login(res, u, req.body.remember);
}));
app.post('/api/auth/logout', (req, res) => res.clearCookie('token', cookie).json({ ok: true }));
app.use('/api', (req, res, next) => {
  try {
    req.user = jwt.verify(req.headers.cookie?.match(/(?:^|; )token=([^;]+)/)?.[1], JWT_SECRET);
    next();
  } catch { next(fail(401, 'Please log in')); }
});
app.get('/api/me', run(async (req, res) => res.json(publicUser(await User.findById(req.user.id)))));
app.use('/api/projects', projects);
app.use('/api/employees', employees);
app.use((err, req, res, next) => {
  const status = err.name === 'ZodError' || err.name === 'CastError' ? 400 : err.code === 11000 ? 409 : err.status || 500;
  const message = err.name === 'ZodError' ? err.issues.map(i => `${i.path}: ${i.message}`).join(', ')
    : err.code === 11000 ? 'Already exists' : status < 500 ? err.message : 'Server error';
  if (status === 500) console.error(err);
  res.status(status).json({ message });
});
await mongoose.connect(MONGODB_URI);
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));

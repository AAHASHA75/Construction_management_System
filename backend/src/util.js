import { z } from 'zod';
export const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
export const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(d => !isNaN(Date.parse(d)) && d <= today(), 'Invalid or future date');
export const money = z.coerce.number().positive().max(1e10);
export const mobile = z.string().regex(/^[6-9]\d{9}$/, 'Enter a 10 digit mobile number');
export const method = z.enum(['Cash', 'UPI', 'Bank Transfer', 'Other']);
export const text = z.string().trim().min(1).max(200);
export const note = z.string().max(300).default('');
export const fail = (status, message) => Object.assign(new Error(message), { status });
export const run = fn => (req, res, next) => fn(req, res).catch(next);
export async function own(Model, req) {
  const doc = await Model.findOne({ _id: req.params.id, business: req.user.business });
  if (!doc) throw fail(404, 'Not found');
  return doc;
}

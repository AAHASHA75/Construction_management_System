import { Router } from 'express';
import { z } from 'zod';
import { Project } from './models.js';
import { run, own, fail, date, money, mobile, method, text, note } from './util.js';
const r = Router();
const body = z.object({ client: text, mobile, location: text, value: money, types: z.array(text).min(1) });
const payment = z.object({ amount: money, date, method, note });
const total = p => p.payments.reduce((s, x) => s + x.amount, 0);
const view = p => ({ ...p.toObject(), received: total(p), balance: p.value - total(p) });
r.get('/', run(async (req, res) => res.json((await Project.find({ business: req.user.business }).sort('-createdAt')).map(view))));
r.get('/:id', run(async (req, res) => res.json(view(await own(Project, req)))));
r.post('/', run(async (req, res) => {
  const data = body.parse(req.body);
  const payments = Number(req.body.advance) ? [{ ...payment.parse({ ...req.body, amount: req.body.advance, note: 'Advance' }), by: req.user.id }] : [];
  if (payments[0]?.amount > data.value) throw fail(400, 'Advance is more than project value');
  res.status(201).json(view(await Project.create({ ...data, payments, business: req.user.business })));
}));
r.put('/:id', run(async (req, res) => {
  const p = await own(Project, req), data = body.parse(req.body);
  if (p.status !== 'current') throw fail(409, 'Completed projects are view only');
  if (data.value < total(p)) throw fail(400, 'Value is less than money already received');
  p.set(data); p.history.push({ action: 'edited', by: req.user.id });
  await p.save(); res.json(view(p));
}));
r.put('/:id/payments/:pid', run(async (req, res) => {
  const pay = payment.parse(req.body), p = await own(Project, req);
  if (p.status !== 'current') throw fail(409, 'Completed projects are view only');
  const x = p.payments.id(req.params.pid);
  if (!x) throw fail(404, 'Payment not found');
  if (total(p) - x.amount + pay.amount > p.value) throw fail(400, 'Payment exceeds balance');
  x.set(pay); p.history.push({ action: 'payment edited', by: req.user.id });
  await p.save(); res.json(view(p));
}));
r.delete('/:id/payments/:pid', run(async (req, res) => {
  const p = await own(Project, req);
  if (p.status !== 'current') throw fail(409, 'Completed projects are view only');
  if (!p.payments.id(req.params.pid)) throw fail(404, 'Payment not found');
  p.payments.pull(req.params.pid); p.history.push({ action: 'payment deleted', by: req.user.id });
  await p.save(); res.json(view(p));
}));
r.post('/:id/payments', run(async (req, res) => {
  const pay = payment.parse(req.body);
  await own(Project, req);
  // single atomic update, so two quick clicks cannot exceed the project value
  const p = await Project.findOneAndUpdate(
    { _id: req.params.id, business: req.user.business, status: 'current',
      $expr: { $lte: [{ $add: [{ $sum: '$payments.amount' }, pay.amount] }, '$value'] } },
    { $push: { payments: { ...pay, by: req.user.id } } }, { new: true });
  if (!p) throw fail(409, 'Payment exceeds balance, or project is completed');
  res.status(201).json(view(p));
}));
r.post('/:id/status', run(async (req, res) => {
  const p = await own(Project, req);
  p.status = z.enum(['current', 'completed']).parse(req.body.status);
  p.history.push({ action: p.status, by: req.user.id });
  await p.save(); res.json(view(p));
}));
export default r;

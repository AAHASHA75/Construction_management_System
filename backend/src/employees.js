import { Router } from 'express';
import { z } from 'zod';
import { Employee, Attendance, Money } from './models.js';
import { salary, UNITS, round } from './calc.js';
import { run, own, fail, date, money, mobile, method, text, note, today } from './util.js';
const r = Router();
const body = z.object({ name: text, mobile, wage: money, role: text, joined: date, working: z.boolean().default(true) });
async function view(e) {
  const q = { business: e.business, employee: e._id };
  const [attendance, entries] = await Promise.all([Attendance.find(q).sort('-date'), Money.find(q).sort('-date')]);
  const open = x => !x.settled;
  return { ...e.toObject(), attendance, entries, summary: salary(attendance.filter(open), entries.filter(open), e.carried) };
}
const active = async req => {
  const e = await own(Employee, req);
  if (!e.working) throw fail(409, 'Employee is not working (view only)');
  return e;
};
r.get('/', run(async (req, res) => res.json(await Promise.all((await Employee.find({ business: req.user.business }).sort('name')).map(view)))));
r.get('/:id', run(async (req, res) => res.json(await view(await own(Employee, req)))));
r.post('/', run(async (req, res) => res.status(201).json(await Employee.create({ ...body.parse(req.body), business: req.user.business }))));
r.put('/:id', run(async (req, res) => {
  const e = await own(Employee, req);
  e.set(body.parse(req.body)); await e.save(); res.json(e);
}));
r.post('/:id/attendance', run(async (req, res) => {
  const e = await active(req);
  const d = z.object({ date, type: z.enum(Object.keys(UNITS)), food: z.boolean(), bike: z.boolean(), note }).parse(req.body);
  const key = { business: e.business, employee: e._id, date: d.date };
  const old = await Attendance.findOne(key);
  if (old?.settled) throw fail(409, 'This day is already settled');
  await Attendance.updateOne(key, { ...d, wage: old?.wage ?? e.wage, by: req.user.id }, { upsert: true });
  res.json({ ok: true });
}));
r.post('/:id/money', run(async (req, res) => {
  const e = await active(req);
  const d = z.object({ kind: z.enum(['salary', 'advance']), amount: money, date, method, note }).parse(req.body);
  if (d.kind === 'salary' && d.amount > (await view(e)).summary.balance) throw fail(400, 'Amount is more than payable salary. Use Advance.');
  await Money.create({ ...d, business: e.business, employee: e._id, by: req.user.id });
  res.status(201).json({ ok: true });
}));
r.post('/:id/settle', run(async (req, res) => {
  const e = await active(req);
  const d = z.object({ amount: z.coerce.number().min(0).max(1e10).default(0), date: date.default(() => today()), method: method.default('Cash'), note })
    .parse(req.body ?? {});
  const { attendance, entries, summary } = await view(e);
  const ids = list => list.filter(x => !x.settled).map(x => x._id);
  if (!ids(attendance).length && !ids(entries).length) throw fail(400, 'Nothing to settle');
  if (d.amount > Math.max(summary.balance, 0)) throw fail(400, 'Settlement amount is more than payable salary');
  const dates = attendance.filter(x => !x.settled).map(x => x.date).sort();
  // the amount paid at settlement is saved as a normal salary payment, then the whole period is closed
  const payIds = ids(entries);
  if (d.amount > 0) {
    const m = await Money.create({ business: e.business, employee: e._id, kind: 'salary', amount: d.amount, date: d.date,
      method: d.method, note: d.note || 'Settlement payment', by: req.user.id });
    payIds.push(m._id);
  }
  const final = { ...summary, paid: round(summary.paid + d.amount), balance: round(summary.balance - d.amount) };
  e.settlements.push({ ...final, date: today(), from: dates[0], to: dates.at(-1) });
  e.carried = final.balance;
  await e.save();
  await Attendance.updateMany({ _id: { $in: ids(attendance) } }, { settled: true });
  await Money.updateMany({ _id: { $in: payIds } }, { settled: true });
  res.json({ ok: true });
}));
export default r;

import { useState } from 'react';
import { api } from './api.js';
import { useT } from './ui.jsx';
import { I, Modal, Field, Money, Confirm } from './kit.jsx';
import { inr, dmy, today } from './i18n.js';

/* ---------- shared constants and small helpers ---------- */
export const TYPES = { full: 'Full Day', half: 'Half Day', extra: 'One-and-a-Half Day', absent: 'Absent' };
export const UNITS = { full: 1, half: 0.5, extra: 1.5, absent: 0 };
export const CHIP = {
  full: 'bg-green-100 text-green-900 border-green-300',
  half: 'bg-amber-100 text-amber-900 border-amber-300',
  extra: 'bg-sky-100 text-sky-900 border-sky-300',
  absent: 'bg-red-100 text-red-900 border-red-300',
};
export const ROLES = ['Mason', 'Fitter', 'Helper'];
export const METHODS = ['Cash', 'UPI', 'Bank Transfer', 'Other'];
export const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
export const Chip = ({ type }) => <span className={`inline-block px-2.5 py-1 rounded-full border text-xs font-medium ${CHIP[type]}`}>{TYPES[type]}</span>;
export const OnOff = ({ on }) => <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${on ? 'bg-green-100 text-green-900' : 'bg-slate-200 text-slate-700'}`}>{on ? 'ON' : 'OFF'}</span>;

/* ---------- notification banner (Stitch: Confirmations & Notifications) ---------- */
const BANNER = {
  success: ['bg-green-100 text-green-900 border-green-200', 'check', 'Success'],
  warn: ['bg-amber-100 text-amber-900 border-amber-200', 'alert', 'Warning'],
  error: ['bg-red-100 text-red-900 border-red-200', 'alert', 'Error'],
};
export function Banner({ kind = 'success', children }) {
  const [cls, icon, label] = BANNER[kind];
  return <div role={kind === 'error' ? 'alert' : 'status'} className={`flex items-center gap-3 p-3 rounded-xl border text-sm ${cls}`}>
    <I name={icon} className="w-5 h-5 shrink-0" /><p><strong>{label}:</strong> {children}</p>
  </div>;
}
const ErrorLine = ({ error }) => error ? <Banner kind="error">{error}</Banner> : null;

function useSave(onSaved) {
  const [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const run = async (fn, msg) => {
    setBusy(true); setError('');
    try { await fn(); onSaved(msg); } catch (x) { setError(x.message); setBusy(false); }
  };
  return { error, busy, run };
}
const Footer = ({ onClose, busy, label, btn = 'btn-primary', disabled }) => {
  const t = useT();
  return <>
    <button type="button" className="btn" onClick={onClose}>{t('cancel')}</button>
    <button className={`btn ${btn}`} disabled={busy || disabled}>{t(label)}</button>
  </>;
};

/* ---------- 1. Add / Edit employee (Stitch: Add New Employee, Edit Employee) ---------- */
export function EmployeeModal({ employee: e, roles, onClose, onSaved }) {
  const t = useT();
  const [f, setF] = useState({ name: e?.name ?? '', mobile: e?.mobile ?? '', wage: e?.wage ?? '', role: e?.role ?? roles[0], joined: e?.joined ?? today() });
  const [list, setList] = useState(roles), [adding, setAdding] = useState(false), [newRole, setNewRole] = useState('');
  const [err, setErr] = useState({}), [ask, setAsk] = useState(false), { error, busy, run } = useSave(onSaved);
  const set = k => ev => setF({ ...f, [k]: ev.target.value });

  const addRole = () => {
    const r = newRole.trim();
    if (!r) return;
    if (!list.includes(r)) setList([...list, r]);
    setF({ ...f, role: r }); setNewRole(''); setAdding(false);
  };
  const save = () => {
    setAsk(false);
    const body = { name: f.name.trim(), mobile: f.mobile, wage: Number(f.wage), role: f.role, joined: f.joined, working: e ? e.working : true };
    run(() => e ? api(`/employees/${e._id}`, body, 'PUT') : api('/employees', body), e ? 'Employee updated.' : 'Employee added.');
  };
  const submit = ev => {
    ev.preventDefault();
    const x = {};
    if (!f.name.trim()) x.name = 'Employee name is required.';
    if (!/^[6-9]\d{9}$/.test(f.mobile)) x.mobile = 'Enter a valid 10-digit mobile number.';
    if (!(Number(f.wage) > 0)) x.wage = 'Enter a valid daily salary.';
    setErr(x);
    if (Object.keys(x).length) return;
    e ? setAsk(true) : save();
  };

  return <>
    <Modal title={t(e ? 'Edit Employee Details' : 'Add New Employee')}
      subtitle={t(e ? 'Previous salary transactions and attendance records will remain unchanged.' : 'New employees are added to Working Employees (ON) by default.')}
      onClose={onClose} onSubmit={submit} footer={<Footer onClose={onClose} busy={busy} label={e ? 'Save Changes' : 'Save Employee'} />}>
      <Field label={t('Employee Name')} required error={err.name}>
        <input className={`inp ${err.name ? 'inp-error' : ''}`} value={f.name} onChange={set('name')} placeholder="Enter employee full name" />
      </Field>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label={t('Mobile Number')} required error={err.mobile}>
          <div className={`field ${err.mobile ? 'field-error' : ''}`}>
            <span className="field-prefix">+91</span>
            <input className="bare-input" type="tel" inputMode="numeric" maxLength={10} value={f.mobile} placeholder="98000 00000"
              onChange={ev => setF({ ...f, mobile: ev.target.value.replace(/\D/g, '') })} />
          </div>
        </Field>
        <Field label={t('Daily Salary (INR)')} required error={err.wage}>
          <Money error={err.wage} min="1" value={f.wage} onChange={set('wage')} />
        </Field>
      </div>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">{t('Employee Role')} <span className="text-red-700">*</span></span>
          {!e && <button type="button" className="btn btn-ghost btn-sm" style={{ color: '#006398' }} onClick={() => setAdding(!adding)}>
            <I name="plus" className="w-3.5 h-3.5" /> {t('Add New Role')}
          </button>}
        </div>
        <select className="inp" value={f.role} onChange={set('role')}>{list.map(r => <option key={r}>{r}</option>)}</select>
      </div>
      {adding && <div className="p-4 rounded-xl bg-slate-50 border border-slate-300 flex flex-col sm:flex-row sm:items-end gap-3">
        <label className="flex-1 flex flex-col gap-1 text-xs font-medium">{t('New Role Name')}
          <input className="inp" value={newRole} placeholder="e.g., Carpenter" onChange={ev => setNewRole(ev.target.value)}
            onKeyDown={ev => { if (ev.key === 'Enter') { ev.preventDefault(); addRole(); } }} />
        </label>
        <div className="flex gap-2">
          <button type="button" className="btn btn-navy" onClick={addRole}>{t('Save Role')}</button>
          <button type="button" className="btn" onClick={() => setAdding(false)}>{t('cancel')}</button>
        </div>
      </div>}
      <ErrorLine error={error} />
    </Modal>
    {ask && <Confirm tone="info" icon="users" title={t('Save Employee Updates?')} confirmLabel={t('Confirm & Save')} onConfirm={save} onCancel={() => setAsk(false)}
      text={`${t('Are you sure you want to update')} ${e.name}${t('’s details? Past attendance and salary records will not be altered.')}`} />}
  </>;
}

/* ---------- 2. Mark attendance (Stitch: Mark Attendance + confirm dialogs) ---------- */
const Toggle = ({ icon, tone, title, sub, checked, onChange, blue }) => (
  <div className="p-4 rounded-xl border border-slate-300 bg-slate-50 flex items-center justify-between gap-3">
    <div className="flex items-center gap-2.5">
      <span className={`w-8 h-8 rounded flex items-center justify-center ${tone}`}><I name={icon} /></span>
      <div><p className="text-sm font-medium">{title}</p><p className="text-xs text-slate-600">{sub}</p></div>
    </div>
    <label className={`switch ${blue ? 'switch-blue' : ''}`}>
      <input type="checkbox" aria-label={title} checked={checked} onChange={ev => onChange(ev.target.checked)} /><span />
    </label>
  </div>
);

export function AttendanceModal({ employee: e, date, onClose, onSaved }) {
  const t = useT();
  const init = d => {
    const r = e.attendance.find(a => a.date === d);
    return { date: d, type: r?.type ?? 'full', food: r?.food ?? false, bike: r?.bike ?? false, note: r?.note ?? '' };
  };
  const [f, setF] = useState(() => init(date)), [ask, setAsk] = useState(false), { error, busy, run } = useSave(onSaved);
  const exists = e.attendance.find(a => a.date === f.date), settled = exists?.settled;
  const save = () => { setAsk(false); run(() => api(`/employees/${e._id}/attendance`, f), exists ? 'Attendance updated.' : 'Attendance saved.'); };

  return <>
    <Modal title={t('Mark Attendance')} subtitle={`${e.name} • ${t('Daily Rate')}: ${inr(e.wage)}`} onClose={onClose}
      onSubmit={ev => { ev.preventDefault(); setAsk(true); }}
      footer={<Footer onClose={onClose} busy={busy} disabled={settled} label="Save Attendance" />}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label={t('Attendance Date')} required>
          <input className="inp tabular-nums" type="date" max={today()} value={f.date} onChange={ev => ev.target.value && setF(init(ev.target.value))} />
        </Field>
        <Field label={t('Attendance Type')} required>
          <select className="inp" value={f.type} onChange={ev => setF({ ...f, type: ev.target.value })}>
            {Object.keys(TYPES).map(k => <option key={k} value={k}>{TYPES[k]} ({UNITS[k]} unit)</option>)}
          </select>
        </Field>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Toggle icon="utensils" tone="bg-amber-100 text-amber-900" title="Food" sub="Brought food today" checked={f.food} onChange={v => setF({ ...f, food: v })} />
        <Toggle icon="bike" tone="bg-sky-100 text-sky-900" title="Bike" sub="Brought bike today" blue checked={f.bike} onChange={v => setF({ ...f, bike: v })} />
      </div>
      <Field label={t('Optional Notes')}>
        <textarea className="inp" rows="2" maxLength={300} value={f.note} placeholder="e.g., Worked on roof slab casting at Baner site"
          onChange={ev => setF({ ...f, note: ev.target.value })} />
      </Field>
      {settled && <Banner kind="error">{t('This day is already settled and cannot be changed.')}</Banner>}
      {exists && !settled && <Banner kind="warn">{t('Duplicate attendance exists for')} {dmy(f.date)}. {t('Saving will update it.')}</Banner>}
      <ErrorLine error={error} />
    </Modal>
    {ask && (exists
      ? <Confirm tone="info" icon="calendar" title={t('Update Existing Attendance?')} confirmLabel={t('Update Attendance')} onConfirm={save} onCancel={() => setAsk(false)}
          text={`${t('An attendance entry already exists for')} ${dmy(f.date)}. ${t('Confirm to update the attendance type, food, or bike status.')}`} />
      : <Confirm tone="info" icon="calendar" title={t('Confirm Attendance Entry?')} confirmLabel={t('Confirm & Save')} onConfirm={save} onCancel={() => setAsk(false)}
          text={`${t('Save attendance for')} ${e.name}? ${t('This will update attendance units, food/bike counts, and earned salary.')}`} />)}
  </>;
}

/* ---------- 3. Add salary payment / Add advance salary ---------- */
export function MoneyModal({ employee: e, kind, onClose, onSaved }) {
  const t = useT(), salary = kind === 'salary';
  const [f, setF] = useState({ amount: '', date: today(), method: salary ? 'UPI' : 'Cash', note: '' }), [err, setErr] = useState('');
  const { error, busy, run } = useSave(onSaved);
  const set = k => ev => setF({ ...f, [k]: ev.target.value });
  const submit = ev => {
    ev.preventDefault();
    const a = Number(f.amount);
    if (!(a > 0)) return setErr('Enter a valid positive payment amount.');
    if (salary && a > e.summary.balance) return setErr('Amount is more than payable salary. Use Advance.');
    setErr('');
    run(() => api(`/employees/${e._id}/money`, { ...f, amount: a, kind }), salary ? 'Salary payment saved.' : 'Advance saved.');
  };
  return <Modal
    title={salary ? t('Add Salary Payment') : <span className="flex items-center gap-2">{t('Add Advance Salary')}
      <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-900 text-xs font-medium">{t('Advance')}</span></span>}
    subtitle={salary ? <>{e.name} • {t('Outstanding Balance')}: <b className="tabular-nums" style={{ color: '#b45309' }}>{inr(e.summary.balance)}</b></>
      : `${t('Recorded separately from regular salary in')} ${e.name}${t('’s ledger.')}`}
    onClose={onClose} onSubmit={submit}
    footer={<Footer onClose={onClose} busy={busy} btn={salary ? 'btn-success' : 'btn-primary'} label={salary ? 'Save Payment' : 'Save Advance'} />}>
    <Field label={t(salary ? 'Payment Amount (INR)' : 'Advance Amount (INR)')} required error={err}>
      <Money error={err} min="1" value={f.amount} onChange={set('amount')} />
      <span className="text-xs text-slate-600">{t(salary ? 'Partial salary payments are allowed.'
        : 'If the advance is more than the earned salary, the extra amount is carried forward and recovered from future earnings.')}</span>
    </Field>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <Field label={t('Payment Date')} required><input className="inp tabular-nums" type="date" max={today()} value={f.date} onChange={set('date')} /></Field>
      <Field label={t('Payment Method')} required>
        <select className="inp" value={f.method} onChange={set('method')}>{METHODS.map(m => <option key={m}>{m}</option>)}</select>
      </Field>
    </div>
    <Field label={t('Optional Notes')}>
      <textarea className="inp" rows="2" maxLength={300} value={f.note} onChange={set('note')} placeholder={salary ? 'e.g., Mid-month salary payment' : 'Reason for advance...'} />
    </Field>
    <ErrorLine error={error} />
  </Modal>;
}

/* ---------- 4. Settle salary period (Stitch: Settle Salary + confirm) ---------- */
export function SettleModal({ employee: e, onClose, onSaved }) {
  const t = useT(), s = e.summary, payable = Math.max(s.balance, 0);
  const dates = e.attendance.filter(x => !x.settled).map(x => x.date).sort();
  const [f, setF] = useState({ amount: payable, date: today(), method: 'Bank Transfer', note: '' }), [err, setErr] = useState('');
  const [ask, setAsk] = useState(false), { error, busy, run } = useSave(onSaved);
  const set = k => ev => setF({ ...f, [k]: ev.target.value });
  const submit = ev => {
    ev.preventDefault();
    const a = Number(f.amount);
    if (!(a >= 0)) return setErr('Enter a valid settlement amount.');
    if (a > payable) return setErr('Amount is more than payable salary.');
    setErr(''); setAsk(true);
  };
  const Box = ({ label, value, cls = '', span }) => <div className={span}>
    <span className="block text-xs text-slate-600">{label}</span><span className={`font-semibold tabular-nums ${cls}`}>{value}</span></div>;

  return <>
    <Modal wide title={t('Settle Salary Period')} onClose={onClose} onSubmit={submit}
      subtitle={`${e.name} • ${t('Period')}: ${dates.length ? `${dmy(dates[0])} ${t('to')} ${dmy(dates.at(-1))}` : '—'}`}
      footer={<Footer onClose={onClose} busy={busy} btn="btn-navy" label="Settle Period" />}>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-300">
        <Box label={t('Total Units')} value={`${s.units} Units`} />
        <Box label={t('Total Earned')} value={inr(s.earned)} cls="text-brand" />
        <Box label={t('Already Paid')} value={inr(s.paid)} cls="text-green-700" />
        <Box label={t('Advance Amount')} value={inr(s.advance)} cls="text-ocean" />
        {s.carried !== 0 && <Box label={t('Carried Forward')} value={inr(s.carried)} />}
        <div className="col-span-2">
          <span className="block text-xs" style={{ color: '#78350f' }}>{t('Remaining Salary Payable')}</span>
          <span className="text-xl font-semibold tabular-nums" style={{ color: '#b45309' }}>{inr(s.balance)}</span>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Field label={t('Settlement Amount')} required error={err}><Money error={err} min="0" value={f.amount} onChange={set('amount')} /></Field>
        <Field label={t('Payment Date')} required><input className="inp tabular-nums" type="date" max={today()} value={f.date} onChange={set('date')} /></Field>
        <Field label={t('Payment Method')} required>
          <select className="inp" value={f.method} onChange={set('method')}>{METHODS.map(m => <option key={m}>{m}</option>)}</select>
        </Field>
      </div>
      <Field label={t('Optional Notes')}>
        <textarea className="inp" rows="2" maxLength={300} value={f.note} onChange={set('note')} placeholder="e.g., Full period settlement" />
      </Field>
      <ErrorLine error={error} />
    </Modal>
    {ask && <Confirm tone="navy" icon="check" title={t('Confirm Salary Settlement')} confirmLabel={t('Confirm Settlement')} busy={busy}
      text={t('Are you sure you want to settle this salary period?')} onCancel={() => setAsk(false)}
      onConfirm={() => { setAsk(false); run(() => api(`/employees/${e._id}/settle`, { ...f, amount: Number(f.amount) }), 'Salary settled.'); }}>
      <p className="text-[13px] text-slate-600 mt-2 p-3 rounded-lg bg-slate-50 border border-slate-300">
        {t('This will close the current period, reset current-period counters, and preserve all attendance, salary, and advance history.')}</p>
    </Confirm>}
  </>;
}
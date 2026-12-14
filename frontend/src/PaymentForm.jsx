import { useState } from 'react';
import { api } from './api.js';
import { useT } from './ui.jsx';
import { inr, dmy, today } from './i18n.js';
import { I, Modal, Field, Money } from './kit.jsx';

const METHODS = ['UPI', 'Cash', 'Bank Transfer', 'Other'];

export default function PaymentForm({ project, payment, onClose, onSaved }) {
  const t = useT(), edit = !!payment;
  const limit = project.balance + (payment?.amount || 0);   // most that can be entered
  const [v, setV] = useState({ amount: payment?.amount ?? '', date: payment?.date ?? today(), method: payment?.method ?? 'UPI', note: payment?.note ?? '' });
  const [err, setErr] = useState({}), [banner, setBanner] = useState(''), [busy, setBusy] = useState(false);
  const set = k => e => { setV({ ...v, [k]: e.target.value }); setErr({ ...err, [k]: '' }); setBanner(''); };

  async function submit(e) {
    e.preventDefault();
    const er = {}, amount = Number(v.amount);
    if (!(amount > 0) || amount > limit) er.amount = `${t('Amount must be positive and cannot exceed remaining balance')} (${inr(limit)}).`;
    if (!v.date || v.date > today()) er.date = t('Choose a date that is not in the future.');
    setErr(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const body = { amount, date: v.date, method: v.method, note: v.note.trim() };
      const saved = edit ? await api(`/projects/${project._id}/payments/${payment._id}`, body, 'PUT')
        : await api(`/projects/${project._id}/payments`, body);
      onSaved(saved);
    } catch (x) { setBanner(x.message); setBusy(false); }
  }

  return (
    <Modal onClose={onClose} onSubmit={submit}
      title={t(edit ? 'Edit Payment' : 'Add Money / Receive Payment')}
      subtitle={<>{t('Client')}: {project.client} • {t('Remaining Balance')}: <b className="text-amber-700 tabular-nums">{inr(limit)}</b></>}
      footer={<>
        <button type="button" className="btn" onClick={onClose}>{t('cancel')}</button>
        <button type="submit" className="btn btn-primary" disabled={busy}>{t('Save Payment')}</button>
      </>}>
      {banner && <div role="alert" className="flex items-start gap-3 p-3.5 rounded-lg bg-red-100 text-red-900 border border-red-700/20"><I name="alert" className="w-5 h-5 shrink-0" /><p className="text-[13px]">{banner}</p></div>}
      <Field label={t('Amount Received (INR)')} required error={err.amount}>
        <Money value={v.amount} onChange={set('amount')} min="1" error={err.amount} />
      </Field>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label={t('Payment Date')} required error={err.date}>
          <input type="date" className={`inp ${err.date ? 'inp-error' : ''}`} value={v.date} max={today()} onChange={set('date')} />
          <span className="text-xs text-slate-600 tabular-nums">{t('Formatted')}: {dmy(v.date)}</span>
        </Field>
        <Field label={t('Payment Method')} required>
          <select className="inp" value={v.method} onChange={set('method')}>{METHODS.map(m => <option key={m} value={m}>{m}</option>)}</select>
        </Field>
      </div>
      <Field label={t('Optional Notes')}>
        <textarea className="inp" rows="3" maxLength="300" value={v.note} onChange={set('note')} placeholder={t('e.g., Plastering & plumbing material advance')} />
      </Field>
    </Modal>
  );
}
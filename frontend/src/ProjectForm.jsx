import { useState } from 'react';
import { api } from './api.js';
import { useT } from './ui.jsx';
import { inr, today } from './i18n.js';
import { I, Modal, Confirm, Field, Money } from './kit.jsx';

export const DEFAULT_TYPES = ['Pillar', 'Kitchen', 'Lindon', 'Belt', 'Roof', 'Water Tank', 'Step', 'Bathroom', 'Other'];
const METHODS = ['Cash', 'UPI', 'Bank Transfer', 'Other'];

export default function ProjectForm({ project, onClose, onSaved }) {
  const t = useT(), edit = !!project;
  const [v, setV] = useState({ client: project?.client ?? '', mobile: project?.mobile ?? '', location: project?.location ?? '',
    value: project?.value ?? '', advance: '', method: 'Cash' });
  const [types, setTypes] = useState(project?.types ?? []);
  const [extra, setExtra] = useState([]), [custom, setCustom] = useState(''), [showCustom, setShowCustom] = useState(false);
  const [err, setErr] = useState({}), [banner, setBanner] = useState(''), [busy, setBusy] = useState(false), [ask, setAsk] = useState(false);
  const all = [...new Set([...DEFAULT_TYPES, ...types, ...extra])];

  const set = k => e => {
    setV({ ...v, [k]: k === 'mobile' ? e.target.value.replace(/\D/g, '') : e.target.value });
    setErr({ ...err, [k]: '' }); setBanner('');
  };
  const toggle = n => { setTypes(types.includes(n) ? types.filter(x => x !== n) : [...types, n]); setErr({ ...err, types: '' }); };
  function addCustom() {
    const n = custom.trim();
    if (!n) return;
    const same = all.find(x => x.toLowerCase() === n.toLowerCase());
    if (!same) setExtra([...extra, n]);
    if (!types.includes(same || n)) setTypes([...types, same || n]);
    setCustom(''); setShowCustom(false); setErr({ ...err, types: '' });
  }

  function validate() {
    const e = {}, value = Number(v.value), adv = Number(v.advance) || 0;
    if (!v.client.trim()) e.client = t('Client name is required.');
    if (!/^[6-9]\d{9}$/.test(v.mobile)) e.mobile = t('Enter a valid 10-digit mobile number.');
    if (!v.location.trim()) e.location = t('Project location is required.');
    if (!(value > 0)) e.value = t('Enter a positive project value.');
    else if (edit && value < project.received) e.value = `${t('Value cannot be less than the amount already received')} (${inr(project.received)}).`;
    if (!edit && (adv < 0 || adv > value)) e.advance = t('Advance amount cannot exceed total project value.');
    if (!types.length) e.types = t('Select at least one project type.');
    return e;
  }

  async function save() {
    setBusy(true); setBanner('');
    try {
      const body = { client: v.client.trim(), mobile: v.mobile, location: v.location.trim(), value: Number(v.value), types };
      const saved = edit ? await api(`/projects/${project._id}`, body, 'PUT')
        : await api('/projects', { ...body, advance: Number(v.advance) || 0, date: today(), method: v.method });
      onSaved(saved);
    } catch (x) { setBanner(x.message); setAsk(false); setBusy(false); }
  }
  function submit(e) {
    e.preventDefault();
    const er = validate(); setErr(er);
    if (Object.keys(er).length) return;
    edit ? setAsk(true) : save();
  }

  return <>
    <Modal onClose={onClose} onSubmit={submit}
      title={t(edit ? 'Edit Project Details' : 'Add New Project')}
      subtitle={t(edit ? 'Update client details, project budget, or work types.' : 'Enter client details, project budget, and construction work types.')}
      footer={<>
        <button type="button" className="btn" onClick={onClose}>{t('cancel')}</button>
        <button type="submit" className="btn btn-primary" disabled={busy}>{t(edit ? 'Save Changes' : 'Save Project')}</button>
      </>}>
      {banner && <div role="alert" className="flex items-start gap-3 p-3.5 rounded-lg bg-red-100 text-red-900 border border-red-700/20"><I name="alert" className="w-5 h-5 shrink-0" /><p className="text-[13px]">{banner}</p></div>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label={t('Client Name')} required error={err.client}>
          <input className={`inp ${err.client ? 'inp-error' : ''}`} value={v.client} onChange={set('client')} placeholder="e.g., Rajesh Verma" />
        </Field>
        <Field label={t('Mobile Number')} required error={err.mobile}>
          <div className={`field ${err.mobile ? 'field-error' : ''}`}>
            <span className="field-prefix">+91</span>
            <input className="bare-input px-3.5 py-2.5 tabular-nums" type="tel" inputMode="numeric" maxLength={10} value={v.mobile} onChange={set('mobile')} placeholder="98230 00000" />
          </div>
        </Field>
      </div>
      <Field label={t('Project Location')} required error={err.location}>
        <input className={`inp ${err.location ? 'inp-error' : ''}`} value={v.location} onChange={set('location')} placeholder="e.g., Aundh, Pune" />
      </Field>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label={t('Project Value (INR)')} required error={err.value}>
          <Money value={v.value} onChange={set('value')} min="1" error={err.value} />
        </Field>
        {!edit && <Field label={t('Advance Amount (INR)')} error={err.advance}>
          <Money value={v.advance} onChange={set('advance')} min="0" error={err.advance} />
        </Field>}
      </div>
      {!edit && Number(v.advance) > 0 && <Field label={t('Advance payment method')}>
        <select className="inp" value={v.method} onChange={set('method')}>{METHODS.map(m => <option key={m} value={m}>{m}</option>)}</select>
      </Field>}

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">{t('Project Type')} <span className="text-red-700">*</span></span>
          <button type="button" className="btn btn-sm" onClick={() => setShowCustom(true)}><I name="plus" /> {t('Add New Type')}</button>
        </div>
        <div className="flex flex-wrap gap-2">
          {all.map(n => (
            <label key={n} className={`type-chip ${types.includes(n) ? 'type-chip-on' : ''}`}>
              <input type="checkbox" className="check-box" checked={types.includes(n)} onChange={() => toggle(n)} /> {n}
            </label>
          ))}
        </div>
        {err.types && <span role="alert" className="text-[13px] text-red-700">{err.types}</span>}
        {showCustom && (
          <div className="p-3 rounded-lg border border-slate-300 bg-slate-50 flex flex-col gap-2">
            <span className="text-sm font-medium">{t('New Project Type Name')}</span>
            <input className="inp" autoFocus value={custom} placeholder="e.g., Compound Wall" onChange={e => setCustom(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCustom(); } }} />
            <div className="flex gap-2">
              <button type="button" className="btn btn-sm btn-primary" onClick={addCustom}>{t('Add')}</button>
              <button type="button" className="btn btn-sm" onClick={() => { setShowCustom(false); setCustom(''); }}>{t('cancel')}</button>
            </div>
          </div>
        )}
      </div>
    </Modal>
    {ask && <Confirm title={t('Confirm Project Changes?')} confirmLabel={t('Confirm & Save')} busy={busy} onCancel={() => setAsk(false)} onConfirm={save}
      text={`${t('Are you sure you want to save these updates to')} ${project.client}?`} />}
  </>;
}
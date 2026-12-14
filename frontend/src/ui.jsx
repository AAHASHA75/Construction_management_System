import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api.js';
export const T = createContext(k => k);
export const useT = () => useContext(T);
export function useData(path) {
  const [data, setData] = useState(), [error, setError] = useState(''), [n, setN] = useState(0);
  useEffect(() => { api(path).then(d => { setData(d); setError(''); }, e => setError(e.message)); }, [path, n]);
  return { data, error, reload: () => setN(x => x + 1) };
}
export const State = ({ error, reload }) => error
  ? <p role="alert">{error} <button onClick={reload}>↻</button></p> : <p>{useT()('loading')}</p>;
// field: [key, type, default, options]
// field: [key, type, default, options]   (popup form used by the Employees screens)
export function Form({ title, fields, submit, onSubmit, onCancel }) {
  const t = useT(), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  useEffect(() => {
    const onKey = e => e.key === 'Escape' && onCancel?.();
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [onCancel]);
  async function handle(e) {
    e.preventDefault(); setBusy(true); setError('');
    const data = Object.fromEntries(new FormData(e.target));
    fields.forEach(([k, type]) => { if (type === 'checkbox') data[k] = k in data; });
    try { await onSubmit(data); } catch (x) { setError(x.message); }
    setBusy(false);
  }
  return <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto noprint">
    <form role="dialog" aria-modal="true" aria-label={title ? t(title) : undefined} onSubmit={handle}
      className="bg-white text-slate-900 rounded-2xl border border-slate-300 shadow-xl w-full max-w-lg my-auto overflow-hidden">
      <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-300">
        <h2 className="login-heading text-xl font-semibold">{title ? t(title) : t(submit)}</h2>
        {onCancel && <button type="button" className="btn btn-icon btn-ghost" aria-label="Close" onClick={onCancel}><svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg></button>}
      </div>
      <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
        {fields.map(([k, type = 'text', value, options]) => type === 'checkbox'
          ? <label key={k} className="flex items-center gap-2.5 text-sm font-medium sm:col-span-2">
            <input name={k} type="checkbox" className="check-box" defaultChecked={value} />{t(k)}
          </label>
          : <label key={k} className={`flex flex-col gap-1.5 ${k === 'note' ? 'sm:col-span-2' : ''}`}>
            <span className="text-sm font-medium">{t(k)}{!['note', 'advance'].includes(k) && <span className="text-red-700"> *</span>}</span>
            {options
              ? <select name={k} className="inp" defaultValue={value}>{options.map(o => <option key={o} value={o}>{t(o)}</option>)}</select>
              : <input name={k} className="inp" list={k === 'role' ? 'roles' : undefined} type={type} defaultValue={value} step="any"
                required={!['note', 'advance'].includes(k)} />}
          </label>)}
      </div>
      {error && <p role="alert" className="px-6 pb-4 text-sm text-red-700">{error}</p>}
      <div className="flex justify-end gap-3 px-6 py-4 bg-slate-50 border-t border-slate-300">
        {onCancel && <button type="button" className="btn" onClick={onCancel}>{t('cancel')}</button>}
        <button className="btn btn-primary" disabled={busy}>{t(submit)}</button>
      </div>
    </form>
  </div>;
}


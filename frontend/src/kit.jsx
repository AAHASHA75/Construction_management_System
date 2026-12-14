import { useEffect } from 'react';
import { useT } from './ui.jsx';

/* ---------- icons (inline, no extra package) ---------- */
const paths = {
  building: <><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" /><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" /><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" /><path d="M10 6h4M10 10h4M10 14h4M10 18h4" /></>,
  layout: <><rect width="7" height="9" x="3" y="3" rx="1" /><rect width="7" height="5" x="14" y="3" rx="1" /><rect width="7" height="9" x="14" y="12" rx="1" /><rect width="7" height="5" x="3" y="16" rx="1" /></>,
  folder: <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></>,
  rupee: <><path d="M6 3h12M6 8h12M6 13l8.5 8M6 13h3" /><path d="M9 13c6.7 0 6.7-10 0-10" /></>,
  wallet: <><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" /><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" /></>,
  clock: <><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>,
  check: <><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></>,
  alert: <><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></>,
  search: <><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></>,
  plus: <path d="M5 12h14M12 5v14" />,
  x: <path d="M18 6 6 18M6 6l12 12" />,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  mapPin: <><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></>,
  phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" />,
  calendar: <><path d="M8 2v4M16 2v4" /><rect width="18" height="18" x="3" y="4" rx="2" /><path d="M3 10h18" /></>,
  pencil: <path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />,
  trash: <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />,
  download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5M12 15V3" /></>,
  back: <path d="m12 19-7-7 7-7M19 12H5" />,
  forward: <path d="M5 12h14m-7-7 7 7-7 7" />,
  grid: <><rect width="7" height="7" x="3" y="3" rx="1" /><rect width="7" height="7" x="14" y="3" rx="1" /><rect width="7" height="7" x="14" y="14" rx="1" /><rect width="7" height="7" x="3" y="14" rx="1" /></>,
  table: <><rect width="18" height="18" x="3" y="3" rx="2" /><path d="M3 9h18M3 15h18M12 3v18" /></>,
  logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5M21 12H9" /></>,
    utensils: <><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" /><path d="M7 2v20" /><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" /></>,
  bike: <><circle cx="18.5" cy="17.5" r="3.5" /><circle cx="5.5" cy="17.5" r="3.5" /><circle cx="15" cy="5" r="1" /><path d="M12 17.5V14l-3-3 4-3 2 3h2" /></>,
    power: <><path d="M12 2v10" /><path d="M18.4 6.6a9 9 0 1 1-12.77.04" /></>,
  restore: <><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></>,
    userPlus: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M19 8v6M22 11h-6" /></>,
  userCheck: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="m16 11 2 2 4-4" /></>,
  userX: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="m17 8 5 5M22 8l-5 5" /></>,
  calendarCheck: <><path d="M8 2v4M16 2v4" /><rect width="18" height="18" x="3" y="4" rx="2" /><path d="M3 10h18" /><path d="m9 16 2 2 4-4" /></>,
};
export const I = ({ name, className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
);

/* ---------- small helpers ---------- */
export const code = p => 'PRJ-' + p._id.slice(-4).toUpperCase();
export const doneOn = p => ([...(p.history || [])].reverse().find(h => h.action === 'completed')?.at || p.updatedAt || '').slice(0, 10);

/* ---------- form pieces ---------- */
export const Field = ({ label, error, required, children }) => (
  <label className="flex flex-col gap-1.5">
    <span className="text-sm font-medium">{label}{required && <span className="text-red-700"> *</span>}</span>
    {children}
    {error && <span role="alert" className="text-[13px] text-red-700">{error}</span>}
  </label>
);
export const Money = ({ error, ...props }) => (
  <div className="relative">
    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600">₹</span>
    <input type="number" className={`inp inp-money tabular-nums ${error ? 'inp-error' : ''}`} {...props} />
  </div>
);

/* ---------- popup window with title, body and footer buttons ---------- */
export function Modal({ title, subtitle, onClose, onSubmit, children, footer, wide }) {
  useEffect(() => {
    const onKey = e => e.key === 'Escape' && onClose();
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto noprint">
      <form role="dialog" aria-modal="true" noValidate onSubmit={onSubmit}
                className={`app-modal bg-white text-slate-900 rounded-2xl border border-slate-300 shadow-xl w-full ${wide ? 'max-w-2xl' : 'max-w-lg'} my-auto overflow-hidden`}>
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-300">
          <div>
            <h2 className="login-heading text-xl font-semibold">{title}</h2>
            {subtitle && <p className="text-[13px] text-slate-600 mt-0.5">{subtitle}</p>}
          </div>
          <button type="button" className="btn btn-icon btn-ghost" aria-label="Close" onClick={onClose}><I name="x" className="w-5 h-5" /></button>
        </div>
        <div className="p-6 flex flex-col gap-5">{children}</div>
        <div className="flex justify-end gap-3 px-6 py-4 bg-slate-50 border-t border-slate-300">{footer}</div>
      </form>
    </div>
  );
}

/* ---------- "Are you sure?" dialog (tone: danger | warning | info | navy) ---------- */
const TONES = {
  danger: ['bg-red-100 text-red-700', 'btn-danger'],
  warning: ['bg-amber-100 text-amber-800', 'btn-warning'],
  info: ['bg-sky-100 text-sky-900', 'btn-primary'],
  navy: ['bg-blue-100 text-blue-900', 'btn-navy'],
};
export function Confirm({ title, text, confirmLabel, danger, busy, onConfirm, onCancel, tone, icon = 'alert', children }) {
  const t = useT();
  const [iconCls, btnCls] = tone ? TONES[tone] : danger ? TONES.danger : ['bg-amber-100 text-amber-800', 'btn-primary'];
  return (
    <div className="fixed inset-0 z-[60] bg-slate-900/50 flex items-center justify-center p-4 noprint">
      <div role="alertdialog" aria-modal="true" className="bg-white text-slate-900 rounded-2xl border border-slate-300 shadow-xl w-full max-w-md p-6">
        <div className="flex gap-4">
          <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${iconCls}`}>
            <I name={icon} className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">{title}</h3>
            <p className="text-sm text-slate-600 mt-1">{text}</p>
            {children}
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button type="button" className="btn" disabled={busy} onClick={onCancel}>{t('cancel')}</button>
          <button type="button" className={`btn ${btnCls}`} disabled={busy} onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
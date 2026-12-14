import { useState } from 'react';
import { I } from './kit.jsx';
import { useT } from './ui.jsx';

const items = [['dashboard', 'layout'], ['projects', 'folder'], ['employees', 'users'], ['reports', 'table']];

export default function Shell({ user, page, setPage, lang, setLang, onLogout, children }) {
  const t = useT(), [open, setOpen] = useState(false);
  const go = k => { setPage(k); setOpen(false); };
  const initials = (user.name || 'O').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="app flex">
      {open && <div className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden noprint" onClick={() => setOpen(false)} />}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-brand text-white flex flex-col transition-transform lg:static lg:translate-x-0 lg:shrink-0 ${open ? '' : '-translate-x-full'}`}>
        <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
          <div className="w-10 h-10 rounded-lg bg-ocean flex items-center justify-center shrink-0"><I name="building" className="w-5 h-5" /></div>
          <div className="min-w-0">
            <p className="login-heading font-semibold truncate">{user.businessName}</p>
            <p className="text-xs text-blue-50">{t('Construction Manager')}</p>
          </div>
        </div>
        <div role="navigation" aria-label="Main navigation" className="flex-1 px-3 py-4 flex flex-col gap-1">
          {items.map(([k, icon]) => (
            <button key={k} type="button" className="side-link" aria-current={page === k ? 'page' : undefined} onClick={() => go(k)}>
              <I name={icon} /> {t(k)}
            </button>
          ))}
        </div>
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 px-2 py-1.5 rounded-lg bg-white/5">
            <div className="w-9 h-9 rounded-full bg-ocean flex items-center justify-center text-xs font-semibold shrink-0">{initials}</div>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{user.name}</p>
              <p className="text-xs text-blue-50">{t('Business Owner')}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="sticky top-0 z-20 bg-white border-b border-slate-300 px-4 lg:px-6 py-3 flex items-center justify-between gap-4 noprint">
          <div className="flex items-center gap-3">
            <button type="button" className="btn btn-icon lg:hidden" aria-label="Menu" onClick={() => setOpen(true)}><I name="menu" className="w-5 h-5" /></button>
            <div>
              <p className="text-xs text-slate-600">{t('Home')} › {t(page)}</p>
              <p className="login-heading text-lg font-semibold leading-6">{t(page)}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <select aria-label="Language" className="inp inp-auto" value={lang} onChange={e => setLang(e.target.value)}>
              <option value="en">English</option><option value="ta">தமிழ்</option>
            </select>
            <button type="button" className="btn btn-sm" onClick={onLogout}><I name="logout" /> <span className="hidden sm:inline">{t('logout')}</span></button>
          </div>
        </div>
        <div className="flex-1 p-4 lg:p-6 w-full max-w-7xl mx-auto flex flex-col gap-6">{children}</div>
      </div>
    </div>
  );
}
import { useState } from 'react';
import { api } from './api.js';
import { useT, useData, State } from './ui.jsx';
import { inr, dmy } from './i18n.js';
import { I, code, doneOn } from './kit.jsx';
import ProjectDetails from './ProjectDetails.jsx';
import ProjectForm, { DEFAULT_TYPES } from './ProjectForm.jsx';

const DAY = 864e5;
const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
const started = p => dmy((p.createdAt || '').slice(0, 10));
const th = 'px-4 py-3';

export default function Projects({ business }) {
  const t = useT(), { data, error, reload } = useData('/projects');
  const [tab, setTab] = useState('current'), [view, setView] = useState('cards'), [id, setId] = useState(), [adding, setAdding] = useState(false);
  const [f, setF] = useState({ q: '', type: '', date: '', sort: 'latest' }), [toast, setToast] = useState('');
  if (!data || error) return <State error={error} reload={reload} />;

  const say = m => { setToast(m); setTimeout(() => setToast(''), 3200); };
  const toastBox = toast && <div role="status" className="fixed bottom-5 right-5 z-[70] flex items-center gap-3 px-4 py-3 rounded-xl bg-brand text-white shadow-lg noprint">
    <I name="check" /><span className="text-sm">{toast}</span></div>;
  const project = data.find(x => x._id === id);
  if (project) return <>
    <ProjectDetails project={project} business={business} onBack={() => setId()} reload={reload} say={say} />
    {toastBox}
  </>;

  const cur = data.filter(x => x.status === 'current'), done = data.filter(x => x.status === 'completed');
  const kpis = [
    ['Total Projects', data.length, 'folder', 'text-slate-900', 'bg-blue-50 text-brand'],
    ['Current Projects', cur.length, 'building', 'text-ocean', 'bg-sky-100 text-sky-900'],
    ['Completed Projects', done.length, 'check', 'text-green-700', 'bg-green-100 text-green-800'],
    ['Total Project Value', inr(sum(data, x => x.value)), 'rupee', 'text-brand', 'bg-blue-50 text-brand'],
    ['Total Amount Received', inr(sum(data, x => x.received)), 'wallet', 'text-green-700', 'bg-green-100 text-green-800'],
    ['Total Outstanding Amount', inr(sum(data, x => x.balance)), 'clock', 'text-amber-700', 'bg-amber-100 text-amber-800'],
  ];

  const q = f.q.trim().toLowerCase(), now = Date.now();
  const inDate = x => !f.date || (f.date === 'year'
    ? new Date(x.createdAt).getFullYear() === new Date().getFullYear()
    : now - new Date(x.createdAt) <= (f.date === 'last30' ? 30 : 90) * DAY);
  const list = data
    .filter(x => x.status === tab && (!q || `${x.client} ${x.location}`.toLowerCase().includes(q)) && (!f.type || x.types.includes(f.type)) && inDate(x))
    .toSorted((a, b) => f.sort === 'high' ? b.value - a.value : f.sort === 'low' ? a.value - b.value : b.createdAt.localeCompare(a.createdAt));
  const typeOptions = [...new Set([...DEFAULT_TYPES, ...data.flatMap(x => x.types)])];
  const set = k => e => setF({ ...f, [k]: e.target.value });

  async function restore(x) {
    try { await api(`/projects/${x._id}/status`, { status: 'current' }); reload(); say(`${x.client}: ${t('Project restored to current.')}`); }
    catch (e) { say(e.message); }
  }

  const pct = x => x.value ? Math.round(x.received / x.value * 100) : 0;
  const chip = (x, i) => <span key={i} className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">{x}</span>;

  return <>
    {/* Title + add button */}
    <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 className="login-heading text-2xl font-bold">{t('projects')}</h1>
        <p className="text-sm text-slate-600 mt-0.5">{t('Manage your construction projects and track payments.')}</p>
      </div>
      <button type="button" className="btn btn-primary" onClick={() => setAdding(true)}><I name="plus" /> {t('Add New Project')}</button>
    </section>

    {/* 6 summary cards */}
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {kpis.map(([k, v, icon, color, box]) => (
        <div key={k} className="panel p-5 flex items-center justify-between gap-4">
          <div><p className="text-xs text-slate-600">{t(k)}</p><p className={`login-heading text-2xl font-bold mt-1 tabular-nums ${color}`}>{v}</p></div>
          <span className={`w-11 h-11 rounded-lg flex items-center justify-center shrink-0 ${box}`}><I name={icon} className="w-5 h-5" /></span>
        </div>
      ))}
    </section>

    {/* Tabs, filters, list */}
    <section className="panel overflow-hidden">
      <div className="px-5 pt-3 border-b border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div role="tablist" className="flex gap-2">
          {[['current', cur.length], ['completed', done.length]].map(([k, n]) => (
            <button key={k} role="tab" aria-selected={tab === k} className="tab" onClick={() => setTab(k)}>
              {t(k === 'current' ? 'Current Projects' : 'Completed Projects')}
              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-xs tabular-nums">{n}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 pb-2 sm:pb-0">
          <span className="text-xs text-slate-600 mr-2">{t('View')}:</span>
          {[['cards', 'grid', 'Cards'], ['table', 'table', 'Table']].map(([k, icon, label]) => (
            <button key={k} type="button" aria-pressed={view === k} className={`btn btn-sm ${view === k ? 'btn-navy' : ''}`} onClick={() => setView(k)}><I name={icon} /> {t(label)}</button>
          ))}
        </div>
      </div>

      <div className="p-4 bg-slate-50 border-b border-slate-300 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"><I name="search" /></span>
          <input type="search" className="inp inp-search" placeholder={t('Search by client name...')} value={f.q} onChange={set('q')} />
        </div>
        <select className="inp" aria-label={t('Project Type')} value={f.type} onChange={set('type')}>
          <option value="">{t('All Project Types')}</option>{typeOptions.map(x => <option key={x} value={x}>{x}</option>)}
        </select>
        <select className="inp" aria-label={t('date')} value={f.date} onChange={set('date')}>
          <option value="">{t('All Dates')}</option><option value="last30">{t('Last 30 Days')}</option>
          <option value="last90">{t('Last 90 Days')}</option><option value="year">{t('This Year')}</option>
        </select>
        <select className="inp" aria-label="Sort" value={f.sort} onChange={set('sort')}>
          <option value="latest">{t('Sort: Latest Projects')}</option><option value="high">{t('Sort: Highest Value')}</option><option value="low">{t('Sort: Lowest Value')}</option>
        </select>
      </div>

      <div className="p-5">
        {!list.length ? (
          <div className="py-12 text-center flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center"><I name="search" className="w-6 h-6" /></div>
            <p className="font-semibold">{t('No matching projects found')}</p>
            <p className="text-sm text-slate-600">{t('Try clearing your search or filter criteria, or add a new project.')}</p>
            <button type="button" className="btn" onClick={() => setF({ q: '', type: '', date: '', sort: 'latest' })}>{t('Clear Filters')}</button>
          </div>
        ) : view === 'cards' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
            {list.map(x => tab === 'current' ? (
              <div key={x._id} role="button" tabIndex={0} className="panel proj-card flex flex-col justify-between gap-4" onClick={() => setId(x._id)} onKeyDown={e => e.key === 'Enter' && setId(x._id)}>
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div><h3 className="text-lg font-semibold">{x.client}</h3><p className="text-[13px] text-slate-600 tabular-nums">+91 {x.mobile}</p></div>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-sky-100 text-sky-900 shrink-0">{t('Ongoing')}</span>
                  </div>
                  <p className="flex items-center gap-1.5 text-[13px] text-slate-600 mt-2.5"><I name="mapPin" className="w-3.5 h-3.5" /> {x.location}</p>
                  <div className="flex flex-wrap gap-1.5 mt-3">{x.types.map(chip)}</div>
                </div>
                <div className="pt-3 border-t border-slate-300 flex flex-col gap-3">
                  <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden"><div className="h-full rounded-full bg-green-700" style={{ width: pct(x) + '%' }} /></div>
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    {[['Total', x.value, ''], ['received', x.received, 'text-green-700'], ['balance', x.balance, 'text-amber-700']].map(([k, v, c]) => (
                      <div key={k}><span className="block text-xs text-slate-600">{t(k)}</span><span className={`font-semibold tabular-nums ${c}`}>{inr(v)}</span></div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span className="tabular-nums">{t('Created')}: {started(x)}</span>
                    <span className="text-ocean font-medium inline-flex items-center gap-1">{t('View Details')} <I name="forward" className="w-3.5 h-3.5" /></span>
                  </div>
                </div>
              </div>
            ) : (
              <div key={x._id} className="panel p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div><h3 className="text-lg font-semibold">{x.client}</h3><p className="text-[13px] text-slate-600">{x.location}</p></div>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-900 shrink-0">{t('completed')}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 mt-4 py-3 border-y border-slate-300">
                    <div><span className="block text-xs text-slate-600">{t('Project Value')}</span><span className="font-semibold tabular-nums">{inr(x.value)}</span></div>
                    <div><span className="block text-xs text-slate-600">{t('Completed On')}</span><span className="tabular-nums">{dmy(doneOn(x))}</span></div>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button type="button" className="btn btn-sm" onClick={() => restore(x)}>{t('Restore to Current')}</button>
                  <button type="button" className="btn btn-sm btn-navy" onClick={() => setId(x._id)}>{t('View Details')}</button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-300 rounded-lg">
            <table className="tbl">
              <thead><tr>
                {(tab === 'current' ? ['Client', 'Location', 'Project Types', 'Total Value', 'received', 'balance', 'Created'] : ['Client', 'Location', 'Project Value', 'Completed On', 'Actions']).map(k => <th key={k} className={th}>{t(k)}</th>)}
              </tr></thead>
              <tbody>
                {list.map(x => tab === 'current' ? (
                  <tr key={x._id} className="row-click" onClick={() => setId(x._id)}>
                    <td><b>{x.client}</b><div className="text-[13px] text-slate-600 tabular-nums">+91 {x.mobile}</div></td>
                    <td className="text-slate-600">{x.location}</td>
                    <td className="text-slate-600">{x.types.join(', ')}</td>
                    <td className="font-semibold tabular-nums">{inr(x.value)}</td>
                    <td className="font-semibold text-green-700 tabular-nums">{inr(x.received)}</td>
                    <td className="font-semibold text-amber-700 tabular-nums">{inr(x.balance)}</td>
                    <td className="text-slate-600 tabular-nums">{started(x)}</td>
                  </tr>
                ) : (
                  <tr key={x._id}>
                    <td><b>{x.client}</b></td>
                    <td className="text-slate-600">{x.location}</td>
                    <td className="font-semibold tabular-nums">{inr(x.value)}</td>
                    <td className="tabular-nums">{dmy(doneOn(x))}</td>
                    <td><div className="flex gap-2">
                      <button type="button" className="btn btn-sm btn-navy" onClick={() => setId(x._id)}>{t('View Details')}</button>
                      <button type="button" className="btn btn-sm" onClick={() => restore(x)}>{t('restore')}</button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>

    {adding && <ProjectForm onClose={() => setAdding(false)} onSaved={() => { setAdding(false); reload(); say(t('Project added.')); }} />}
    {toastBox}
  </>;
}
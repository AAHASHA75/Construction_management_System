import { useState } from 'react';
import { useT, useData, State } from './ui.jsx';
import { I } from './kit.jsx';
import { inr, dmy, today } from './i18n.js';
import { ROLES, UNITS, sum, Banner, EmployeeModal } from './EmployeeModals.jsx';
import EmployeeDetails from './EmployeeDetails.jsx';
import AttendanceCalendar from './AttendanceCalendar.jsx';

const Stat = ({ label, value }) => <div className="panel p-4"><p className="text-[13px] text-slate-600">{label}</p><p className="text-2xl font-semibold mt-1 tabular-nums">{value}</p></div>;

function EmployeeCard({ x, onView }) {
  const t = useT(), dates = x.attendance.map(a => a.date).sort();
  return <article className="panel p-5 flex flex-col gap-3">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0"><h3 className="font-semibold truncate">{x.name}</h3><p className="text-sm text-slate-600">{x.role}</p></div>
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${x.working ? 'bg-green-100 text-green-900' : 'bg-slate-200 text-slate-700'}`}>{x.working ? 'ON' : 'OFF'}</span>
    </div>
    <p className="text-sm text-slate-600 flex items-center gap-2"><I name="phone" /> +91 {x.mobile}</p>
    <div className="grid grid-cols-2 gap-3 text-sm">
      <div><p className="text-xs text-slate-600">{t('Daily Salary')}</p><b>{inr(x.wage)}</b></div>
      {x.working
        ? <div><p className="text-xs text-slate-600">{t('Payable')}</p><b>{inr(x.summary.balance)}</b></div>
        : <div><p className="text-xs text-slate-600">{t('Days Worked')}</p><b>{x.attendance.filter(a => a.type !== 'absent').length} days</b></div>}
    </div>
    {!x.working && dates.length > 0 && <p className="text-xs text-slate-600">{t('Period')}: {dmy(dates[0])} {t('to')} {dmy(dates.at(-1))}</p>}
    <button type="button" className="btn btn-sm mt-auto" onClick={onView}>{t(x.working ? 'View Details' : 'View Complete History')}</button>
  </article>;
}

export default function Employees() {
  const t = useT(), { data, error, reload } = useData('/employees');
  const [view, setView] = useState({}), [working, setWorking] = useState(true), [adding, setAdding] = useState(false);
  const [q, setQ] = useState(''), [role, setRole] = useState(''), [sort, setSort] = useState('name'), [msg, setMsg] = useState();
  if (!data || error) return <State error={error} reload={reload} />;

  const notify = (text, bad) => { setMsg({ text, bad }); setTimeout(() => setMsg(), 3500); };
  const roles = [...new Set([...ROLES, ...data.map(x => x.role)])];
  const banner = msg && <Banner kind={msg.bad ? 'error' : 'success'}>{msg.text}</Banner>;
  const e = data.find(x => x._id === view.id);

  if (e && view.page === 'calendar') return <>{banner}
    <AttendanceCalendar e={e} reload={reload} notify={notify} onBack={() => setView({ id: e._id, page: 'details' })} /></>;
  if (e) return <>{banner}
    <EmployeeDetails e={e} roles={roles} reload={reload} notify={notify} onBack={() => setView({})} onCalendar={() => setView({ id: e._id, page: 'calendar' })} /></>;

  const month = today().slice(0, 7);
  const count = w => data.filter(x => x.working === w).length;
  const list = data.filter(x => x.working === working && (!role || x.role === role) && (x.name.toLowerCase().includes(q.toLowerCase()) || x.mobile.includes(q)))
    .sort((a, b) => sort === 'name' ? a.name.localeCompare(b.name) : sort === 'high' ? b.wage - a.wage : a.wage - b.wage);

  return <>
    {banner}
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="login-heading text-2xl font-bold">{t(working ? 'Working Employees' : 'Not Working Employees')}</h1>
        <p className="text-sm text-slate-600 mt-1">{t(working ? 'Manage employees, daily attendance and salary payments.'
          : 'Employees whose working status is OFF. Attendance and salary actions are disabled; complete history remains accessible.')}</p>
      </div>
      <button type="button" className="btn btn-primary" onClick={() => setAdding(true)}><I name="plus" /> {t('Add New Employee')}</button>
    </div>

    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
      <Stat label={t('totalEmployees')} value={data.length} />
      <Stat label={t('working')} value={count(true)} />
      <Stat label={t('notWorking')} value={count(false)} />
      <Stat label={t('pending')} value={inr(sum(data, x => Math.max(x.summary.balance, 0)))} />
      <Stat label={t('monthDays')} value={sum(data, x => sum(x.attendance.filter(a => a.date.startsWith(month)), a => UNITS[a.type]))} />
    </div>

    <div role="tablist" className="flex border-b border-slate-300">
      {[true, false].map(w => <button key={String(w)} role="tab" type="button" className="tab" aria-selected={working === w} onClick={() => setWorking(w)}>
        {t(w ? 'Working Employees' : 'Not Working Employees')} <span className="px-2 rounded-full bg-slate-100 text-xs">{count(w)}</span></button>)}
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
      <div className="relative"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"><I name="search" /></span>
        <input className="inp inp-search" placeholder={t('Search by name or mobile...')} value={q} onChange={ev => setQ(ev.target.value)} /></div>
      <select className="inp" value={role} onChange={ev => setRole(ev.target.value)}><option value="">{t('allRoles')}</option>{roles.map(r => <option key={r}>{r}</option>)}</select>
      <select className="inp" value={sort} onChange={ev => setSort(ev.target.value)}>{['name', 'high', 'low'].map(k => <option key={k} value={k}>{t('sort_' + k)}</option>)}</select>
    </div>

    {list.length
      ? <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">{list.map(x => <EmployeeCard key={x._id} x={x} onView={() => setView({ id: x._id, page: 'details' })} />)}</div>
      : <p className="panel p-8 text-center text-slate-600">{t('empty')}</p>}

    {adding && <EmployeeModal roles={roles} onClose={() => setAdding(false)} onSaved={m => { setAdding(false); reload(); notify(m); }} />}
  </>;
}
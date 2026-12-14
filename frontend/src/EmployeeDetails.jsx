import { useState } from 'react';
import { api } from './api.js';
import { useT } from './ui.jsx';
import { I, Confirm } from './kit.jsx';
import { inr, dmy, today } from './i18n.js';
import { UNITS, Chip, OnOff, AttendanceModal, MoneyModal, SettleModal, EmployeeModal } from './EmployeeModals.jsx';

const Card = ({ label, value, icon }) => (
  <article className="panel p-4 flex items-start justify-between gap-3">
    <div><p className="text-[13px] text-slate-600">{label}</p><p className="text-2xl font-semibold mt-1 tabular-nums">{value}</p></div>
    {icon && <span className="w-9 h-9 rounded-lg bg-sky-100 text-ocean flex items-center justify-center"><I name={icon} /></span>}
  </article>
);
const Row = ({ label, value, bold }) => (
  <div className={`flex justify-between gap-4 py-2 ${bold ? 'font-semibold border-t border-slate-300 mt-1 pt-3' : ''}`}>
    <span>{label}</span><span className="tabular-nums">{value}</span>
  </div>
);

export default function EmployeeDetails({ e, roles, onBack, onCalendar, reload, notify }) {
  const t = useT(), [modal, setModal] = useState(), [tab, setTab] = useState('att'), [busy, setBusy] = useState(false);
  const s = e.summary, open = e.attendance.filter(x => !x.settled), dates = open.map(x => x.date).sort();
  const days = open.filter(x => x.type !== 'absent').length;
  const done = msg => { setModal(); reload(); if (typeof msg === 'string') notify(msg); };

    const changeStatus = async () => {
    setBusy(true);
    try {
      await api(`/employees/${e._id}`, { name: e.name, mobile: e.mobile, wage: e.wage, role: e.role, joined: e.joined, working: !e.working }, 'PUT');
      done('Working status changed.');
    } catch (x) { notify(x.message, true); setModal(); }
    setBusy(false);
  };
  
  const actions = [
    ['att', 'calendar', 'Mark Attendance', 'btn-primary', true], ['salary', 'rupee', 'Add Salary', '', true],
    ['advance', 'wallet', 'Add Advance Salary', '', true], ['settle', 'check', 'Settle Salary', 'btn-success', true],
    ['edit', 'pencil', 'Edit Details', '', false], ['status', 'restore', 'Change Status', '', false],
  ];
  const tabs = [['att', 'Attendance History'], ['pay', 'Salary Payment History'], ['per', 'Salary Period History']];

  return <>
    <div><button type="button" className="btn btn-sm" onClick={onBack}><I name="back" /> {t('Back to Employees')}</button></div>

    <section className="panel p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="login-heading text-2xl font-bold">{e.name}</h1>
          <span className="px-2.5 py-1 rounded-full bg-sky-100 text-sky-900 text-xs font-medium">{e.role}</span>
          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${e.working ? 'bg-green-100 text-green-900' : 'bg-slate-200 text-slate-700'}`}>
            {e.working ? 'Working (ON)' : 'Not Working (OFF)'}</span>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-1 mt-2 text-sm text-slate-600">
          <span className="flex items-center gap-1.5"><I name="phone" /> +91 {e.mobile}</span>
          <span className="flex items-center gap-1.5"><I name="rupee" /> {t('Daily Salary')}: <b>{inr(e.wage)}</b></span>
          <span className="flex items-center gap-1.5"><I name="calendar" /> {t('Joined')}: {dmy(e.joined)}</span>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {actions.filter(a => e.working || !a[4]).map(([k, icon, label, cls]) => (
          <button key={k} type="button" className={`btn btn-sm ${cls}`} onClick={() => setModal(k)}><I name={icon} /> {t(label)}</button>
        ))}
      </div>
    </section>

    <section aria-label="Summary" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <Card label={t('Total Attendance Days')} value={`${days} Days`} />
      <Card label={t('Current Period Units')} value={`${s.units} Units`} />
      <Card label={t('Total Salary Earned')} value={inr(s.earned)} />
      <Card label={t('Total Salary Paid')} value={inr(s.paid + s.advance)} />
      <Card label={t('Outstanding Salary')} value={inr(s.balance)} />
      <Card label={t('Total Advance Salary')} value={inr(s.advance)} />
      <Card label={t('Total Food Days')} value={`${s.food} Days`} icon="utensils" />
      <Card label={t('Total Bike Days')} value={`${s.bike} Days`} icon="bike" />
    </section>

    <section className="panel p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
        <div>
          <h2 className="login-heading text-lg font-semibold">{t('Salary Ledger & Calculation')}</h2>
          <p className="text-sm text-slate-600">{dates.length ? `${t('Current Period')}: ${dmy(dates[0])} ${t('to')} ${dmy(dates.at(-1))}` : t('No open entries in the current period.')}</p>
        </div>
        <button type="button" className="btn btn-sm" onClick={onCalendar}><I name="calendar" /> {t('Open Full Attendance Calendar')}</button>
      </div>
      <div className="text-sm max-w-xl">
        {s.carried !== 0 && <Row label={t('Carried Forward')} value={inr(s.carried)} />}
        <Row label={t('Earned Salary')} value={inr(s.earned)} />
        <Row label={t('Regular Payments Made')} value={'− ' + inr(s.paid)} />
        <Row label={t('Advance Paid')} value={'− ' + inr(s.advance)} />
        <Row bold label={t('Remaining Salary Payable')} value={inr(s.balance)} />
      </div>
    </section>

    <section className="panel overflow-hidden">
      <div role="tablist" className="flex overflow-x-auto border-b border-slate-300 px-2">
        {tabs.map(([k, label]) => <button key={k} role="tab" type="button" className="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{t(label)}</button>)}
      </div>
      <div className="overflow-x-auto">
        {tab === 'att' && <Table empty={!e.attendance.length} head={['Date', 'Attendance Type', 'Food', 'Bike', 'Units', 'Notes']}
          rows={e.attendance.map(x => [dmy(x.date), <Chip type={x.type} />, <OnOff on={x.food} />, <OnOff on={x.bike} />, UNITS[x.type].toFixed(1), x.note])} />}
        {tab === 'pay' && <Table empty={!e.entries.length} head={['Payment Date', 'Amount', 'Payment Type', 'Method', 'Notes']}
          rows={e.entries.map(x => [dmy(x.date), inr(x.amount), x.kind === 'salary' ? 'Regular Salary' : 'Advance Salary', x.method, x.note])} />}
        {tab === 'per' && <Table empty={!e.settlements.length} head={['Period', 'Units', 'Earned', 'Paid', 'Final Balance', 'Settled On']}
          rows={[...e.settlements].reverse().map(x => [x.from ? `${dmy(x.from)} to ${dmy(x.to)}` : '—', x.units, inr(x.earned), inr(x.paid + x.advance), inr(x.balance), dmy(x.date)])} />}
      </div>
    </section>

    {modal === 'att' && <AttendanceModal employee={e} date={today()} onClose={() => setModal()} onSaved={done} />}
    {(modal === 'salary' || modal === 'advance') && <MoneyModal employee={e} kind={modal} onClose={() => setModal()} onSaved={done} />}
    {modal === 'edit' && <EmployeeModal employee={e} roles={roles} onClose={() => setModal()} onSaved={done} />}
        {modal === 'settle' && <SettleModal employee={e} onClose={() => setModal()} onSaved={done} />}
    {modal === 'status' && <Confirm tone={e.working ? 'warning' : 'info'} icon="power" busy={busy} onCancel={() => setModal()} onConfirm={changeStatus}
      title={t(e.working ? 'Change Working Status to OFF?' : 'Change Working Status to ON?')} confirmLabel={t(e.working ? 'Set Status OFF' : 'Set Status ON')}
      text={e.working ? `${e.name} ${t('will move to Not Working Employees. Attendance and salary actions will be disabled, and all history will be preserved.')}`
        : `${e.name} ${t('will move back to Working Employees. Attendance and salary actions will be enabled again.')}`} />}
  </>;
}

function Table({ head, rows, empty }) {
  const t = useT();
  if (empty) return <p className="p-6 text-sm text-slate-600">{t('empty')}</p>;
  return <table className="tbl">
    <thead><tr>{head.map(h => <th key={h}>{t(h)}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
  </table>;
}
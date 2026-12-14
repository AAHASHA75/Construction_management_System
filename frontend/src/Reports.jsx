import { useState } from 'react';
import { useT, useData, State } from './ui.jsx';
import { I } from './kit.jsx';
import { inr, dmy, today } from './i18n.js';
import { UNITS, sum } from './EmployeeModals.jsx';

const REPORTS = ['Employee-wise Salary & Attendance', 'Monthly Attendance Summary', 'Salary Settlement History'];
const pad = n => String(n).padStart(2, '0');
const lastMonths = () => Array.from({ length: 12 }, (_, i) => {
  const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
});
const monthName = ym => { const [y, m] = ym.split('-').map(Number); return new Date(y, m - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }); };

const Kpi = ({ label, value }) => <article className="panel p-4"><p className="text-[13px] text-slate-600">{label}</p><p className="text-2xl font-semibold mt-1 tabular-nums">{value}</p></article>;
function Table({ head, rows }) {
  const t = useT();
  if (!rows.length) return <p className="p-6 text-sm text-slate-600">{t('No records for this month.')}</p>;
  return <table className="tbl">
    <thead><tr>{head.map(h => <th key={h}>{t(h)}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
  </table>;
}

export default function Reports() {
  const t = useT(), { data, error, reload } = useData('/employees');
  const [ym, setYm] = useState(today().slice(0, 7)), [type, setType] = useState(REPORTS[0]);
  if (!data || error) return <State error={error} reload={reload} />;

  const now = today(), isNow = ym === now.slice(0, 7), [y, m] = ym.split('-').map(Number);
  const to = isNow ? now : `${ym}-${pad(new Date(y, m, 0).getDate())}`;
  const rows = data.map(e => {
    const a = e.attendance.filter(x => x.date.startsWith(ym)), p = e.entries.filter(x => x.date.startsWith(ym));
    const earned = sum(a, x => UNITS[x.type] * x.wage), paid = sum(p, x => x.amount);
    const n = k => a.filter(x => x.type === k).length;
    return { e, a, p, earned, paid, units: sum(a, x => UNITS[x.type]), food: a.filter(x => x.food).length, bike: a.filter(x => x.bike).length,
      full: n('full'), half: n('half'), extra: n('extra'), absent: n('absent') };
  }).filter(r => r.a.length || r.p.length).sort((x, y) => x.e.name.localeCompare(y.e.name));
  const settled = data.flatMap(e => e.settlements.filter(s => s.date.startsWith(ym)).map(s => ({ e, s })));

  return <>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="login-heading text-2xl font-bold">{t('Employee Reports')}</h1>
        <p className="text-sm text-slate-600 mt-1">{t('Period')}: {dmy(`${ym}-01`)} {t('to')} {dmy(to)}</p>
      </div>
      <button type="button" className="btn btn-navy noprint" onClick={() => window.print()}><I name="download" /> {t('Export PDF Report')}</button>
    </div>

    <section className="panel p-4 flex flex-wrap gap-4 noprint">
      <label className="flex flex-col gap-1.5 text-sm font-medium">{t('Month')}
        <select className="inp inp-auto" value={ym} onChange={ev => setYm(ev.target.value)}>{lastMonths().map(v => <option key={v} value={v}>{monthName(v)}</option>)}</select>
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium">{t('Report Type')}
        <select className="inp inp-auto" value={type} onChange={ev => setType(ev.target.value)}>{REPORTS.map(r => <option key={r} value={r}>{t(r)}</option>)}</select>
      </label>
    </section>

    <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
      <Kpi label={t('Monthly Attendance')} value={`${sum(rows, r => r.units).toFixed(1)} Units`} />
      <Kpi label={t('Monthly Salary Earned')} value={inr(sum(rows, r => r.earned))} />
      <Kpi label={t('Total Paid')} value={inr(sum(rows, r => r.paid))} />
      <Kpi label={t('Food Usage Count')} value={`${sum(rows, r => r.food)} Days`} />
      <Kpi label={t('Bike Usage Count')} value={`${sum(rows, r => r.bike)} Days`} />
    </section>

    <section className="panel overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-300"><h2 className="login-heading font-semibold">{t(type)} — {monthName(ym)}</h2></div>
      <div className="overflow-x-auto">
        {type === REPORTS[0] && <Table head={['Employee', 'Role', 'Units', 'Food / Bike', 'Earned', 'Paid', 'Pending']}
          rows={rows.map(r => [r.e.name, r.e.role, r.units.toFixed(1), `${r.food} / ${r.bike}`, inr(r.earned), inr(r.paid), inr(Math.max(r.earned - r.paid, 0))])} />}
        {type === REPORTS[1] && <Table head={['Employee', 'Role', 'Full Days', 'Half Days', '1.5 Days', 'Absent Days', 'Total Units', 'Food / Bike']}
          rows={rows.map(r => [r.e.name, r.e.role, r.full, r.half, r.extra, r.absent, r.units.toFixed(1), `${r.food} / ${r.bike}`])} />}
        {type === REPORTS[2] && <Table head={['Employee', 'Period', 'Units', 'Earned', 'Paid', 'Final Balance', 'Settled On']}
          rows={settled.map(({ e, s }) => [e.name, s.from ? `${dmy(s.from)} to ${dmy(s.to)}` : '—', s.units, inr(s.earned), inr(s.paid + s.advance), inr(s.balance), dmy(s.date)])} />}
      </div>
    </section>
  </>;
}
import { useState } from 'react';
import { useT } from './ui.jsx';
import { I } from './kit.jsx';
import { inr, dmy, today } from './i18n.js';
import { TYPES, UNITS, Chip, OnOff, sum, AttendanceModal } from './EmployeeModals.jsx';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const pad = n => String(n).padStart(2, '0');

export default function AttendanceCalendar({ e, onBack, reload, notify }) {
  const t = useT(), now = today();
  const [ym, setYm] = useState(now.slice(0, 7)), [sel, setSel] = useState(now), [mark, setMark] = useState(false);
  const [y, m] = ym.split('-').map(Number);
  const rec = Object.fromEntries(e.attendance.map(a => [a.date, a]));
  const count = new Date(y, m, 0).getDate(), offset = new Date(y, m - 1, 1).getDay();
  const month = e.attendance.filter(a => a.date.startsWith(ym));
  const r = rec[sel];
  const label = new Date(y, m - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  const go = v => { setYm(v); setSel(v === now.slice(0, 7) ? now : v + '-01'); };
  const shift = n => { const d = new Date(y, m - 1 + n, 1); go(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`); };
  const n = type => month.filter(a => a.type === type).length;
  const stats = [['Full Days', n('full')], ['Half Days', n('half')], ['1.5 Days', n('extra')], ['Absent Days', n('absent')],
    ['Total Units', sum(month, a => UNITS[a.type])], ['Food Days', month.filter(a => a.food).length],
    ['Bike Days', month.filter(a => a.bike).length], ['Earned Month', inr(sum(month, a => UNITS[a.type] * a.wage))]];
  const legend = [['full', 'Full Day'], ['half', 'Half Day'], ['extra', '1.5 Day'], ['absent', 'Absent'], ['none', 'No Record']];

  return <>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <button type="button" className="btn btn-sm" onClick={onBack}><I name="back" /> {e.name}</button>
        <h1 className="login-heading text-xl font-semibold mt-3">{t('Monthly Attendance Calendar')}</h1>
      </div>
      {e.working && <button type="button" className="btn btn-primary" onClick={() => setMark(true)}><I name="plus" /> {t('Mark Attendance')}</button>}
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <section className="panel p-5 lg:col-span-2">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <button type="button" className="btn btn-icon" aria-label="Previous month" onClick={() => shift(-1)}><I name="back" /></button>
            <span className="login-heading font-semibold min-w-36 text-center">{label}</span>
            <button type="button" className="btn btn-icon" aria-label="Next month" onClick={() => shift(1)}><I name="forward" /></button>
          </div>
          <button type="button" className="btn btn-sm" onClick={() => go(now.slice(0, 7))}>{t('Current Month')}</button>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-600 mb-4">
          {legend.map(([k, l]) => <span key={k} className="flex items-center gap-1.5"><span className={`cal-${k} inline-block w-3.5 h-3.5 rounded border`} />{t(l)}</span>)}
          <span className="flex items-center gap-1"><I name="utensils" className="w-3.5 h-3.5" /> {t('Food')}</span>
          <span className="flex items-center gap-1"><I name="bike" className="w-3.5 h-3.5" /> {t('Bike')}</span>
        </div>
        <div className="grid grid-cols-7 gap-1.5 mb-1.5 text-center text-xs font-medium text-slate-600">{DAYS.map(d => <span key={d}>{d}</span>)}</div>
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: offset }, (_, i) => <div key={'b' + i} />)}
          {Array.from({ length: count }, (_, i) => {
            const date = `${ym}-${pad(i + 1)}`, a = rec[date];
            return <button key={date} type="button" aria-pressed={sel === date} onClick={() => setSel(date)} className={`cal-day cal-${a ? a.type : 'none'}`}>
              <span className="text-sm font-semibold">{i + 1}</span>
              <span className="flex gap-1 min-h-3.5">{a?.food && <I name="utensils" className="w-3.5 h-3.5" />}{a?.bike && <I name="bike" className="w-3.5 h-3.5" />}</span>
            </button>;
          })}
        </div>
      </section>

      <aside className="panel p-5 flex flex-col gap-4 self-start">
        <div className="flex items-start justify-between gap-3">
          <div><p className="text-xs text-slate-600">{t('Attendance Record Details')}</p><h2 className="login-heading text-xl font-semibold">{dmy(sel)}</h2></div>
          {r ? <Chip type={r.type} /> : <span className="px-2.5 py-1 rounded-full bg-slate-100 border border-slate-300 text-xs">{t('No Record')}</span>}
        </div>
        <div className="flex flex-col gap-3 text-sm">
          <div className="flex justify-between"><span className="text-slate-600">{t('Attendance Type')}</span><span>{r ? `${TYPES[r.type]} (${UNITS[r.type]} unit)` : t('No Record')}</span></div>
          <div className="flex justify-between"><span className="text-slate-600">{t('Food Status')}</span><OnOff on={!!r?.food} /></div>
          <div className="flex justify-between"><span className="text-slate-600">{t('Bike Status')}</span><OnOff on={!!r?.bike} /></div>
          <div><span className="text-slate-600">{t('Attendance Notes')}</span><p className="mt-1">{r?.note || t('No attendance marked for this date.')}</p></div>
        </div>
        {e.working && sel <= now && <button type="button" className="btn btn-navy" onClick={() => setMark(true)}><I name="pencil" /> {t(r ? 'Edit Attendance Record' : 'Mark Attendance')}</button>}
      </aside>
    </div>

    <section className="panel p-5">
      <h2 className="login-heading text-lg font-semibold mb-4">{label} — {t('Monthly Summary')}</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {stats.map(([k, v]) => <div key={k} className="rounded-xl bg-slate-50 border border-slate-300 p-3">
          <p className="text-xs text-slate-600">{t(k)}</p><p className="text-xl font-semibold tabular-nums">{v}</p></div>)}
      </div>
    </section>

    {mark && <AttendanceModal key={sel} employee={e} date={sel} onClose={() => setMark(false)} onSaved={msg => { setMark(false); reload(); notify(msg); }} />}
  </>;
}
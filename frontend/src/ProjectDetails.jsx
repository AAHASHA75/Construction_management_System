import { useState } from 'react';
import { api } from './api.js';
import { useT } from './ui.jsx';
import { inr, dmy, today } from './i18n.js';
import { I, Confirm, code } from './kit.jsx';
import ProjectForm from './ProjectForm.jsx';
import PaymentForm from './PaymentForm.jsx';

export default function ProjectDetails({ project: p, business, onBack, reload, say }) {
  const t = useT(), open = p.status === 'current';
  const [modal, setModal] = useState();            // 'edit' | 'pay' | a payment (to edit it)
  const [ask, setAsk] = useState(), [busy, setBusy] = useState(false);   // ask = { kind: 'finish' | 'delete', id }
  const pct = p.value ? Math.round(p.received / p.value * 100) : 0;
  const rows = p.payments.toSorted((a, b) => b.date.localeCompare(a.date));
  const saved = msg => { setModal(); reload(); say(msg); };

  async function confirm() {
    setBusy(true);
    try {
      if (ask.kind === 'delete') {
        await api(`/projects/${p._id}/payments/${ask.id}`, undefined, 'DELETE');
        say(t('Payment deleted.'));
      } else {
        await api(`/projects/${p._id}/status`, { status: open ? 'completed' : 'current' });
        say(t(open ? 'Project marked as completed.' : 'Project restored to current.'));
      }
      reload();
    } catch (e) { say(e.message); }
    setAsk(); setBusy(false);
  }

  const cards = [
    ['Total Project Value', inr(p.value), 'text-slate-900'], ['Total Amount Received', inr(p.received), 'text-green-700'],
    ['Remaining Amount', inr(p.balance), 'text-amber-700'], ['Number of Payments', p.payments.length, 'text-ocean'],
  ];

  return <>
    <button type="button" className="btn btn-sm self-start noprint" onClick={onBack}><I name="back" /> {t('Back to Projects')}</button>
    <p className="hidden print:block font-bold">{business} · {t('statement')} · {dmy(today())}</p>

    {/* Header */}
    <section className="panel p-6 flex flex-col lg:flex-row lg:items-start justify-between gap-5">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="login-heading text-2xl font-bold">{p.client}</h1>
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${open ? 'bg-sky-100 text-sky-900' : 'bg-green-100 text-green-900'}`}>{t(open ? 'Ongoing' : 'completed')}</span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 tabular-nums">{code(p)}</span>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600">
          <span className="inline-flex items-center gap-1.5 tabular-nums"><I name="phone" /> +91 {p.mobile}</span>
          <span className="inline-flex items-center gap-1.5"><I name="mapPin" /> {p.location}</span>
          <span className="inline-flex items-center gap-1.5 tabular-nums"><I name="calendar" /> {t('Started')}: {dmy(p.createdAt.slice(0, 10))}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-600">{t('Work Types')}:</span>
          {p.types.map(x => <span key={x} className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">{x}</span>)}
        </div>
      </div>
      <div className="flex flex-wrap gap-2 noprint">
        {open && <button type="button" className="btn" onClick={() => setModal('edit')}><I name="pencil" /> {t('Edit Project')}</button>}
        <button type="button" className="btn" onClick={() => print()}><I name="download" /> {t('Download Statement (PDF)')}</button>
        <button type="button" className={`btn ${open ? 'btn-success' : ''}`} onClick={() => setAsk({ kind: 'finish' })}>
          <I name={open ? 'check' : 'restore'} /> {t(open ? 'Finish Project' : 'restore')}
        </button>
      </div>
    </section>

    {/* Money summary */}
    <section className="flex flex-col gap-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(([k, v, c]) => <div key={k} className="panel p-5"><p className="text-xs text-slate-600">{t(k)}</p><p className={`login-heading text-2xl font-bold mt-1 tabular-nums ${c}`}>{v}</p></div>)}
      </div>
      <div className="panel p-5">
        <div className="flex justify-between text-sm mb-2"><span className="font-medium">{t('Payment Collection Progress')}</span><span className="text-slate-600">{pct}% {t('Received')}</span></div>
        <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden"><div className="h-full rounded-full bg-green-700" style={{ width: pct + '%' }} /></div>
      </div>
    </section>

    {/* Payment history */}
    <section className="panel overflow-hidden">
      <div className="p-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-300">
        <div>
          <h2 className="login-heading text-lg font-semibold">{t('Payment History')}</h2>
          <p className="text-[13px] text-slate-600">{t('All received payments sorted by latest date (DD-MM-YYYY).')}</p>
        </div>
        {open && <button type="button" className="btn btn-primary noprint" onClick={() => setModal('pay')}><I name="plus" /> {t('addMoney')}</button>}
      </div>
      <div className="overflow-x-auto">
        <table className="tbl">
          <thead><tr>
            {['Payment Date', 'Amount Received', 'Payment Method', 'Transaction Notes'].map(k => <th key={k}>{t(k)}</th>)}
            {open && <th className="noprint">{t('Action')}</th>}
          </tr></thead>
          <tbody>
            {rows.map(x => (
              <tr key={x._id}>
                <td className="tabular-nums">{dmy(x.date)}</td>
                <td className="font-semibold text-green-700 tabular-nums">{inr(x.amount)}</td>
                <td><span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">{x.method}</span></td>
                <td className="text-slate-600">{x.note || '—'}</td>
                {open && <td className="noprint">
                  <div className="flex gap-1">
                    <button type="button" className="btn btn-icon btn-ghost" aria-label={t('Edit Payment')} onClick={() => setModal(x)}><I name="pencil" /></button>
                    <button type="button" className="btn btn-icon btn-ghost text-red-700" aria-label={t('Delete Payment')} onClick={() => setAsk({ kind: 'delete', id: x._id })}><I name="trash" /></button>
                  </div>
                </td>}
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="p-6 text-center text-slate-600">{t('No payments recorded yet.')}</p>}
      </div>
    </section>

    {modal === 'edit' && <ProjectForm project={p} onClose={() => setModal()} onSaved={() => saved(t('Project updated.'))} />}
    {modal === 'pay' && <PaymentForm project={p} onClose={() => setModal()} onSaved={() => saved(t('Payment saved.'))} />}
    {modal && typeof modal === 'object' && <PaymentForm project={p} payment={modal} onClose={() => setModal()} onSaved={() => saved(t('Payment saved.'))} />}

    {ask?.kind === 'delete' && <Confirm danger busy={busy} title={t('Delete Payment Entry?')} confirmLabel={t('Delete Payment')} onCancel={() => setAsk()} onConfirm={confirm}
      text={t('Are you sure you want to delete this payment record? The project’s received and remaining balances will be recalculated.')} />}
    {ask?.kind === 'finish' && <Confirm busy={busy} title={t(open ? 'Finish this project?' : 'Restore this project?')} confirmLabel={t(open ? 'Finish Project' : 'restore')} onCancel={() => setAsk()} onConfirm={confirm}
      text={t(open ? 'It will move to Completed Projects and become view only.' : 'It will move back to Current Projects and can be edited again.')} />}
  </>;
}
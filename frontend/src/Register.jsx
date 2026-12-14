import { useState } from 'react';
import { api } from './api.js';
import { useT } from './ui.jsx';

/* ---------- small inline icons ---------- */
const paths = {
  building: <><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" /><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" /><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" /><path d="M10 6h4M10 10h4M10 14h4M10 18h4" /></>,
  user: <><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
  briefcase: <><rect width="20" height="14" x="2" y="7" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></>,
  phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" />,
  lock: <><rect width="18" height="11" x="3" y="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  eyeOff: <><path d="M9.9 4.2A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-2.2 3.2M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" /><path d="M14.1 14.1a3 3 0 1 1-4.2-4.2M2 2l20 20" /></>,
  alert: <><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></>,
  check: <><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></>,
  spinner: <path d="M21 12a9 9 0 1 1-6.2-8.6" />,
};
const I = ({ name, className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
);

/* ---------- one password box with show/hide ---------- */
function PasswordField({ id, label, placeholder, value, onChange, error, show, onToggle, t }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <div className={`field ${error ? 'field-error' : ''}`}>
        <span className="pl-3.5 text-brand pointer-events-none"><I name="lock" /></span>
        <input id={id} className="bare-input px-3 py-2.5" type={show ? 'text' : 'password'}
          autoComplete="new-password" placeholder={placeholder} value={value} onChange={onChange} />
        <button type="button" className="bare-btn px-3.5 py-2.5 text-slate-600 hover:text-slate-900"
          aria-label={t(show ? 'hidePassword' : 'showPassword')} onClick={onToggle}>
          <I name={show ? 'eyeOff' : 'eye'} />
        </button>
      </div>
      {error && <p role="alert" className="text-[13px] text-red-700">{error}</p>}
    </div>
  );
}

export default function Register({ onSuccess, onSwitch }) {
  const t = useT();
  const [form, setForm] = useState({ name: '', businessName: '', mobile: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});        // per-field messages
  const [banner, setBanner] = useState('');        // red banner (duplicate mobile, network...)
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState({ password: false, confirm: false });

  const set = key => e => {
    const value = key === 'mobile' ? e.target.value.replace(/\D/g, '') : e.target.value;
    setForm({ ...form, [key]: value });
    setErrors({ ...errors, [key]: '' });
    setBanner('');
  };

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = t('nameRequired');
    if (!form.businessName.trim()) e.businessName = t('businessRequired');
    if (!/^[6-9]\d{9}$/.test(form.mobile)) e.mobile = t('invalidMobile');
    if (form.password.length < 8) e.password = t('passwordShort');
    if (!form.confirm || form.password !== form.confirm) e.confirm = t('mismatch');
    return e;
  }

  async function handleSubmit(ev) {
    ev.preventDefault();
    setBanner('');
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    setBusy(true);
    try {
      const { name, businessName, mobile, password } = form;
      const user = await api('/auth/register', { name: name.trim(), businessName: businessName.trim(), mobile, password });
      setSuccess(true);
      setTimeout(() => onSuccess(user), 900);   // show green banner, then open the app
    } catch (err) {
      setBanner(err.status === 409 ? t('alreadyRegistered') : err.message);
      setBusy(false);
    }
  }

  const text = (id, key, icon, label, placeholder, extra = {}) => (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <div className={`field ${errors[key] ? 'field-error' : ''}`}>
        <span className="pl-3.5 text-brand pointer-events-none"><I name={icon} /></span>
        <input id={id} className="bare-input px-3 py-2.5" type="text" placeholder={placeholder}
          value={form[key]} onChange={set(key)} {...extra} />
      </div>
      {errors[key] && <p role="alert" className="text-[13px] text-red-700">{errors[key]}</p>}
    </div>
  );

  return (
    <div className="login-page min-h-[calc(100vh-3.5rem)] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md flex flex-col gap-6">
        <section className="bg-white rounded-2xl border border-slate-300 shadow-md overflow-hidden">

          {/* Brand header */}
          <div className="bg-brand text-white px-6 py-7 text-center flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-xl bg-ocean flex items-center justify-center shadow-sm">
              <I name="building" className="w-7 h-7" />
            </div>
            <div>
              <h1 className="login-heading text-xl font-semibold leading-7">{t('appTitle')}</h1>
              <p className="text-[13px] text-blue-50 mt-1">{t('appTagline')}</p>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            {banner && (
              <div role="alert" className="mb-5 flex items-start gap-3 p-3.5 rounded-lg bg-red-100 text-red-900 border border-red-700/20">
                <I name="alert" className="w-5 h-5 shrink-0 mt-0.5" />
                <p className="text-[13px]">{banner}</p>
              </div>
            )}
            {success && (
              <div role="status" className="mb-5 flex items-start gap-3 p-3.5 rounded-lg bg-green-100 text-green-900 border border-green-700/20">
                <I name="check" className="w-5 h-5 shrink-0 mt-0.5" />
                <p className="text-[13px]">{t('registerSuccess')}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
              {text('reg-name', 'name', 'user', t('fullName'), t('fullNamePlaceholder'), { autoComplete: 'name' })}
              {text('reg-business', 'businessName', 'briefcase', t('businessName'), t('businessPlaceholder'))}

              {/* Mobile with +91 */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="reg-mobile" className="text-sm font-medium">{t('mobileNumber')}</label>
                <div className={`field ${errors.mobile ? 'field-error' : ''}`}>
                  <span className="field-prefix"><I name="phone" className="w-4 h-4 text-brand" /> +91</span>
                  <input id="reg-mobile" className="bare-input px-3.5 py-2.5 tabular-nums" type="tel" inputMode="numeric"
                    maxLength={10} autoComplete="tel-national" placeholder="98230 00000"
                    value={form.mobile} onChange={set('mobile')} />
                </div>
                {errors.mobile && <p role="alert" className="text-[13px] text-red-700">{errors.mobile}</p>}
              </div>

              <PasswordField id="reg-password" label={t('passwordLabel')} placeholder={t('createPassword')} t={t}
                value={form.password} onChange={set('password')} error={errors.password}
                show={show.password} onToggle={() => setShow({ ...show, password: !show.password })} />

              <PasswordField id="reg-confirm" label={t('confirm')} placeholder={t('reenterPassword')} t={t}
                value={form.confirm} onChange={set('confirm')} error={errors.confirm}
                show={show.confirm} onToggle={() => setShow({ ...show, confirm: !show.confirm })} />

              <button type="submit" className="signin-btn mt-1" disabled={busy}>
                {busy && !success && <I name="spinner" className="w-4 h-4 animate-spin" />}
                <span>{busy && !success ? t('creatingAccount') : t('createAccount')}</span>
              </button>
            </form>

            <p className="mt-6 pt-5 border-t border-slate-300 text-center text-sm text-slate-600">
              {t('haveAccount')}
              <button type="button" className="bare-btn ml-1 font-medium text-ocean hover:underline" onClick={onSwitch}>
                {t('signIn')}
              </button>
            </p>
          </div>
        </section>

        <p className="text-center text-xs text-slate-600">{t('portalFooter')}</p>
      </div>
    </div>
  );
}
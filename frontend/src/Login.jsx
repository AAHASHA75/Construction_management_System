import { useState } from 'react';
import { api } from './api.js';
import { useT } from './ui.jsx';

/* Small inline icons (no extra package needed) */
const Icon = ({ children, className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const icons = {
  building: <><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" /><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" /><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" /><path d="M10 6h4M10 10h4M10 14h4M10 18h4" /></>,
  phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" />,
  lock: <><rect width="18" height="11" x="3" y="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  eyeOff: <><path d="M9.9 4.2A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-2.2 3.2M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" /><path d="M14.1 14.1a3 3 0 1 1-4.2-4.2M2 2l20 20" /></>,
  alert: <><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></>,
  check: <><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></>,
  spinner: <path d="M21 12a9 9 0 1 1-6.2-8.6" />,
};
const I = ({ name, className }) => <Icon className={className}>{icons[name]}</Icon>;

export default function Login({ onSuccess, onSwitch }) {
  const t = useT();
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [show, setShow] = useState(false);
  const [mobileError, setMobileError] = useState(false);
  const [authError, setAuthError] = useState('');
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setMobileError(false); setAuthError('');

    if (!/^[6-9]\d{9}$/.test(mobile)) return setMobileError(true);
    if (!password) return setAuthError(t('enterPassword'));

    setBusy(true);
    try {
      const user = await api('/auth/login', { mobile, password, remember });
      setSuccess(true);
      setTimeout(() => onSuccess(user), 700);   // show the green banner briefly
    } catch (err) {
      setAuthError(err.message);
      setBusy(false);
    }
  }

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

          {/* Form */}
          <div className="p-6 sm:p-8">
            {authError && (
              <div role="alert" className="mb-5 flex items-start gap-3 p-3.5 rounded-lg bg-red-100 text-red-900 border border-red-700/20">
                <I name="alert" className="w-5 h-5 shrink-0 mt-0.5" />
                <p className="text-[13px]">{authError}</p>
              </div>
            )}
            {success && (
              <div role="status" className="mb-5 flex items-start gap-3 p-3.5 rounded-lg bg-green-100 text-green-900 border border-green-700/20">
                <I name="check" className="w-5 h-5 shrink-0 mt-0.5" />
                <p className="text-[13px]">{t('loginSuccess')}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
              {/* Mobile */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="login-mobile" className="text-sm font-medium">{t('mobileNumber')}</label>
                <div className={`field ${mobileError ? 'field-error' : ''}`}>
                  <span className="field-prefix"><I name="phone" className="w-4 h-4 text-brand" /> +91</span>
                  <input id="login-mobile" className="bare-input px-3.5 py-2.5 tabular-nums" type="tel" inputMode="numeric"
                    maxLength={10} autoComplete="tel-national" placeholder="98230 00000" value={mobile}
                    onChange={e => { setMobile(e.target.value.replace(/\D/g, '')); setMobileError(false); setAuthError(''); }} />
                </div>
                {mobileError && <p role="alert" className="text-[13px] text-red-700">{t('invalidMobile')}</p>}
              </div>

              {/* Password */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="login-password" className="text-sm font-medium">{t('passwordLabel')}</label>
                <div className="field">
                  <span className="pl-3.5 text-brand pointer-events-none"><I name="lock" /></span>
                  <input id="login-password" className="bare-input px-3 py-2.5" type={show ? 'text' : 'password'}
                    autoComplete="current-password" placeholder={t('passwordPlaceholder')} value={password}
                    onChange={e => { setPassword(e.target.value); setAuthError(''); }} />
                  <button type="button" className="bare-btn px-3.5 py-2.5 text-slate-600 hover:text-slate-900"
                    aria-label={t(show ? 'hidePassword' : 'showPassword')} onClick={() => setShow(!show)}>
                    <I name={show ? 'eyeOff' : 'eye'} />
                  </button>
                </div>
              </div>

              {/* Remember me */}
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none text-sm">
                <input type="checkbox" className="check-box" checked={remember} onChange={e => setRemember(e.target.checked)} />
                {t('remember')}
              </label>

              {/* Submit */}
              <button type="submit" className="signin-btn" disabled={busy}>
                {busy && !success && <I name="spinner" className="w-4 h-4 animate-spin" />}
                <span>{busy && !success ? t('signingIn') : t('signIn')}</span>
              </button>
            </form>

            <p className="mt-6 pt-5 border-t border-slate-300 text-center text-sm text-slate-600">
              {t('noAccount')}
              <button type="button" className="bare-btn ml-1 font-medium text-ocean hover:underline" onClick={onSwitch}>
                {t('createAccount')}
              </button>
            </p>
          </div>
        </section>

        <p className="text-center text-xs text-slate-600">{t('portalFooter')}</p>
      </div>
    </div>
  );
}
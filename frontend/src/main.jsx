import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { api } from './api.js';
import { T, useData, State, useT } from './ui.jsx';
import { translate, inr, today } from './i18n.js';
import Projects from './Projects.jsx';
import Employees from './Employees.jsx';
import Reports from './Reports.jsx';
import Login from './Login.jsx';
import Register from './Register.jsx';
import Shell from './Shell.jsx';
import './styles.css';

function Dashboard() {
  const t = useT(), p = useData('/projects'), e = useData('/employees');
  if (p.error || e.error || !p.data || !e.data) return <State error={p.error || e.error} reload={() => { p.reload(); e.reload(); }} />;
  const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
  const cards = [['current', p.data.filter(x => x.status === 'current').length], ['completed', p.data.filter(x => x.status === 'completed').length],
    ['totalValue', inr(sum(p.data, x => x.value))], ['received', inr(sum(p.data, x => x.received))], ['balance', inr(sum(p.data, x => x.balance))],
    ['working', e.data.filter(x => x.working).length], ['today', e.data.filter(x => x.attendance.some(a => a.date === today() && a.type !== 'absent')).length],
    ['payable', inr(sum(e.data, x => Math.max(x.summary.balance, 0)))]];
  return <div className="grid3">{cards.map(([k, v]) => <div key={k} className="card"><span>{t(k)}</span><b className="text-2xl">{v}</b></div>)}</div>;
}

function App() {
  const [lang, setLang] = useState(localStorage.lang || 'en'), [theme, setTheme] = useState(localStorage.theme || 'light');
  const [user, setUser] = useState(), [page, setPage] = useState('dashboard'), [mode, setMode] = useState('login');
  const t = translate(lang);
  useEffect(() => {
    localStorage.lang = lang; localStorage.theme = theme;
    document.documentElement.dataset.theme = user ? 'light' : theme;   // the new screens are light-only
    document.documentElement.lang = lang;
  }, [lang, theme, user]);
  useEffect(() => { api('/me').then(setUser, () => setUser(null)); }, []);
  const logout = async () => { await api('/auth/logout', {}); setUser(null); setPage('dashboard'); };

  if (user) return <T.Provider value={t}>
    <Shell user={user} page={page} setPage={setPage} lang={lang} setLang={setLang} onLogout={logout}>
      {page === 'projects' ? <Projects business={user.businessName} /> :page === 'employees' ? <Employees /> : page === 'reports' ? <Reports /> : <Dashboard />}
    </Shell>
  </T.Provider>;

  return <T.Provider value={t}>
    <header>
      <b className="mr-auto">🏗 Construction Manager</b>
      <select aria-label="Language" value={lang} onChange={e => setLang(e.target.value)}><option value="en">English</option><option value="ta">தமிழ்</option></select>
      <button aria-label="Theme" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>{theme === 'light' ? '🌙' : '☀️'}</button>
    </header>
    {user === undefined ? <main>{t('loading')}</main>
      : mode === 'login' ? <Login onSuccess={setUser} onSwitch={() => setMode('register')} />
        : <Register onSuccess={setUser} onSwitch={() => setMode('login')} />}
  </T.Provider>;
}
createRoot(document.getElementById('root')).render(<App />);
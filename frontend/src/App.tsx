import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Dumbbell, Flame, Sparkles, Plus, Trash2, Moon, Sun, LogOut, Target } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5004/api/v1';
const api = axios.create({ baseURL: API });
api.interceptors.request.use((c) => { const t = localStorage.getItem('pf_token'); if (t) c.headers.Authorization = `Bearer ${t}`; return c; });

export default function App() {
  const [dark, setDark] = useState(() => localStorage.getItem('pf_theme') === 'dark');
  const [token, setToken] = useState(() => localStorage.getItem('pf_token') || '');
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [sessions, setSessions] = useState<any[]>([]);
  const [goals, setGoals] = useState<any[]>([]);
  const [recs, setRecs] = useState<any[]>([]);
  const [form, setForm] = useState({ exerciseName: 'Barbell Squat', sets: '4', reps: '8', weightKg: '60', durationMinutes: '25', muscleGroup: 'Legs' });
  const [err, setErr] = useState('');

  useEffect(() => { document.documentElement.classList.toggle('dark', dark); localStorage.setItem('pf_theme', dark ? 'dark' : 'light'); }, [dark]);

  const load = async () => {
    try {
      const [s, g, r] = await Promise.all([api.get('/sessions'), api.get('/goals'), api.get('/coach')]);
      setSessions(s.data.data || []); setGoals(g.data.data || []); setRecs(r.data.data || []);
    } catch {}
  };
  useEffect(() => { if (token) load(); }, [token]);

  const authSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr('');
    try {
      const r = await api.post(mode === 'login' ? '/auth/login' : '/auth/register', mode === 'login' ? { email, password } : { email, password, fullName });
      localStorage.setItem('pf_token', r.data.data.token); setToken(r.data.data.token);
    } catch (e2) { setErr(axios.isAxiosError(e2) ? e2.response?.data?.message || 'Auth failed' : 'Auth failed'); }
  };

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-5 flex items-center gap-2.5"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white"><Dumbbell className="h-5 w-5" /></div><h1 className="text-xl font-extrabold">PulseFit AI</h1></div>
          {err && <p className="mb-3 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-600">{err}</p>}
          <form onSubmit={authSubmit} className="space-y-3">
            {mode === 'register' && <input required placeholder="Full Name" className="w-full rounded-xl border border-slate-200 bg-transparent px-3.5 py-2.5 text-sm dark:border-slate-700" value={fullName} onChange={(e) => setFullName(e.target.value)} />}
            <input required type="email" placeholder="Email" className="w-full rounded-xl border border-slate-200 bg-transparent px-3.5 py-2.5 text-sm dark:border-slate-700" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input required type="password" placeholder="Password" className="w-full rounded-xl border border-slate-200 bg-transparent px-3.5 py-2.5 text-sm dark:border-slate-700" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button className="w-full rounded-xl bg-teal-600 py-2.5 text-sm font-semibold text-white hover:bg-teal-700">{mode === 'login' ? 'Sign In' : 'Create Account'}</button>
          </form>
          <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')} className="mt-4 w-full text-center text-xs font-medium text-teal-600 hover:underline">{mode === 'login' ? 'Create account' : 'Sign in instead'}</button>
        </div>
      </div>
    );
  }

  const totalCalories = sessions.reduce((s, x) => s + Number(x.caloriesBurned || 0), 0);
  const byMuscle = Object.entries(sessions.reduce((acc: Record<string, number>, x) => { acc[x.muscleGroup] = (acc[x.muscleGroup] || 0) + x.sets * x.reps; return acc; }, {})).map(([muscle, reps]) => ({ muscle, reps }));

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-6 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        <div className="flex items-center gap-2.5"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white"><Dumbbell className="h-5 w-5" /></div><span className="font-extrabold">PulseFit AI</span></div>
        <div className="flex gap-2">
          <button onClick={async () => { await api.post('/coach/generate'); load(); }} className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700"><Sparkles className="h-4 w-4" />AI Coach Plan</button>
          <button onClick={() => setDark(!dark)} className="rounded-xl border border-slate-200 p-2 dark:border-slate-700">{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
          <button onClick={() => { localStorage.removeItem('pf_token'); setToken(''); }} className="rounded-xl border border-slate-200 p-2 text-rose-500 dark:border-slate-700"><LogOut className="h-4 w-4" /></button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 p-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"><p className="text-xs uppercase text-slate-500">Logged Sets</p><p className="mt-1 text-2xl font-bold">{sessions.reduce((s, x) => s + x.sets, 0)}</p></div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"><p className="flex items-center gap-1 text-xs uppercase text-slate-500"><Flame className="h-3.5 w-3.5 text-amber-500" />Est. Calories</p><p className="mt-1 text-2xl font-bold">{totalCalories} kcal</p></div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"><p className="flex items-center gap-1 text-xs uppercase text-slate-500"><Target className="h-3.5 w-3.5 text-teal-500" />Active Goals</p><p className="mt-1 text-2xl font-bold">{goals.length}</p></div>
        </div>

        <form onSubmit={async (e) => { e.preventDefault(); await api.post('/sessions', { ...form, sets: Number(form.sets), reps: Number(form.reps), weightKg: Number(form.weightKg), durationMinutes: Number(form.durationMinutes) }); load(); }} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-6 dark:border-slate-800 dark:bg-slate-900">
          <input required className="rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm sm:col-span-2 dark:border-slate-700" value={form.exerciseName} onChange={(e) => setForm({ ...form, exerciseName: e.target.value })} placeholder="Exercise" />
          <select className="rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700" value={form.muscleGroup} onChange={(e) => setForm({ ...form, muscleGroup: e.target.value })}>
            {['Legs', 'Chest', 'Back', 'Shoulders', 'Core', 'Full Body'].map((g) => <option key={g}>{g}</option>)}
          </select>
          <input required type="number" className="rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700" value={form.sets} onChange={(e) => setForm({ ...form, sets: e.target.value })} placeholder="Sets" />
          <input required type="number" className="rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700" value={form.reps} onChange={(e) => setForm({ ...form, reps: e.target.value })} placeholder="Reps" />
          <button className="inline-flex items-center justify-center gap-1 rounded-xl bg-teal-600 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-700"><Plus className="h-4 w-4" />Log</button>
        </form>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 font-bold">Total Reps by Muscle Group</h2>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byMuscle}><CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} /><XAxis dataKey="muscle" fontSize={12} /><YAxis fontSize={12} /><Tooltip /><Bar dataKey="reps" fill="#0d9488" radius={[8, 8, 0, 0]} /></BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 font-bold">AI Coaching Recommendations</h2>
            <div className="space-y-3">
              {recs.map((r) => (
                <div key={r.id} className="rounded-xl bg-teal-50/70 p-3 text-sm dark:bg-teal-950/30">
                  <p className="font-bold">{r.title}</p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{r.rationale}</p>
                </div>
              ))}
              {recs.length === 0 && <p className="text-xs text-slate-500">Click "AI Coach Plan" to analyze muscle balance & recovery.</p>}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 font-bold">Workout History</h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {sessions.map((s) => (
              <div key={s.id} className="flex items-center justify-between py-2.5 text-sm">
                <div><b>{s.exerciseName}</b> <span className="text-xs text-slate-500">({s.muscleGroup}) · {s.sets}×{s.reps} · {s.caloriesBurned} kcal</span></div>
                <button onClick={async () => { await api.delete(`/sessions/${s.id}`); load(); }} className="text-slate-400 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

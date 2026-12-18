import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import {
  CalendarDays, Check, CheckCheck, ChevronLeft, ChevronRight, Lock, LogOut, MessageCircle,
  Phone, RefreshCw, Search, Trash2, UserX, X, Download,
} from 'lucide-react';
import { CLINIC } from '../data';
import { fmtDate, fmtTime } from '../components/Booking';

type Status = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no-show';
type Appt = {
  id: string; ref: string; date: string; time: string; parentName: string; phone: string;
  childName: string; childAge: string; reason: string; status: Status; notes: string; createdAt: string;
};

const STATUS: Record<Status, string> = {
  pending: 'bg-butter text-primary',
  confirmed: 'bg-sky text-primary',
  completed: 'bg-mint text-primary',
  cancelled: 'bg-slate-200 text-slate-500',
  'no-show': 'bg-peach text-primary',
};
const TOKEN = 'paithal_admin_token';
const istToday = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
const shift = (d: string, n: number) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);

export default function Admin() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN) || '');
  if (!token) return <Login onToken={(t) => { localStorage.setItem(TOKEN, t); setToken(t); }} />;
  return <Dashboard token={token} onLogout={() => { localStorage.removeItem(TOKEN); setToken(''); }} />;
}

function Login({ onToken }: { onToken: (t: string) => void }) {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw }) });
    const j = await r.json();
    r.ok ? onToken(j.token) : setErr(j.error);
  };
  return (
    <div className="grid min-h-screen place-items-center bg-primary p-5">
      <form onSubmit={submit} className="w-full max-w-sm rounded-[32px] bg-white p-8 shadow-2xl">
        <img src={CLINIC.logo} alt="" className="h-14 w-14" referrerPolicy="no-referrer" />
        <h1 className="mt-5 font-serif text-3xl font-semibold text-primary">Clinic admin</h1>
        <p className="text-sm text-primary/60">Paithal Clinic appointments</p>
        <label className="mt-8 flex items-center gap-3 rounded-2xl bg-cream px-4 ring-1 ring-primary/10 focus-within:ring-2 focus-within:ring-sky-deep">
          <Lock size={18} className="text-primary/40" />
          <input type="password" autoFocus value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Admin password" className="w-full bg-transparent py-4 outline-none" />
        </label>
        {err && <p className="mt-3 text-sm font-semibold text-red-600">{err}</p>}
        <button className="mt-5 w-full rounded-2xl bg-primary py-4 font-bold text-white">Sign in</button>
        <a href="/" className="mt-4 block text-center text-sm font-semibold text-primary/50 hover:text-primary">← Back to website</a>
      </form>
    </div>
  );
}

function Dashboard({ token, onLogout }: { token: string; onLogout: () => void }) {
  const [all, setAll] = useState<Appt[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'day' | 'upcoming' | 'all'>('day');
  const [day, setDay] = useState(istToday());
  const [q, setQ] = useState('');
  const [statusF, setStatusF] = useState<Status | 'any'>('any');
  const [open, setOpen] = useState<Appt | null>(null);

  const api = useCallback(
    async (url: string, init: RequestInit = {}) => {
      const r = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...init.headers } });
      if (r.status === 401) { onLogout(); throw new Error('auth'); }
      if (!r.ok) { const j = await r.json().catch(() => ({})); alert(j.error || 'Something went wrong'); throw new Error('fail'); }
      return r.status === 204 ? null : r.json();
    },
    [token, onLogout],
  );

  const load = useCallback(async () => {
    setLoading(true);
    try { setAll(await api('/api/admin/appointments')); } catch {}
    setLoading(false);
  }, [api]);

  useEffect(() => {
    load();
    const t = setInterval(load, 30000); // auto-refresh for new bookings
    return () => clearInterval(t);
  }, [load]);

  const update = async (a: Appt, patch: Partial<Appt>) => {
    try {
      const u = await api(`/api/admin/appointments/${a.id}`, { method: 'PATCH', body: JSON.stringify(patch) });
      setAll((xs) => xs.map((x) => (x.id === a.id ? u : x)));
      if (open?.id === a.id) setOpen(u);
    } catch {}
  };
  const remove = async (a: Appt) => {
    if (!confirm(`Permanently delete ${a.childName}'s booking (${a.ref})? This cannot be undone.`)) return;
    try {
      await api(`/api/admin/appointments/${a.id}`, { method: 'DELETE' });
      setAll((xs) => xs.filter((x) => x.id !== a.id));
      setOpen(null);
    } catch {}
  };

  const today = istToday();
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return all.filter((a) => {
      if (view === 'day' && a.date !== day) return false;
      if (view === 'upcoming' && a.date < today) return false;
      if (statusF !== 'any' && a.status !== statusF) return false;
      if (s && ![a.childName, a.parentName, a.phone, a.ref].some((v) => v.toLowerCase().includes(s))) return false;
      return true;
    });
  }, [all, view, day, q, statusF, today]);

  const stats = useMemo(() => {
    const t = all.filter((a) => a.date === today && a.status !== 'cancelled');
    return {
      today: t.length,
      done: t.filter((a) => a.status === 'completed').length,
      pending: all.filter((a) => a.status === 'pending' && a.date >= today).length,
      upcoming: all.filter((a) => a.date > today && ['pending', 'confirmed'].includes(a.status)).length,
    };
  }, [all, today]);

  const exportCsv = () => {
    const cols: (keyof Appt)[] = ['ref', 'date', 'time', 'childName', 'childAge', 'parentName', 'phone', 'reason', 'status', 'notes', 'createdAt'];
    const csv = [cols.join(','), ...list.map((a) => cols.map((c) => `"${String(a[c]).replace(/"/g, '""')}"`).join(','))].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    Object.assign(document.createElement('a'), { href: url, download: `appointments-${view === 'day' ? day : view}.csv` }).click();
  };

  const wa = (a: Appt) => {
    const num = a.phone.replace(/\D/g, '');
    const text = `Hello ${a.parentName}, this is ${CLINIC.name}. ${a.childName}'s appointment with ${CLINIC.doctor} is on ${fmtDate(a.date, { weekday: 'long', day: 'numeric', month: 'long' })} at ${fmtTime(a.time)}. Ref: ${a.ref}`;
    return `https://wa.me/${num.length === 10 ? '91' + num : num}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="min-h-screen bg-cream font-sans text-ink">
      <header className="sticky top-0 z-20 border-b border-primary/10 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-primary">
              <img src={CLINIC.logo} alt="" className="h-7 w-7 brightness-0 invert" referrerPolicy="no-referrer" />
            </span>
            <div className="leading-tight">
              <p className="font-serif text-lg font-semibold text-primary">Appointments</p>
              <p className="text-[11px] font-bold uppercase tracking-[.16em] text-primary/50">Paithal Clinic admin</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={load} className="grid h-10 w-10 place-items-center rounded-full text-primary hover:bg-cream" title="Refresh"><RefreshCw size={18} className={loading ? 'animate-spin' : ''} /></button>
            <button onClick={exportCsv} className="grid h-10 w-10 place-items-center rounded-full text-primary hover:bg-cream" title="Export CSV"><Download size={18} /></button>
            <button onClick={onLogout} className="grid h-10 w-10 place-items-center rounded-full text-primary hover:bg-cream" title="Sign out"><LogOut size={18} /></button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            ['Today', stats.today, 'bg-sky'],
            ['Seen today', stats.done, 'bg-mint'],
            ['Awaiting confirm', stats.pending, 'bg-butter'],
            ['Upcoming', stats.upcoming, 'bg-lilac'],
          ].map(([l, n, c]) => (
            <div key={l as string} className={`rounded-3xl p-5 ${c}`}>
              <p className="text-xs font-bold uppercase tracking-[.16em] text-primary/60">{l}</p>
              <p className="mt-2 font-serif text-4xl font-semibold text-primary">{n}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div className="flex rounded-full bg-white p-1 ring-1 ring-primary/10">
            {(['day', 'upcoming', 'all'] as const).map((v) => (
              <button key={v} onClick={() => setView(v)} className={`rounded-full px-4 py-2 text-sm font-bold capitalize ${view === v ? 'bg-primary text-white' : 'text-primary/60'}`}>{v}</button>
            ))}
          </div>
          {view === 'day' && (
            <div className="flex items-center gap-1 rounded-full bg-white p-1 ring-1 ring-primary/10">
              <button onClick={() => setDay(shift(day, -1))} className="grid h-8 w-8 place-items-center rounded-full hover:bg-cream"><ChevronLeft size={16} /></button>
              <label className="flex items-center gap-2 px-2 text-sm font-bold text-primary">
                <CalendarDays size={15} />
                <input type="date" value={day} onChange={(e) => e.target.value && setDay(e.target.value)} className="bg-transparent outline-none" />
              </label>
              <button onClick={() => setDay(shift(day, 1))} className="grid h-8 w-8 place-items-center rounded-full hover:bg-cream"><ChevronRight size={16} /></button>
              {day !== today && <button onClick={() => setDay(today)} className="rounded-full px-3 py-1 text-xs font-bold text-sky-deep">Today</button>}
            </div>
          )}
          <select value={statusF} onChange={(e) => setStatusF(e.target.value as Status | 'any')} className="rounded-full bg-white px-4 py-2.5 text-sm font-bold text-primary ring-1 ring-primary/10 outline-none">
            <option value="any">All statuses</option>
            {Object.keys(STATUS).map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <label className="flex min-w-[200px] flex-1 items-center gap-2 rounded-full bg-white px-4 ring-1 ring-primary/10">
            <Search size={16} className="text-primary/40" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone, ref…" className="w-full bg-transparent py-2.5 text-sm outline-none" />
          </label>
        </div>

        <div className="mt-5 space-y-2">
          {list.length === 0 && (
            <div className="rounded-3xl bg-white p-12 text-center text-primary/50 ring-1 ring-primary/5">
              {loading ? 'Loading…' : 'No appointments here.'}
            </div>
          )}
          {list.map((a) => (
            <div key={a.id} onClick={() => setOpen(a)} className={`flex cursor-pointer flex-wrap items-center gap-4 rounded-3xl bg-white p-4 ring-1 ring-primary/5 transition hover:shadow-lg ${a.status === 'cancelled' ? 'opacity-50' : ''}`}>
              <div className="w-20 text-center">
                <p className="font-serif text-xl font-semibold text-primary">{fmtTime(a.time).replace(' PM', '').replace(' AM', '')}</p>
                {view !== 'day' && <p className="text-[11px] font-bold text-primary/50">{fmtDate(a.date)}</p>}
              </div>
              <div className="min-w-[160px] flex-1">
                <p className="font-bold text-primary">{a.childName} <span className="font-medium text-primary/50">{a.childAge && `· ${a.childAge}`}</span></p>
                <p className="text-sm text-primary/60">{a.parentName} · {a.phone}</p>
                {a.reason && <p className="mt-1 line-clamp-1 text-sm text-primary/50">{a.reason}</p>}
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${STATUS[a.status]}`}>{a.status}</span>
              <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                {a.status === 'pending' && <IconBtn title="Confirm" onClick={() => update(a, { status: 'confirmed' })} cls="bg-sky"><Check size={16} /></IconBtn>}
                {['pending', 'confirmed'].includes(a.status) && <IconBtn title="Mark seen" onClick={() => update(a, { status: 'completed' })} cls="bg-mint"><CheckCheck size={16} /></IconBtn>}
                <a href={`tel:${a.phone}`} title="Call" className="grid h-9 w-9 place-items-center rounded-full bg-cream text-primary"><Phone size={16} /></a>
                <a href={wa(a)} target="_blank" rel="noopener noreferrer" title="WhatsApp" className="grid h-9 w-9 place-items-center rounded-full bg-cream text-mint-deep"><MessageCircle size={16} /></a>
              </div>
            </div>
          ))}
        </div>
      </main>

      {open && <Detail a={open} onClose={() => setOpen(null)} update={update} remove={remove} wa={wa(open)} />}
    </div>
  );
}

function IconBtn({ children, onClick, title, cls }: { children: ReactNode; onClick: () => void; title: string; cls: string }) {
  return <button title={title} onClick={onClick} className={`grid h-9 w-9 place-items-center rounded-full text-primary ${cls}`}>{children}</button>;
}

function Detail({ a, onClose, update, remove, wa }: {
  a: Appt; onClose: () => void; update: (a: Appt, p: Partial<Appt>) => void; remove: (a: Appt) => void; wa: string;
}) {
  const [notes, setNotes] = useState(a.notes);
  const [date, setDate] = useState(a.date);
  const [slots, setSlots] = useState<{ time: string; available: boolean }[]>([]);
  const [time, setTime] = useState('');
  useEffect(() => setNotes(a.notes), [a]);
  useEffect(() => {
    if (date === a.date) return setSlots([]);
    fetch(`/api/slots?date=${date}`).then((r) => r.json()).then((j) => setSlots(j.slots));
  }, [date, a.date]);

  return (
    <div className="fixed inset-0 z-30 flex justify-end bg-primary/40 backdrop-blur-sm" onClick={onClose}>
      <aside onClick={(e) => e.stopPropagation()} className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <p className="font-mono text-sm font-bold text-primary/50">{a.ref}</p>
            <h2 className="font-serif text-3xl font-semibold text-primary">{a.childName}</h2>
            <p className="text-primary/60">{a.childAge}</p>
          </div>
          <button onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full hover:bg-cream"><X size={20} /></button>
        </div>

        <div className="mt-6 space-y-3 rounded-3xl bg-cream p-5 text-sm">
          <Row k="When" v={`${fmtDate(a.date, { weekday: 'long', day: 'numeric', month: 'long' })} · ${fmtTime(a.time)}`} />
          <Row k="Parent" v={a.parentName} />
          <Row k="Phone" v={a.phone} />
          {a.reason && <Row k="Reason" v={a.reason} />}
          <Row k="Booked" v={new Date(a.createdAt).toLocaleString('en-IN')} />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <a href={`tel:${a.phone}`} className="flex items-center justify-center gap-2 rounded-2xl bg-sky py-3 text-sm font-bold text-primary"><Phone size={16} /> Call</a>
          <a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-2xl bg-mint py-3 text-sm font-bold text-primary"><MessageCircle size={16} /> WhatsApp</a>
        </div>

        <p className="mt-6 text-xs font-bold uppercase tracking-[.18em] text-primary/50">Status</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {(Object.keys(STATUS) as Status[]).map((s) => (
            <button key={s} onClick={() => update(a, { status: s })} className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${a.status === s ? STATUS[s] + ' ring-2 ring-primary' : 'bg-cream text-primary/50'}`}>
              {s === 'no-show' ? <span className="flex items-center gap-1"><UserX size={12} /> no-show</span> : s}
            </button>
          ))}
        </div>

        <p className="mt-6 text-xs font-bold uppercase tracking-[.18em] text-primary/50">Reschedule</p>
        <input type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} className="mt-2 w-full rounded-2xl bg-cream px-4 py-3 text-sm font-bold text-primary outline-none" />
        {date !== a.date && (
          <>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {slots.length === 0 && <p className="col-span-4 text-sm text-primary/50">Clinic closed or date out of range.</p>}
              {slots.map((s) => (
                <button key={s.time} disabled={!s.available} onClick={() => setTime(s.time)} className={`rounded-xl py-2 text-xs font-bold ${time === s.time ? 'bg-primary text-white' : s.available ? 'bg-cream text-primary' : 'text-primary/20 line-through'}`}>{fmtTime(s.time)}</button>
              ))}
            </div>
            <button disabled={!time} onClick={() => update(a, { date, time })} className="mt-3 w-full rounded-2xl bg-primary py-3 text-sm font-bold text-white disabled:opacity-40">Move appointment</button>
          </>
        )}

        <p className="mt-6 text-xs font-bold uppercase tracking-[.18em] text-primary/50">Notes (private)</p>
        <textarea rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-2 w-full resize-none rounded-2xl bg-cream p-4 text-sm outline-none" placeholder="Add notes for the clinic…" />
        <button onClick={() => update(a, { notes })} disabled={notes === a.notes} className="mt-2 w-full rounded-2xl bg-primary py-3 text-sm font-bold text-white disabled:opacity-40">Save notes</button>

        <button onClick={() => remove(a)} className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold text-red-600 ring-1 ring-red-200 hover:bg-red-50"><Trash2 size={16} /> Delete permanently</button>
      </aside>
    </div>
  );
}

const Row = ({ k, v }: { k: string; v: string }) => (
  <div className="flex gap-4"><span className="w-16 shrink-0 font-bold text-primary/50">{k}</span><span className="font-semibold text-primary">{v}</span></div>
);

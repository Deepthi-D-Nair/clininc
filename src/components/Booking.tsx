import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CalendarCheck2, CheckCircle2, Loader2, Search, Send } from 'lucide-react';
import { CLINIC } from '../data';

type Slot = { time: string; available: boolean };
type Config = { days: number[]; bookAheadDays: number; today: string };

export const fmtTime = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
};
export const fmtDate = (d: string, opts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }) =>
  new Date(d + 'T00:00:00').toLocaleDateString('en-IN', opts);

const field =
  'w-full rounded-2xl bg-white/[.06] px-5 py-4 text-base text-white outline-none ring-1 ring-white/10 transition placeholder:text-white/35 focus:bg-white/10 focus:ring-2 focus:ring-butter';
const label = 'text-xs font-bold uppercase tracking-[.18em] text-white/60';

export default function Booking() {
  const [tab, setTab] = useState<'book' | 'manage'>('book');
  const [cfg, setCfg] = useState<Config | null>(null);
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [time, setTime] = useState('');
  const [form, setForm] = useState({ parentName: '', phone: '', childName: '', childAge: '', reason: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<{ ref: string; date: string; time: string } | null>(null);

  useEffect(() => {
    fetch('/api/config').then((r) => r.json()).then(setCfg).catch(() => setError('Booking is offline right now. Please call the clinic.'));
  }, []);

  const dates = useMemo(() => {
    if (!cfg) return [];
    const out: string[] = [];
    const base = new Date(cfg.today + 'T00:00:00Z');
    for (let i = 0; i <= cfg.bookAheadDays && out.length < 14; i++) {
      const d = new Date(base.getTime() + i * 86400000);
      if (cfg.days.includes(d.getUTCDay())) out.push(d.toISOString().slice(0, 10));
    }
    return out;
  }, [cfg]);

  useEffect(() => {
    if (!date && dates.length) setDate(dates[0]);
  }, [dates, date]);

  const loadSlots = (d: string) => {
    setSlots(null);
    setTime('');
    fetch(`/api/slots?date=${d}`).then((r) => r.json()).then((j) => setSlots(j.slots));
  };
  useEffect(() => {
    if (date) loadSlots(date);
  }, [date]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!time) return setError('Please pick a time slot.');
    setBusy(true);
    setError('');
    try {
      const r = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, date, time }),
      });
      const j = await r.json();
      if (!r.ok) {
        setError(j.error);
        if (r.status === 409) loadSlots(date);
      } else setDone(j);
    } catch {
      setError('Could not reach the clinic server. Please call us instead.');
    }
    setBusy(false);
  };

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value });

  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-mint-deep"><CalendarCheck2 size={22} /></span>
        <div>
          <h3 className="font-serif text-3xl font-semibold">Book an appointment</h3>
          <p className="text-sm text-white/55">Pick a slot — it's reserved instantly.</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 rounded-2xl bg-white/[.06] p-1 text-sm font-bold">
        {(['book', 'manage'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-xl py-2.5 transition ${tab === t ? 'bg-white text-primary' : 'text-white/60'}`}>
            {t === 'book' ? 'New booking' : 'My booking'}
          </button>
        ))}
      </div>

      {tab === 'manage' ? (
        <Manage />
      ) : (
        <AnimatePresence mode="wait">
          {done ? (
            <motion.div key="done" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="mt-8 rounded-3xl bg-mint/10 p-8 text-center ring-1 ring-mint/30">
              <CheckCircle2 size={52} className="mx-auto text-mint" />
              <p className="mt-4 font-serif text-3xl font-semibold">You're booked!</p>
              <p className="mt-2 text-white/70">{fmtDate(done.date, { weekday: 'long', day: 'numeric', month: 'long' })} at {fmtTime(done.time)}</p>
              <p className="mt-6 text-xs font-bold uppercase tracking-[.2em] text-white/50">Booking reference</p>
              <p className="mt-1 font-mono text-3xl font-bold tracking-widest text-butter">{done.ref}</p>
              <p className="mt-5 text-sm text-white/55">Save this reference. The clinic may call to confirm. Need to change it? Call {CLINIC.phoneDisplay}.</p>
              <button
                onClick={() => { setDone(null); setForm({ parentName: '', phone: '', childName: '', childAge: '', reason: '' }); loadSlots(date); }}
                className="mt-6 rounded-full px-6 py-3 text-sm font-bold ring-1 ring-white/20 hover:bg-white/10"
              >
                Book another
              </button>
            </motion.div>
          ) : (
            <motion.form key="form" onSubmit={submit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 space-y-5">
              <div>
                <span className={label}>1 · Choose a day</span>
                <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:none]">
                  {dates.map((d) => {
                    const dt = new Date(d + 'T00:00:00');
                    return (
                      <button
                        type="button"
                        key={d}
                        onClick={() => setDate(d)}
                        className={`flex w-16 shrink-0 flex-col items-center rounded-2xl py-3 transition ${date === d ? 'bg-butter text-primary' : 'bg-white/[.06] text-white hover:bg-white/10'}`}
                      >
                        <span className="text-[11px] font-bold uppercase opacity-70">{dt.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
                        <span className="text-xl font-extrabold">{dt.getDate()}</span>
                        <span className="text-[10px] font-semibold opacity-60">{dt.toLocaleDateString('en-IN', { month: 'short' })}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className={label}>2 · Pick a time</span>
                <div className="mt-3 grid min-h-[96px] grid-cols-3 gap-2 sm:grid-cols-4">
                  {!slots ? (
                    <Loader2 className="col-span-full m-auto animate-spin text-white/40" />
                  ) : slots.every((s) => !s.available) ? (
                    <p className="col-span-full m-auto text-sm text-white/50">No slots left this day — try another.</p>
                  ) : (
                    slots.map((s) => (
                      <button
                        type="button"
                        key={s.time}
                        disabled={!s.available}
                        onClick={() => setTime(s.time)}
                        className={`rounded-xl py-2.5 text-sm font-bold transition ${
                          time === s.time ? 'bg-peach-deep text-white' : s.available ? 'bg-white/[.06] hover:bg-white/10' : 'cursor-not-allowed bg-transparent text-white/20 line-through'
                        }`}
                      >
                        {fmtTime(s.time)}
                      </button>
                    ))
                  )}
                </div>
              </div>

              <span className={label}>3 · Your details</span>
              <div className="grid gap-3 sm:grid-cols-2">
                <input required value={form.parentName} onChange={set('parentName')} className={field} placeholder="Parent's name*" autoComplete="name" />
                <input required type="tel" value={form.phone} onChange={set('phone')} className={field} placeholder="Phone*" autoComplete="tel" />
                <input required value={form.childName} onChange={set('childName')} className={field} placeholder="Child's name*" />
                <input value={form.childAge} onChange={set('childAge')} className={field} placeholder="Child's age (e.g. 8 months)" />
                <textarea rows={2} value={form.reason} onChange={set('reason')} className={`${field} resize-none sm:col-span-2`} placeholder="Reason for visit (optional)" />
              </div>

              {error && <p className="rounded-xl bg-red-500/15 px-4 py-3 text-sm font-semibold text-red-200">{error}</p>}

              <button
                type="submit"
                disabled={busy}
                className="group flex w-full items-center justify-center gap-3 rounded-2xl bg-peach-deep py-4 text-base font-bold text-white shadow-xl shadow-peach-deep/25 transition hover:-translate-y-0.5 disabled:opacity-60"
              >
                {busy ? <Loader2 className="animate-spin" size={18} /> : <>Confirm booking {time && `· ${fmtTime(time)}`} <Send size={18} /></>}
              </button>
              <p className="text-center text-xs text-white/40">For emergencies, please go to the nearest hospital immediately.</p>
            </motion.form>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}

function Manage() {
  const [ref, setRef] = useState('');
  const [phone, setPhone] = useState('');
  const [res, setRes] = useState<{ ref: string; date: string; time: string; childName: string; status: string } | null>(null);
  const [err, setErr] = useState('');

  const go = async (cancel = false) => {
    setErr('');
    const r = await fetch('/api/appointments/lookup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ref, phone, cancel }),
    });
    const j = await r.json();
    if (!r.ok) { setErr(j.error); setRes(null); } else setRes(j);
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); go(); }} className="mt-6 space-y-3">
      <input required value={ref} onChange={(e) => setRef(e.target.value)} className={field} placeholder="Booking reference (PC-XXXXXX)" />
      <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={field} placeholder="Phone used for booking" />
      <button className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-4 font-bold text-primary"><Search size={18} /> Find my booking</button>
      {err && <p className="rounded-xl bg-red-500/15 px-4 py-3 text-sm font-semibold text-red-200">{err}</p>}
      {res && (
        <div className="rounded-2xl bg-white/[.06] p-5">
          <p className="font-serif text-2xl font-semibold">{res.childName}</p>
          <p className="text-white/70">{fmtDate(res.date, { weekday: 'long', day: 'numeric', month: 'long' })} · {fmtTime(res.time)}</p>
          <p className="mt-2 text-sm font-bold uppercase tracking-widest text-butter">{res.status}</p>
          {['pending', 'confirmed'].includes(res.status) && (
            <button type="button" onClick={() => confirm('Cancel this appointment?') && go(true)} className="mt-4 rounded-full px-5 py-2 text-sm font-bold text-red-200 ring-1 ring-red-300/40 hover:bg-red-500/10">
              Cancel appointment
            </button>
          )}
        </div>
      )}
    </form>
  );
}

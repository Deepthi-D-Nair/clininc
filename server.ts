import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import 'dotenv/config';

/* ---------------- Config ---------------- */
const PORT = Number(process.env.PORT || 3000);
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'change-me';
const DATA_DIR = process.env.DATA_DIR || path.resolve('data');
const DB_FILE = path.join(DATA_DIR, 'appointments.json');

// Clinic schedule: Mon–Sat, 5:00 PM – 7:00 PM, 10-minute slots
const SCHEDULE = { days: [1, 2, 3, 4, 5, 6], start: '17:00', end: '19:00', slotMinutes: 10, bookAheadDays: 30 };

/* ---------------- Storage (JSON file) ---------------- */
export type Status = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no-show';
export type Appointment = {
  id: string;
  ref: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  parentName: string;
  phone: string;
  childName: string;
  childAge: string;
  reason: string;
  status: Status;
  notes: string;
  createdAt: string;
  updatedAt: string;
};

fs.mkdirSync(DATA_DIR, { recursive: true });
let db: Appointment[] = fs.existsSync(DB_FILE) ? JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) : [];
const save = () => {
  const tmp = DB_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
};

/* ---------------- Helpers ---------------- */
const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const toTime = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const allSlots = () => {
  const out: string[] = [];
  for (let m = toMin(SCHEDULE.start); m < toMin(SCHEDULE.end); m += SCHEDULE.slotMinutes) out.push(toTime(m));
  return out;
};
// India time "now"
const nowIST = () => new Date(Date.now() + 5.5 * 3600 * 1000);
const todayIST = () => nowIST().toISOString().slice(0, 10);
const isOpenDay = (date: string) => SCHEDULE.days.includes(new Date(date + 'T00:00:00Z').getUTCDay());
const active = (a: Appointment) => a.status !== 'cancelled';
const clean = (v: unknown, max = 200) => String(v ?? '').trim().slice(0, max);

function availability(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !isOpenDay(date)) return [];
  const today = todayIST();
  const maxDate = new Date(Date.parse(today) + SCHEDULE.bookAheadDays * 86400000).toISOString().slice(0, 10);
  if (date < today || date > maxDate) return [];
  const nowMin = nowIST().getUTCHours() * 60 + nowIST().getUTCMinutes();
  const taken = new Set(db.filter((a) => a.date === date && active(a)).map((a) => a.time));
  return allSlots().map((time) => ({
    time,
    available: !taken.has(time) && !(date === today && toMin(time) <= nowMin + 15),
  }));
}

/* ---------------- Admin auth (signed token) ---------------- */
const SECRET = crypto.createHash('sha256').update('paithal:' + ADMIN_PASSWORD).digest();
const sign = (exp: number) => `${exp}.${crypto.createHmac('sha256', SECRET).update(String(exp)).digest('hex')}`;
const verify = (token?: string) => {
  if (!token) return false;
  const [exp, sig] = token.split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const good = sign(Number(exp)).split('.')[1];
  return sig.length === good.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good));
};
const requireAdmin: express.RequestHandler = (req, res, next) =>
  verify(req.headers.authorization?.replace('Bearer ', '')) ? next() : res.status(401).json({ error: 'Unauthorized' });

const loginAttempts = new Map<string, { n: number; until: number }>();

/* ---------------- App ---------------- */
const app = express();
app.use(express.json({ limit: '20kb' }));

app.get('/api/config', (_req, res) => res.json({ ...SCHEDULE, today: todayIST() }));

app.get('/api/slots', (req, res) => res.json({ date: req.query.date, slots: availability(String(req.query.date)) }));

app.post('/api/appointments', (req, res) => {
  const b = req.body ?? {};
  const appt = {
    date: clean(b.date, 10),
    time: clean(b.time, 5),
    parentName: clean(b.parentName, 80),
    phone: clean(b.phone, 20).replace(/[^\d+ ]/g, ''),
    childName: clean(b.childName, 80),
    childAge: clean(b.childAge, 30),
    reason: clean(b.reason, 500),
  };
  if (!appt.parentName || !appt.childName || appt.phone.replace(/\D/g, '').length < 10)
    return res.status(400).json({ error: 'Please fill in parent name, child name and a valid phone number.' });
  const slot = availability(appt.date).find((s) => s.time === appt.time);
  if (!slot?.available) return res.status(409).json({ error: 'Sorry, that slot was just taken. Please pick another time.' });

  const now = new Date().toISOString();
  const rec: Appointment = {
    ...appt,
    id: crypto.randomUUID(),
    ref: 'PC-' + crypto.randomBytes(3).toString('hex').toUpperCase(),
    status: 'pending',
    notes: '',
    createdAt: now,
    updatedAt: now,
  };
  db.push(rec);
  save();
  res.status(201).json({ ref: rec.ref, date: rec.date, time: rec.time });
});

// Parents can look up / cancel their own booking with ref + phone
app.post('/api/appointments/lookup', (req, res) => {
  const ref = clean(req.body?.ref, 12).toUpperCase();
  const digits = clean(req.body?.phone, 20).replace(/\D/g, '').slice(-10);
  const a = db.find((x) => x.ref === ref && x.phone.replace(/\D/g, '').endsWith(digits));
  if (!a || digits.length < 10) return res.status(404).json({ error: 'No booking found with those details.' });
  if (req.body?.cancel && ['pending', 'confirmed'].includes(a.status)) {
    a.status = 'cancelled';
    a.updatedAt = new Date().toISOString();
    save();
  }
  res.json({ ref: a.ref, date: a.date, time: a.time, childName: a.childName, status: a.status });
});

app.post('/api/admin/login', (req, res) => {
  const ip = req.ip || 'x';
  const rec = loginAttempts.get(ip);
  if (rec && rec.until > Date.now()) return res.status(429).json({ error: 'Too many attempts. Try again in a few minutes.' });
  const pw = String(req.body?.password ?? '');
  const ok = pw.length === ADMIN_PASSWORD.length && crypto.timingSafeEqual(Buffer.from(pw), Buffer.from(ADMIN_PASSWORD));
  if (!ok) {
    const n = (rec?.n ?? 0) + 1;
    loginAttempts.set(ip, { n, until: n >= 5 ? Date.now() + 10 * 60000 : 0 });
    return res.status(401).json({ error: 'Wrong password' });
  }
  loginAttempts.delete(ip);
  res.json({ token: sign(Date.now() + 12 * 3600 * 1000) });
});

app.get('/api/admin/appointments', requireAdmin, (_req, res) =>
  res.json([...db].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))),
);

app.patch('/api/admin/appointments/:id', requireAdmin, (req, res) => {
  const a = db.find((x) => x.id === req.params.id);
  if (!a) return res.status(404).json({ error: 'Not found' });
  const b = req.body ?? {};
  if (b.status && ['pending', 'confirmed', 'completed', 'cancelled', 'no-show'].includes(b.status)) a.status = b.status;
  if (typeof b.notes === 'string') a.notes = clean(b.notes, 1000);
  if (b.date && b.time && (b.date !== a.date || b.time !== a.time)) {
    const slot = availability(b.date).find((s) => s.time === b.time);
    if (!slot?.available) return res.status(409).json({ error: 'That slot is not available.' });
    a.date = b.date;
    a.time = b.time;
  }
  a.updatedAt = new Date().toISOString();
  save();
  res.json(a);
});

app.delete('/api/admin/appointments/:id', requireAdmin, (req, res) => {
  db = db.filter((x) => x.id !== req.params.id);
  save();
  res.status(204).end();
});

/* ---------------- Frontend ---------------- */
async function start() {
  if (process.env.NODE_ENV === 'production') {
    const dist = path.resolve('dist');
    app.use(express.static(dist));
    app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  } else {
    const { createServer } = await import('vite');
    const vite = await createServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  }
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Paithal Clinic running on http://localhost:${PORT}`);
    if (ADMIN_PASSWORD === 'change-me') console.warn('⚠  Set ADMIN_PASSWORD in .env before going live.');
  });
}
start();

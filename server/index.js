import express from 'express';
import Database from 'better-sqlite3';

const db = new Database('jobs.db');
db.exec(`CREATE TABLE IF NOT EXISTS jobs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  company TEXT NOT NULL,
  position TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Applied',
  follow_up TEXT
)`);

const app = express();
app.use(express.json());

function validate(req, res, next) {
  const { company, position } = req.body ?? {};
  if (!company?.trim() || !position?.trim()) {
    return res.status(400).json({ error: 'Company and position are required' });
  }
  next();
}

const values = (b) => [b.company, b.position, b.status || 'Applied', b.follow_up || null];

app.get('/api/jobs', (req, res) => {
  res.json(db.prepare('SELECT * FROM jobs ORDER BY id DESC').all());
});

app.post('/api/jobs', validate, (req, res) => {
  const r = db.prepare('INSERT INTO jobs (company, position, status, follow_up) VALUES (?, ?, ?, ?)')
    .run(...values(req.body));
  res.status(201).json({ id: r.lastInsertRowid });
});

app.put('/api/jobs/:id', validate, (req, res) => {
  const r = db.prepare('UPDATE jobs SET company=?, position=?, status=?, follow_up=? WHERE id=?')
    .run(...values(req.body), req.params.id);
  res.sendStatus(r.changes ? 204 : 404);
});

app.delete('/api/jobs/:id', (req, res) => {
  const r = db.prepare('DELETE FROM jobs WHERE id=?').run(req.params.id);
  res.sendStatus(r.changes ? 204 : 404);
});

app.listen(3001, () => console.log('API on http://localhost:3001'));
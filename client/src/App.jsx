import { useEffect, useState } from 'react';

const empty = { company: '', position: '', status: 'Applied', follow_up: '' };
const statuses = ['Applied', 'Interview', 'Offer', 'Rejected'];

export default function App() {
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState(empty);

  const load = () => fetch('/api/jobs').then(r => r.json()).then(setJobs);
  useEffect(() => { load(); }, []);

  const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD
  const due = jobs.filter(j => j.follow_up && j.follow_up <= today && j.status !== 'Rejected');
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function save(e) {
    e.preventDefault();
    await fetch(form.id ? `/api/jobs/${form.id}` : '/api/jobs', {
      method: form.id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setForm(empty);
    load();
  }

  async function remove(id) {
    if (!confirm('Delete this job?')) return;
    await fetch(`/api/jobs/${id}`, { method: 'DELETE' });
    load();
  }

  async function notify() {
    if (await Notification.requestPermission() !== 'granted') return;
    due.forEach(j => new Notification(`Follow up: ${j.company}`, { body: j.position }));
  }

  return (
    <main>
      <h1>Job Tracker</h1>
      {due.length > 0 && (
        <p>{due.length} follow-up(s) due <button onClick={notify}>Notify me</button></p>
      )}
      <form onSubmit={save}>
        <input placeholder="Company" value={form.company} onChange={set('company')} required />
        <input placeholder="Position" value={form.position} onChange={set('position')} required />
        <select value={form.status} onChange={set('status')}>
          {statuses.map(s => <option key={s}>{s}</option>)}
        </select>
        <input type="date" value={form.follow_up} onChange={set('follow_up')} />
        <button>{form.id ? 'Update' : 'Add'}</button>
      </form>
      <ul>
        {jobs.map(j => (
          <li key={j.id}>
            {j.company}, {j.position} ({j.status}){' '}
            <button onClick={() => setForm({ ...j, follow_up: j.follow_up || '' })}>Edit</button>
            <button onClick={() => remove(j.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
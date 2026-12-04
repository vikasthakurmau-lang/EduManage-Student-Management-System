'use client';

import { useEffect, useState } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function Home() {
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    admissionNo: '', firstName: '', lastName: '', email: '', className: '', section: ''
  });

  async function load() {
    try {
      const [s, t] = await Promise.all([
        fetch(`${API}/students`), fetch(`${API}/teachers`)
      ]);
      if (!s.ok || !t.ok) throw new Error('Could not load dashboard data');
      setStudents(await s.json());
      setTeachers(await t.json());
      setError('');
    } catch (e) { setError(e.message); }
  }

  useEffect(() => { load(); }, []);

  async function addStudent(e) {
    e.preventDefault();
    try {
      const response = await fetch(`${API}/students`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Unable to add student');
      setForm({ admissionNo: '', firstName: '', lastName: '', email: '', className: '', section: '' });
      load();
    } catch (e) { setError(e.message); }
  }

  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand"><span className="brandIcon">E</span><span>EduManage</span></div>
        <p className="navLabel">WORKSPACE</p>
        <a className="nav active">▦ &nbsp; Dashboard</a>
        <a className="nav">♙ &nbsp; Students</a>
        <a className="nav">♧ &nbsp; Teachers</a>
        <a className="nav">▤ &nbsp; Attendance</a>
        <a className="nav">▣ &nbsp; Examinations</a>
        <a className="nav">₹ &nbsp; Fees</a>
        <div className="sideFoot">Education management<br/>made simpler.</div>
      </aside>
      <section className="content">
        <header className="topbar"><div><p className="eyebrow">OVERVIEW</p><h1>Dashboard</h1></div><div className="admin"><span className="avatar">A</span><span>Administrator</span></div></header>
        <div className="welcome"><div><p className="eyebrow light">EDUMANAGE WORKSPACE</p><h2>Welcome back, Admin 👋</h2><p>Here is what is happening at your institution.</p></div><div className="welcomeMark">EM</div></div>
        {error && <div className="error">{error} — make sure the backend and database are running.</div>}
        <div className="stats">
          <article className="stat"><span className="statIcon blue">♙</span><p>Total Students</p><strong>{students.length}</strong><small>Registered records</small></article>
          <article className="stat"><span className="statIcon purple">♧</span><p>Total Teachers</p><strong>{teachers.length}</strong><small>Faculty records</small></article>
          <article className="stat"><span className="statIcon green">▤</span><p>Attendance</p><strong>—</strong><small>Connect attendance module</small></article>
          <article className="stat"><span className="statIcon orange">₹</span><p>Fee Records</p><strong>—</strong><small>Connect fee module</small></article>
        </div>
        <section className="panel">
          <div className="panelHead"><div><h3>Add a student</h3><p>Create a student record in the database.</p></div></div>
          <form onSubmit={addStudent} className="studentForm">
            <input required placeholder="Admission number" value={form.admissionNo} onChange={e=>setForm({...form, admissionNo:e.target.value})}/>
            <input required placeholder="First name" value={form.firstName} onChange={e=>setForm({...form, firstName:e.target.value})}/>
            <input required placeholder="Last name" value={form.lastName} onChange={e=>setForm({...form, lastName:e.target.value})}/>
            <input type="email" placeholder="Email (optional)" value={form.email} onChange={e=>setForm({...form, email:e.target.value})}/>
            <input required placeholder="Class (e.g. 10)" value={form.className} onChange={e=>setForm({...form, className:e.target.value})}/>
            <input placeholder="Section" value={form.section} onChange={e=>setForm({...form, section:e.target.value})}/>
            <button type="submit">+ Add student</button>
          </form>
        </section>
        <section className="panel">
          <div className="panelHead"><div><h3>Recent students</h3><p>Latest student records</p></div><button className="secondary" onClick={load}>Refresh</button></div>
          <div className="tableWrap"><table><thead><tr><th>Admission No.</th><th>Student</th><th>Email</th><th>Class</th></tr></thead><tbody>
            {students.length ? students.slice(0,8).map(s=><tr key={s.id}><td>{s.admissionNo}</td><td>{s.firstName} {s.lastName}</td><td>{s.email || '—'}</td><td>{s.className}{s.section ? ` - ${s.section}` : ''}</td></tr>) : <tr><td colSpan="4" className="empty">No student records yet. Add your first student above.</td></tr>}
          </tbody></table></div>
        </section>
        <footer>© {new Date().getFullYear()} EduManage · Student Management System</footer>
      </section>
    </main>
  );
}

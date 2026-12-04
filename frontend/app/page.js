
'use client';

import { useEffect, useState } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const MODULES = {
  students: {
    title: 'Students',
    description: 'Manage student information and academic records.',
    endpoint: 'students',
    fields: [
      { name: 'admissionNo', label: 'Admission Number', required: true },
      { name: 'firstName', label: 'First Name', required: true },
      { name: 'lastName', label: 'Last Name', required: true },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'phone', label: 'Phone' },
      { name: 'className', label: 'Class', required: true },
      { name: 'section', label: 'Section' },
      { name: 'dateOfBirth', label: 'Date of Birth', type: 'date' }
    ],
    columns: ['admissionNo', 'firstName', 'lastName', 'email', 'className', 'section']
  },

  teachers: {
    title: 'Teachers',
    description: 'Manage your institution faculty records.',
    endpoint: 'teachers',
    fields: [
      { name: 'employeeNo', label: 'Employee Number', required: true },
      { name: 'name', label: 'Teacher Name', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'phone', label: 'Phone' },
      { name: 'subject', label: 'Subject', required: true }
    ],
    columns: ['employeeNo', 'name', 'email', 'phone', 'subject']
  },

  attendance: {
    title: 'Attendance',
    description: 'Mark and manage daily student attendance.',
    endpoint: 'attendance',
    fields: [
      { name: 'studentId', label: 'Select Student', type: 'student', required: true },
      { name: 'date', label: 'Attendance Date', type: 'date', required: true },
      {
        name: 'status',
        label: 'Attendance Status',
        type: 'select',
        required: true,
        options: ['PRESENT', 'ABSENT', 'LATE']
      },
      { name: 'remarks', label: 'Remarks' }
    ],
    columns: ['studentId', 'date', 'status', 'remarks']
  },

  exams: {
    title: 'Examinations',
    description: 'Create and manage examination records.',
    endpoint: 'exams',
    fields: [
      { name: 'title', label: 'Exam Title', required: true },
      { name: 'subject', label: 'Subject', required: true },
      { name: 'className', label: 'Class', required: true },
      { name: 'examDate', label: 'Exam Date', type: 'date', required: true },
      { name: 'maxMarks', label: 'Maximum Marks', type: 'number', required: true }
    ],
    columns: ['title', 'subject', 'className', 'examDate', 'maxMarks']
  },

  fees: {
    title: 'Fees',
    description: 'Track student fees and payment status.',
    endpoint: 'fees',
    fields: [
      { name: 'studentId', label: 'Select Student', type: 'student', required: true },
      { name: 'title', label: 'Fee Description', required: true },
      { name: 'amount', label: 'Amount', type: 'number', required: true },
      { name: 'dueDate', label: 'Due Date', type: 'date', required: true },
      {
        name: 'status',
        label: 'Payment Status',
        type: 'select',
        required: true,
        options: ['PENDING', 'PAID', 'OVERDUE']
      },
      { name: 'paidAt', label: 'Payment Date', type: 'date' }
    ],
    columns: ['studentId', 'title', 'amount', 'dueDate', 'status', 'paidAt']
  }
};

function emptyForm(fields) {
  return Object.fromEntries(fields.map(field => [field.name, '']));
}

export default function Home() {
  const [active, setActive] = useState('dashboard');
  const [records, setRecords] = useState({
    students: [],
    teachers: [],
    attendance: [],
    exams: [],
    fees: []
  });
  const [form, setForm] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function loadAll() {
    try {
      setLoading(true);

      const entries = await Promise.all(
        Object.entries(MODULES).map(async ([key, module]) => {
          const response = await fetch(`${API}/${module.endpoint}`);

          if (!response.ok) {
            throw new Error(`Unable to load ${module.title}`);
          }

          return [key, await response.json()];
        })
      );

      setRecords(Object.fromEntries(entries));
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function startAdd() {
    setEditingId(null);
    setForm(emptyForm(MODULES[active].fields));
    setShowForm(true);
    setError('');
  }

  function startEdit(record) {
    const fields = MODULES[active].fields;
    const values = {};

    fields.forEach(field => {
      const value = record[field.name];

      values[field.name] =
        field.type === 'date' && value
          ? String(value).slice(0, 10)
          : value ?? '';
    });

    setForm(values);
    setEditingId(record.id);
    setShowForm(true);
    setError('');
  }

  async function submitForm(event) {
    event.preventDefault();

    try {
      setError('');

      const module = MODULES[active];
      const payload = {};

      module.fields.forEach(field => {
        let value = form[field.name] ?? '';

        if (value === '' && !field.required) {
          value = null;
        }

        if (field.type === 'number' && value !== null) {
          value = Number(value);
        }

        payload[field.name] = value;
      });

      const response = await fetch(
        `${API}/${module.endpoint}${editingId ? `/${editingId}` : ''}`,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Unable to save record');
      }

      setShowForm(false);
      setEditingId(null);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteRecord(id) {
    if (!window.confirm('Are you sure you want to delete this record?')) {
      return;
    }

    try {
      const response = await fetch(
        `${API}/${MODULES[active].endpoint}/${id}`,
        { method: 'DELETE' }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Unable to delete record');
      }

      await loadAll();
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  function displayValue(field, value) {
    if (value === null || value === undefined || value === '') return '—';

    if (field === 'studentId') {
      const student = records.students.find(item => item.id === value);
      return student
        ? `${student.firstName} ${student.lastName} (${student.admissionNo})`
        : value;
    }

    if (['date', 'dateOfBirth', 'examDate', 'dueDate', 'paidAt'].includes(field)) {
      return String(value).slice(0, 10);
    }

    return String(value);
  }

  const currentModule = MODULES[active];
  const currentRows = records[active] || [];

  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brandIcon">E</span>
          <span>EduManage</span>
        </div>

        <p className="navLabel">WORKSPACE</p>

        <button
          className={`nav ${active === 'dashboard' ? 'active' : ''}`}
          onClick={() => { setActive('dashboard'); setShowForm(false); }}
        >
          ▦ &nbsp; Dashboard
        </button>

        {Object.entries(MODULES).map(([key, module]) => (
          <button
            key={key}
            className={`nav ${active === key ? 'active' : ''}`}
            onClick={() => {
              setActive(key);
              setShowForm(false);
              setError('');
            }}
          >
            {module.title}
          </button>
        ))}

        <div className="sideFoot">
          Education management<br />made simpler.
        </div>
      </aside>

      <section className="content">
        <header className="topbar">
          <div>
            <p className="eyebrow">EDUMANAGE WORKSPACE</p>
            <h1>{active === 'dashboard' ? 'Dashboard' : currentModule.title}</h1>
          </div>
          <div className="admin">
            <span className="avatar">A</span>
            <span>Administrator</span>
          </div>
        </header>

        {error && <div className="error">{error}</div>}

        {active === 'dashboard' ? (
          <>
            <div className="welcome">
              <div>
                <p className="eyebrow light">EDUMANAGE WORKSPACE</p>
                <h2>Welcome back, Admin!</h2>
                <p>Manage your institution from one place.</p>
              </div>
              <div className="welcomeMark">EM</div>
            </div>

            <div className="stats">
              {[
                ['Total Students', records.students.length, 'Registered students', 'blue'],
                ['Total Teachers', records.teachers.length, 'Faculty records', 'purple'],
                ['Attendance Records', records.attendance.length, 'Saved attendance', 'green'],
                ['Fee Records', records.fees.length, 'Student fee records', 'orange']
              ].map(([title, count, description, color]) => (
                <article className="stat" key={title}>
                  <span className={`statIcon ${color}`}>●</span>
                  <p>{title}</p>
                  <strong>{count}</strong>
                  <small>{description}</small>
                </article>
              ))}
            </div>

            <section className="panel">
              <div className="panelHead">
                <div>
                  <h3>Recent Students</h3>
                  <p>Latest student records</p>
                </div>
                <button className="secondary" onClick={() => setActive('students')}>
                  View Students
                </button>
              </div>

              <div className="tableWrap">
                <table>
                  <thead>
                    <tr>
                      <th>Admission No.</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Class</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.students.slice(0, 8).map(student => (
                      <tr key={student.id}>
                        <td>{student.admissionNo}</td>
                        <td>{student.firstName} {student.lastName}</td>
                        <td>{student.email || '—'}</td>
                        <td>{student.className}</td>
                      </tr>
                    ))}
                    {!records.students.length && (
                      <tr><td colSpan="4" className="empty">No students added yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        ) : (
          <>
            <section className="panel">
              <div className="panelHead">
                <div>
                  <h3>{currentModule.title} Management</h3>
                  <p>{currentModule.description}</p>
                </div>

                <button className="primaryButton" onClick={startAdd}>
                  + Add {active === 'exams' ? 'Exam' : active === 'fees' ? 'Fee' : active === 'attendance' ? 'Attendance' : active.slice(0, -1)}
                </button>
              </div>

              {showForm && (
                <form className="studentForm moduleForm" onSubmit={submitForm}>
                  {currentModule.fields.map(field => (
                    <label className="formField" key={field.name}>
                      <span>{field.label}</span>

                      {field.type === 'select' ? (
                        <select
                          required={field.required}
                          value={form[field.name] ?? ''}
                          onChange={event => setForm({ ...form, [field.name]: event.target.value })}
                        >
                          <option value="">Select {field.label}</option>
                          {field.options.map(option => (
                            <option key={option} value={option}>{option}</option>
                          ))}
                        </select>
                      ) : field.type === 'student' ? (
                        <select
                          required
                          value={form[field.name] ?? ''}
                          onChange={event => setForm({ ...form, [field.name]: event.target.value })}
                        >
                          <option value="">Select Student</option>
                          {records.students.map(student => (
                            <option key={student.id} value={student.id}>
                              {student.firstName} {student.lastName} ({student.admissionNo})
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={field.type || 'text'}
                          required={field.required}
                          min={field.type === 'number' ? 0 : undefined}
                          step={field.name === 'amount' ? '0.01' : '1'}
                          placeholder={`Enter ${field.label}`}
                          value={form[field.name] ?? ''}
                          onChange={event => setForm({ ...form, [field.name]: event.target.value })}
                        />
                      )}
                    </label>
                  ))}

                  <div className="formActions">
                    <button type="submit" className="primaryButton">
                      {editingId ? 'Update Record' : 'Save Record'}
                    </button>
                    <button type="button" className="secondary" onClick={() => setShowForm(false)}>
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="tableWrap">
                <table>
                  <thead>
                    <tr>
                      {currentModule.columns.map(column => (
                        <th key={column}>
                          {column.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase())}
                        </th>
                      ))}
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {currentRows.map(record => (
                      <tr key={record.id}>
                        {currentModule.columns.map(column => (
                          <td key={column}>{displayValue(column, record[column])}</td>
                        ))}
                        <td className="actions">
                          <button className="secondary" onClick={() => startEdit(record)}>
                            Edit
                          </button>
                          <button className="deleteButton" onClick={() => deleteRecord(record.id)}>
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}

                    {!currentRows.length && (
                      <tr>
                        <td colSpan={currentModule.columns.length + 1} className="empty">
                          No records found. Add your first record.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {loading && <p className="loadingText">Loading records...</p>}
            </section>
          </>
        )}

        <footer>© {new Date().getFullYear()} EduManage · Student Management System</footer>
      </section>
    </main>
  );
}
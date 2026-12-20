import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react';
import { Routes, Route, Navigate, Link, Outlet, useNavigate } from 'react-router-dom';
import { api } from './api';
const AuthContext = createContext(null);

function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('todo-session'));
    } catch {
      return null;
    }
  });
  const login = (data) => {
    const value = { token: data.token, user: data.user };
    setSession(value);
    sessionStorage.setItem('todo-session', JSON.stringify(value));
  };
  const logout = () => {
    setSession(null);
    sessionStorage.removeItem('todo-session');
  };
  return (
    <AuthContext.Provider value={{ session, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
const useAuth = () => useContext(AuthContext);

function AuthPage({ signup = false }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const data = await api(`/auth/${signup ? 'signup' : 'login'}`, {
        method: 'POST',
        body: JSON.stringify(
          signup ? { name, email, password } : { email, password }
        ),
      });
      login(data);
      nav('/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth-wrap">
      <section className="auth-card">
        <div className="brand-mark">✓</div>
        <p className="eyebrow">YOUR PERSONAL WORKSPACE</p>
        <h1>{signup ? 'Create your account' : 'Welcome back'}</h1>
        <p className="muted">
          {signup
            ? 'Start organizing your day with TaskFlow.'
            : 'Sign in to continue to your tasks.'}
        </p>
        {error && <div className="alert">{error}</div>}
        <form onSubmit={submit}>
          {signup && (
            <label>
              Full name
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength="60"
                placeholder="Your name"
              />
            </label>
          )}
          <label>
            Email address
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>
          <label>
            Password
            <input
              required
              type="password"
              minLength="8"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
            />
          </label>
          <button className="primary full" disabled={busy}>
            {busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'}
          </button>
        </form>
        <p className="switch">
          {signup ? 'Already have an account?' : 'New to TaskFlow?'}{' '}
          <Link to={signup ? '/login' : '/signup'}>
            {signup ? 'Sign in' : 'Create an account'}
          </Link>
        </p>
      </section>
    </main>
  );
}
const empty = { title: '', description: '', dueDate: '' };

function dateLabel(value) {
  return value
    ? new Date(value).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'No due date';
}
function Dashboard() {
  const { session, logout } = useAuth();
  const token = session.token;
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [filter, setFilter] = useState('all');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setTasks(await api('/tasks', { token }));
    } catch (e) {
      setNotice(e.message);
      if (e.message.toLowerCase().includes('session') || e.message.includes('401'))
        logout();
    } finally {
      setLoading(false);
    }
  }, [token, logout]);
  useEffect(() => {
    load();
  }, [load]);
  async function save(e) {
    e.preventDefault();
    setNotice('');
    setSaving(true);
    try {
      const payload = { ...form, dueDate: form.dueDate || null };
      if (editing) {
        const updated = await api(`/tasks/${editing}`, {
          token,
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        setTasks((old) => old.map((t) => (t._id === editing ? updated : t)));
      } else {
        const created = await api('/tasks', {
          token,
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setTasks((old) => [created, ...old]);
      }
      setForm(empty);
      setEditing(null);
    } catch (e) {
      setNotice(e.message);
    } finally {
      setSaving(false);
    }
  }
  function beginEdit(task) {
    setEditing(task._id);
    setForm({
      title: task.title,
      description: task.description || '',
      dueDate: task.dueDate
        ? new Date(task.dueDate).toISOString().slice(0, 10)
        : '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  async function toggle(task) {
    try {
      const updated = await api(`/tasks/${task._id}`, {
        token,
        method: 'PATCH',
        body: JSON.stringify({ isCompleted: !task.isCompleted }),
      });
      setTasks((old) => old.map((t) => (t._id === task._id ? updated : t)));
    } catch (e) {
      setNotice(e.message);
    }
  }
  async function remove(task) {
    if (!window.confirm(`Delete “${task.title}”?`)) return;
    try {
      await api(`/tasks/${task._id}`, { token, method: 'DELETE' });
      setTasks((old) => old.filter((t) => t._id !== task._id));
    } catch (e) {
      setNotice(e.message);
    }
  }
  const shown = tasks.filter(
    (t) =>
      filter === 'all' ||
      (filter === 'active' && !t.isCompleted) ||
      (filter === 'completed' && t.isCompleted)
  );
  const done = tasks.filter((t) => t.isCompleted).length;
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark small">✓</span>TaskFlow
        </div>
        <div className="user-area">
          <span>{session.user?.name || session.user?.email}</span>
          <button className="ghost" onClick={logout}>
            Sign out
          </button>
        </div>
      </header>
      <main className="dashboard">
        <section className="welcome">
          <div>
            <p className="eyebrow">YOUR DAY, IN CONTROL</p>
            <h1>My tasks</h1>
            <p className="muted">A clear plan makes room for great work.</p>
          </div>
          <div className="progress-card">
            <strong>
              {done} / {tasks.length}
            </strong>
            <span>tasks completed</span>
            <div className="progress">
              <i
                style={{
                  width: `${tasks.length ? (done / tasks.length) * 100 : 0}%`,
                }}
              />
            </div>
          </div>
        </section>
        {notice && (
          <div className="alert notice">
            {notice}
            <button onClick={() => setNotice('')}>×</button>
          </div>
        )}
        <section className="create-card">
          <div className="section-heading">
            <p className="eyebrow">{editing ? 'UPDATE TASK' : 'PLAN AHEAD'}</p>
            <h2>{editing ? 'Edit task' : 'Add a new task'}</h2>
          </div>
          <form className="task-form" onSubmit={save}>
            <label>
              Task title
              <input
                required
                maxLength="100"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="What needs to get done?"
              />
            </label>
            <label>
              Description
              <textarea
                rows="2"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Add a few details (optional)"
              />
            </label>
            <label>
              Due date
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />
            </label>
            <div className="form-actions">
              <button className="primary" disabled={saving}>
                {saving ? 'Saving…' : editing ? 'Save changes' : '+ Add task'}
              </button>
              {editing && (
                <button
                  type="button"
                  className="ghost"
                  onClick={() => {
                    setEditing(null);
                    setForm(empty);
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>
        <section className="list-section">
          <div className="list-heading">
            <div>
              <p className="eyebrow">YOUR LIST</p>
              <h2>
                All tasks <span className="count">{tasks.length}</span>
              </h2>
            </div>
            <div className="filters">
              {['all', 'active', 'completed'].map((f) => (
                <button
                  key={f}
                  className={filter === f ? 'filter active-filter' : 'filter'}
                  onClick={() => setFilter(f)}
                >
                  {f[0].toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>
          {loading ? (
            <p>Loading tasks...</p>
          ) : shown.length === 0 ? (
            <div className="empty">
              <div>✦</div>
              <h3>
                {tasks.length ? 'Nothing in this filter' : 'Your list is clear'}
              </h3>
              <p className="muted">
                {tasks.length
                  ? 'Try another filter to see your tasks.'
                  : 'Add a task above to get started.'}
              </p>
            </div>
          ) : (
            <div className="task-grid">
              {shown.map((task) => (
                <article
                  className={`task-card ${task.isCompleted ? 'completed' : ''}`}
                  key={task._id}
                >
                  <div className="task-top">
                    <button
                      className={`check ${task.isCompleted ? 'checked' : ''}`}
                      onClick={() => toggle(task)}
                    >
                      {task.isCompleted ? '✓' : ''}
                    </button>
                    <span
                      className={`status ${
                        task.isCompleted ? 'done' : 'pending'
                      }`}
                    >
                      {task.isCompleted ? 'Completed' : 'In progress'}
                    </span>
                  </div>
                  <h3>{task.title}</h3>
                  <p className="task-description">
                    {task.description || 'No description provided.'}
                  </p>
                  <div className="task-footer">
                    <span>◷ {dateLabel(task.dueDate)}</span>
                    <div>
                      <button
                        className="text-action"
                        onClick={() => beginEdit(task)}
                      >
                        Edit
                      </button>
                      <button
                        className="text-action danger"
                        onClick={() => remove(task)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
function ProtectedRoute() {
  const { session } = useAuth();
  return session ? <Outlet /> : <Navigate to="/login" replace />;
}
function RoutesView() {
  const { session } = useAuth();
  return (
    <Routes>
      <Route
        path="/login"
        element={session ? <Navigate to="/" replace /> : <AuthPage />}
      />
      <Route
        path="/signup"
        element={session ? <Navigate to="/" replace /> : <AuthPage signup />}
      />
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Dashboard />} />
      </Route>
      <Route
        path="*"
        element={<Navigate to={session ? '/' : '/login'} replace />}
      />
    </Routes>
  );
}
export default function App() {
  return (
    <AuthProvider>
      <RoutesView />
    </AuthProvider>
  );
}
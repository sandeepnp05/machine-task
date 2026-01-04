import React, { useEffect, useMemo, useState } from 'react';
import { createTodo, deleteTodo, listTodos, updateTodo } from './services/todos.js';

const statusOptions = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'in-progress', label: 'In-Progress' },
  { value: 'completed', label: 'Completed' }
];

function App() {
  const [todos, setTodos] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 5, total: 0, totalPages: 1 });
  const [query, setQuery] = useState({ page: 1, limit: 5, status: '' });
  const [form, setForm] = useState({ title: '', description: '', status: 'pending' });
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [refreshToken, setRefreshToken] = useState(0);
  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await listTodos({ page: query.page, limit: query.limit, status: query.status });
        if (!active) return;
        setTodos(res.data);
        setMeta(res.meta);
      } catch (err) {
        if (!active) return;
        setError(err.response?.data?.message || 'Failed to fetch todos');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [query.page, query.limit, query.status, refreshToken]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      status: form.status
    };

    if (!payload.title) {
      setError('Title is required');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      if (editingId) {
        await updateTodo(editingId, payload);
      } else {
        await createTodo(payload);
      }
      setForm({ title: '', description: '', status: 'pending' });
      setEditingId(null);
      setShowModal(false);
      setRefreshToken((token) => token + 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save todo');
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (todo) => {
    setEditingId(todo._id);
    setForm({ title: todo.title, description: todo.description || '', status: todo.status });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this todo?')) return;
    setSubmitting(true);
    setError('');
    try {
      const nextPage = todos.length === 1 && query.page > 1 ? query.page - 1 : query.page;
      await deleteTodo(id);
      setQuery((prev) => ({ ...prev, page: nextPage }));
      setRefreshToken((token) => token + 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete todo');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusFilter = (value) => {
    setQuery((prev) => ({ ...prev, status: value, page: 1 }));
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({ title: '', description: '', status: 'pending' });
    setError('');
  };

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  const pageInfo = useMemo(() => {
    return `Page ${meta.page} of ${meta.totalPages || 1}`;
  }, [meta.page, meta.totalPages]);

  return (
    <div className="page">
      <section className="panel">
        <div className="panel-header list-header">
          <div>
            <h2>Todos</h2>
            <p className="muted">{pageInfo} • {meta.total} total</p>
            <div className="chips">
              {statusOptions.map((s) => (
                <button
                  key={s.value || 'all'}
                  type="button"
                  className={`chip ${query.status === s.value ? 'active' : ''}`}
                  onClick={() => handleStatusFilter(s.value)}
                  disabled={loading}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          <div className="header-actions">
            <button type="button" onClick={openCreateModal}>
              New Todo
            </button>
          </div>
        </div>

        {loading ? (
          <div className="skeletons">
            {[1, 2, 3].map((i) => (
              <div key={i} className="skeleton-card" />
            ))}
          </div>
        ) : todos.length === 0 ? (
          <div className="empty">No todos yet. Create your first one above.</div>
        ) : (
          <ul className="list">
            {todos.map((todo) => (
              <li key={todo._id} className="todo-card" data-status={todo.status}>
                <div className="todo-content">
                  <div className="todo-header">
                    <h3 className="todo-title">{todo.title}</h3>
                    <span className="todo-status" data-status={todo.status}>
                      {statusOptions.find((s) => s.value === todo.status)?.label || todo.status}
                    </span>
                  </div>
                  {todo.description && <p className="todo-description">{todo.description}</p>}
                  <p className="meta">Updated {new Date(todo.updatedAt).toLocaleString()}</p>
                </div>
                <div className="actions">
                  <button className="ghost" onClick={() => startEdit(todo)} disabled={submitting} title="Edit todo">
                    Edit
                  </button>
                  <button className="ghost danger" onClick={() => handleDelete(todo._id)} disabled={submitting} title="Delete todo">
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="pagination">
          <button
            className="ghost"
            onClick={() => setQuery((prev) => ({ ...prev, page: Math.max(prev.page - 1, 1) }))}
            disabled={loading || meta.page <= 1}
          >
            Previous
          </button>
          <span className="muted">{pageInfo}</span>
          <button
            className="ghost"
            onClick={() => setQuery((prev) => ({ ...prev, page: prev.page + 1 }))}
            disabled={loading || meta.page >= meta.totalPages}
          >
            Next
          </button>
          <select
            value={query.limit}
            onChange={(e) => setQuery((prev) => ({ ...prev, limit: Number(e.target.value), page: 1 }))}
            disabled={loading}
          >
            {[5, 10, 20, 50].map((size) => (
              <option key={size} value={size}>
                {size} / page
              </option>
            ))}
          </select>
        </div>
      </section>

      {showModal && (
        <div className="modal-backdrop" onClick={() => { setShowModal(false); resetForm(); }}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <p className="eyebrow">{editingId ? 'Edit Todo' : 'Create Todo'}</p>
                <h3>{editingId ? 'Update your task' : 'Add a new task'}</h3>
              </div>
              <button className="ghost" type="button" onClick={() => { setShowModal(false); resetForm(); }}>
                Close
              </button>
            </div>
            <form className="form" onSubmit={handleSubmit}>
              <label>
                <span>Title *</span>
                <input
                  type="text"
                  placeholder="Write a clear task"
                  value={form.title}
                  onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                  autoFocus
                />
              </label>
              <label>
                <span>Description</span>
                <textarea
                  placeholder="Optional details or steps"
                  value={form.description}
                  onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                />
              </label>
              <label>
                <span>Status</span>
                <select value={form.status} onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}>
                  {statusOptions.filter((s) => s.value !== '').map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
              <div className="modal-actions">
                <button className="ghost" type="button" onClick={() => { setShowModal(false); resetForm(); }}>
                  Cancel
                </button>
                <button type="submit" disabled={submitting}>
                  {submitting ? 'Saving…' : editingId ? 'Update Todo' : 'Add Todo'}
                </button>
              </div>
            </form>
            {error && <p className="error">{error}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

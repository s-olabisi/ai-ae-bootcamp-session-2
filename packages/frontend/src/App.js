import React, { useEffect, useState } from 'react';
import './App.css';

const emptyForm = {
  title: '',
  dueDate: '',
};

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formState, setFormState] = useState(emptyForm);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/tasks');

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const result = await response.json();
      setTasks(result);
      setError(null);
    } catch (err) {
      setError(`Failed to load tasks: ${err.message}`);
      console.error('Error fetching tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormState(emptyForm);
    setEditingTaskId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formState.title.trim()) {
      return;
    }

    try {
      setSaving(true);
      const isEditing = editingTaskId !== null;
      const endpoint = isEditing ? `/api/tasks/${editingTaskId}` : '/api/tasks';
      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: formState.title,
          dueDate: formState.dueDate || null,
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error || 'Failed to save task');
      }

      await loadTasks();
      resetForm();
    } catch (err) {
      setError(`Error saving task: ${err.message}`);
      console.error('Error saving task:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (task) => {
    setEditingTaskId(task.id);
    setFormState({
      title: task.title,
      dueDate: task.due_date || '',
    });
    setError(null);
  };

  const handleDelete = async (taskId) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error || 'Failed to delete task');
      }

      await loadTasks();
      if (editingTaskId === taskId) {
        resetForm();
      }
      setError(null);
    } catch (err) {
      setError(`Error deleting task: ${err.message}`);
      console.error('Error deleting task:', err);
    }
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="eyebrow">Bootcamp Task Manager</p>
        <h1>Plan, edit, and organize tasks</h1>
        <p className="app-subtitle">Track tasks, assign due dates, and keep the list sorted in a predictable order.</p>
      </header>

      <main className="app-main">
        <section className="panel task-form-panel">
          <div className="panel-heading">
            <h2>{editingTaskId ? 'Edit task' : 'Add task'}</h2>
            {editingTaskId && (
              <button className="secondary-button" type="button" onClick={resetForm}>
                Cancel edit
              </button>
            )}
          </div>

          <form className="task-form" onSubmit={handleSubmit}>
            <label htmlFor="task-title">Task title</label>
            <input
              id="task-title"
              type="text"
              value={formState.title}
              onChange={(event) => setFormState({ ...formState, title: event.target.value })}
              placeholder="Enter a task title"
            />

            <label htmlFor="task-due-date">Due date</label>
            <input
              id="task-due-date"
              type="date"
              value={formState.dueDate}
              onChange={(event) => setFormState({ ...formState, dueDate: event.target.value })}
            />

            <button type="submit" disabled={saving}>
              {saving ? 'Saving...' : editingTaskId ? 'Save changes' : 'Add task'}
            </button>
          </form>
        </section>

        <section className="panel task-list-panel">
          <div className="panel-heading">
            <h2>Tasks</h2>
            <p>{tasks.length} total</p>
          </div>

          {loading && <p className="status-message">Loading tasks...</p>}
          {error && <p className="status-message error-message">{error}</p>}

          {!loading && !error && tasks.length === 0 && (
            <p className="status-message">No tasks yet. Add your first one above.</p>
          )}

          {!loading && !error && tasks.length > 0 && (
            <ul className="task-list">
              {tasks.map((task) => (
                <li key={task.id} className="task-card">
                  <div className="task-content">
                    <h3>{task.title}</h3>
                    <p>
                      Due date: <span>{task.due_date || 'No due date'}</span>
                    </p>
                  </div>

                  <div className="task-actions">
                    <button className="secondary-button" type="button" onClick={() => handleEdit(task)}>
                      Edit
                    </button>
                    <button className="delete-button" type="button" onClick={() => handleDelete(task.id)}>
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;

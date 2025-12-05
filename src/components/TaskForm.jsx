import React, { useState, useEffect } from 'react';
import './TaskForm.css';

const TaskForm = ({ onSave, onCancel, onDelete, initialTask }) => {
  const [task, setTask] = useState({
    name: '',
    start: '',
    end: '',
    progress: 0,
    dependencies: []
  });

  useEffect(() => {
    if (initialTask) {
      setTask(initialTask);
    }
  }, [initialTask]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setTask(prev => ({
      ...prev,
      [name]: name === 'progress' ? parseInt(value) : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(task);
  };

  return (
    <div className="task-form-overlay">
      <div className="task-form-modal">
        <h2>{initialTask ? 'Edit Task' : 'Add New Task'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Task Name</label>
            <input
              type="text"
              name="name"
              value={task.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Start Date</label>
              <input
                type="date"
                name="start"
                value={task.start}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>End Date</label>
              <input
                type="date"
                name="end"
                value={task.end}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Progress ({task.progress}%)</label>
            <input
              type="range"
              name="progress"
              min="0"
              max="100"
              value={task.progress}
              onChange={handleChange}
            />
          </div>

          <div className="form-actions">
            {initialTask && (
              <button
                type="button"
                onClick={() => onDelete(task.id)}
                className="btn-delete"
                style={{ marginRight: 'auto' }}
              >
                Delete
              </button>
            )}
            <button type="button" onClick={onCancel} className="btn-cancel">Cancel</button>
            <button type="submit" className="btn-save">Save Task</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;

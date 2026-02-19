import React, { useState } from 'react';
import { Task, PRESET_COLORS } from '../types';
import { haptic } from '../lib/telegram';

interface Props {
  tasks: Task[];
  activeTaskId: string | null;
  onSelect: (id: string | null) => void;
  onAdd: (name: string, color: string) => any;
  onDelete: (id: string) => void;
  onEdit: (id: string, u: { name?: string; color?: string }) => void;
}

const TaskList: React.FC<Props> = ({ tasks, activeTaskId, onSelect, onAdd, onDelete, onEdit }) => {
  const [name, setName] = useState('');
  const [color, setColor] = useState(PRESET_COLORS[5]);
  const [adding, setAdding] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const handleAdd = () => {
    if (!name.trim()) return;
    haptic('medium');
    onAdd(name.trim(), color);
    setName(''); setAdding(false);
  };

  return (
    <div className="tasks-container">
      <div className="section-header">
        <h2 className="section-title">Tasks</h2>
        <button className="icon-btn" onClick={() => { haptic(); setAdding(!adding); }}>
          {adding ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>
          )}
        </button>
      </div>

      {adding && (
        <div className="card add-form animate-in">
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAdd()} placeholder="Task name..." autoFocus maxLength={50} />
          <div className="color-row">
            {PRESET_COLORS.map((c) => (
              <button key={c} className={`color-dot ${color === c ? 'active' : ''}`} style={{ background: c }} onClick={() => { haptic(); setColor(c); }}>
                {color === c && <svg width="12" height="12" viewBox="0 0 24 24" fill="white"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" /></svg>}
              </button>
            ))}
          </div>
          <button className="btn btn-primary full-w" onClick={handleAdd} disabled={!name.trim()} style={{ background: color, opacity: name.trim() ? 1 : 0.4 }}>Add Task</button>
        </div>
      )}

      {activeTaskId && (
        <button className="clear-btn" onClick={() => { haptic(); onSelect(null); }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
          Clear active task
        </button>
      )}

      <div className="task-list">
        {tasks.length === 0 && (
          <div className="empty">
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>
            <p>No tasks yet</p>
            <p className="sub">Add a task to track your focus</p>
          </div>
        )}

        {tasks.map((t) => (
          <div
            key={t.id}
            className={`task-item ${activeTaskId === t.id ? 'active' : ''}`}
            onClick={() => { if (editId !== t.id) { haptic(); onSelect(activeTaskId === t.id ? null : t.id); } }}
            style={{ borderLeftColor: t.color, ...(activeTaskId === t.id ? { background: t.color + '10' } : {}) }}
          >
            <div className="task-content">
              {editId === t.id ? (
                <input className="edit-input" value={editName} onChange={(e) => setEditName(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { onEdit(t.id, { name: editName.trim() || t.name }); setEditId(null); } if (e.key === 'Escape') setEditId(null); }}
                  onBlur={() => { onEdit(t.id, { name: editName.trim() || t.name }); setEditId(null); }}
                  autoFocus onClick={(e) => e.stopPropagation()}
                />
              ) : (
                <span className="task-name">{t.name}</span>
              )}
              {activeTaskId === t.id && <span className="badge" style={{ color: t.color }}>Active</span>}
            </div>
            <div className="task-actions" onClick={(e) => e.stopPropagation()}>
              <button className="act-btn" onClick={() => { haptic(); setEditId(t.id); setEditName(t.name); }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
              </button>
              <button className="act-btn del" onClick={() => { haptic('medium'); onDelete(t.id); }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TaskList;

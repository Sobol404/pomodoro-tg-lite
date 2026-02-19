import { useState, useMemo } from 'react';
import { Session, Task } from '../types';
import { loadSessions } from '../lib/storage';

export type FilterPeriod = 'day' | 'week' | 'month';

export interface TaskTimeData {
  taskId: string;
  taskName: string;
  taskColor: string;
  totalSeconds: number;
  sessions: number;
}

export interface DayData {
  date: string;
  totalSeconds: number;
  sessions: number;
}

function startOf(d: Date, p: FilterPeriod): Date {
  const r = new Date(d); r.setHours(0, 0, 0, 0);
  if (p === 'week') { const day = r.getDay(); r.setDate(r.getDate() - day + (day === 0 ? -6 : 1)); }
  if (p === 'month') r.setDate(1);
  return r;
}

function endOf(d: Date, p: FilterPeriod): Date {
  const s = startOf(d, p), r = new Date(s);
  if (p === 'day') r.setDate(r.getDate() + 1);
  else if (p === 'week') r.setDate(r.getDate() + 7);
  else r.setMonth(r.getMonth() + 1);
  r.setMilliseconds(-1);
  return r;
}

export function useAnalytics(tasks: Task[]) {
  const sessions = loadSessions();
  const [filter, setFilter] = useState<FilterPeriod>('week');

  const periodSessions = useMemo(() => {
    const s = startOf(new Date(), filter), e = endOf(new Date(), filter);
    return sessions.filter((x) => { const d = new Date(x.completed_at); return d >= s && d <= e; });
  }, [sessions, filter]);

  const prevPeriodSessions = useMemo(() => {
    const cs = startOf(new Date(), filter);
    const pe = new Date(cs); pe.setMilliseconds(-1);
    const ps = new Date(cs);
    if (filter === 'day') ps.setDate(ps.getDate() - 1);
    else if (filter === 'week') ps.setDate(ps.getDate() - 7);
    else ps.setMonth(ps.getMonth() - 1);
    return sessions.filter((x) => { const d = new Date(x.completed_at); return d >= ps && d <= pe; });
  }, [sessions, filter]);

  const totalFocusSeconds = useMemo(() => periodSessions.reduce((s, x) => s + x.duration_seconds, 0), [periodSessions]);
  const prevTotal = useMemo(() => prevPeriodSessions.reduce((s, x) => s + x.duration_seconds, 0), [prevPeriodSessions]);
  const focusChange = useMemo(() => {
    if (prevTotal === 0) return totalFocusSeconds > 0 ? 100 : 0;
    return Math.round(((totalFocusSeconds - prevTotal) / prevTotal) * 100);
  }, [totalFocusSeconds, prevTotal]);

  const taskTimeData = useMemo((): TaskTimeData[] => {
    const m = new Map<string, TaskTimeData>();
    periodSessions.forEach((s) => {
      const tid = s.task_id || '_none';
      const task = tasks.find((t) => t.id === s.task_id);
      if (!m.has(tid)) m.set(tid, { taskId: tid, taskName: s.task_name || task?.name || 'No Task', taskColor: s.task_color || task?.color || '#6b7280', totalSeconds: 0, sessions: 0 });
      const e = m.get(tid)!;
      e.totalSeconds += s.duration_seconds;
      e.sessions++;
    });
    return [...m.values()].sort((a, b) => b.totalSeconds - a.totalSeconds);
  }, [periodSessions, tasks]);

  const heatmapData = useMemo((): DayData[] => {
    const m = new Map<string, DayData>();
    for (let i = 89; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const k = d.toISOString().slice(0, 10);
      m.set(k, { date: k, totalSeconds: 0, sessions: 0 });
    }
    sessions.forEach((s) => {
      const k = s.completed_at.slice(0, 10);
      if (m.has(k)) { const e = m.get(k)!; e.totalSeconds += s.duration_seconds; e.sessions++; }
    });
    return [...m.values()];
  }, [sessions]);

  return {
    filter, setFilter,
    totalFocusSeconds, prevTotal, focusChange,
    sessionCount: periodSessions.length,
    prevSessionCount: prevPeriodSessions.length,
    taskTimeData, heatmapData,
  };
}

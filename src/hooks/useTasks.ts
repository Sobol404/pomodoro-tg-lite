import { useState, useCallback } from 'react';
import { Task } from '../types';
import * as store from '../lib/storage';

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>(store.loadTasks);

  const sync = useCallback((fn: () => void) => {
    fn();
    setTasks(store.loadTasks());
  }, []);

  const add = useCallback((name: string, color: string) => {
    const t = store.addTask(name, color);
    setTasks(store.loadTasks());
    return t;
  }, []);

  const remove = useCallback((id: string) => sync(() => store.deleteTask(id)), [sync]);
  const edit = useCallback((id: string, u: Partial<Pick<Task, 'name' | 'color'>>) => sync(() => store.updateTask(id, u)), [sync]);

  return { tasks, add, remove, edit };
}

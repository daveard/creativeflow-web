import { create } from 'zustand';
import type { Task, TaskStatus } from '../types';
import { taskApi } from '../api/tasks';

interface TaskStore {
  tasksByStatus: Record<TaskStatus, Task[]>;
  isLoading: boolean;
  fetchTasksByProject: (projectId: string) => Promise<void>;
  moveTask: (taskId: string, newStatus: TaskStatus, position: number) => void;
  addTask: (task: Task) => void;
  updateTask: (task: Task) => void;
  removeTask: (taskId: string) => void;
}

const initialTasks: Record<TaskStatus, Task[]> = {
  todo: [],
  doing: [],
  review: [],
  needs_revision: [],
  done: [],
};

export const useTaskStore = create<TaskStore>()((set, get) => ({
  tasksByStatus: initialTasks,
  isLoading: false,

  fetchTasksByProject: async (projectId: string) => {
    set({ isLoading: true });
    try {
      const tasks = await taskApi.getByProject(projectId);
      const grouped: Record<TaskStatus, Task[]> = {
        todo: tasks.filter((t) => t.status === 'todo'),
        doing: tasks.filter((t) => t.status === 'doing'),
        review: tasks.filter((t) => t.status === 'review'),
        needs_revision: tasks.filter((t) => t.status === 'needs_revision'),
        done: tasks.filter((t) => t.status === 'done'),
      };
      set({ tasksByStatus: grouped, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  moveTask: (taskId: string, newStatus: TaskStatus, position: number) => {
    const { tasksByStatus } = get();
    let movedTask: Task | undefined;

    const newTasks = { ...tasksByStatus };
    for (const status of Object.keys(newTasks) as TaskStatus[]) {
      newTasks[status] = newTasks[status].filter((t) => {
        if (t.id === taskId) {
          movedTask = { ...t, status: newStatus, position };
          return false;
        }
        return true;
      });
    }

    if (movedTask) {
      const column = newTasks[newStatus];
      column.splice(position, 0, movedTask);
      column.forEach((t, i) => (t.position = i));
      set({ tasksByStatus: newTasks });
    }
  },

  addTask: (task: Task) => {
    const { tasksByStatus } = get();
    set({
      tasksByStatus: {
        ...tasksByStatus,
        [task.status]: [...tasksByStatus[task.status], task],
      },
    });
  },

  updateTask: (task: Task) => {
    const { tasksByStatus } = get();
    const newTasks = { ...tasksByStatus };
    for (const status of Object.keys(newTasks) as TaskStatus[]) {
      newTasks[status] = newTasks[status].map((t) => (t.id === task.id ? task : t));
    }
    set({ tasksByStatus: newTasks });
  },

  removeTask: (taskId: string) => {
    const { tasksByStatus } = get();
    const newTasks = { ...tasksByStatus };
    for (const status of Object.keys(newTasks) as TaskStatus[]) {
      newTasks[status] = newTasks[status].filter((t) => t.id !== taskId);
    }
    set({ tasksByStatus: newTasks });
  },
}));
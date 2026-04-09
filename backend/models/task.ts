export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'archived';

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  category: string;
  projectId: string;
  createdAt: string;
  updatedAt: string;
  dueDate?: string;
  tags: string[];
}

export const createTask = (input: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Task => {
  const now = new Date().toISOString();
  return {
    ...input,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
  };
};


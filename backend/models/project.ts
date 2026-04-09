import type { Task } from './task';

export interface Project {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  tasks: Task[];
}

export const createProject = (input: Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'tasks'>): Project => {
  const now = new Date().toISOString();
  return {
    ...input,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
    tasks: [],
  };
};


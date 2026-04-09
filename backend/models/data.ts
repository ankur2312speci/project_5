import bcrypt from 'bcryptjs';
import type { Project } from './project';
import type { Task, TaskPriority, TaskStatus } from './task';
import type { User, UserStats } from './user';

const nowIso = () => new Date().toISOString();

const hash = (plain: string) => bcrypt.hashSync(plain, 10);

export const users: User[] = [
  {
    id: 'u1',
    email: 'demo@flowstate.app',
    name: 'FlowState Demo',
    passwordHash: hash('password123'),
    createdAt: nowIso(),
  },
];

const seedTasks = (projectId: string): Task[] => {
  const now = nowIso();
  const make = (
    id: string,
    title: string,
    status: TaskStatus,
    priority: TaskPriority,
    category: string,
    extra?: Partial<Task>,
  ): Task => ({
    id,
    title,
    description: extra?.description,
    status,
    priority,
    category,
    projectId,
    createdAt: now,
    updatedAt: now,
    dueDate: extra?.dueDate,
    tags: extra?.tags ?? [],
  });

  return [
    make('t1', 'Design system architecture', 'done', 'high', 'Design', {
      description: 'Plan the component library and design tokens',
      tags: ['design', 'planning'],
    }),
    make('t2', 'Implement authentication flow', 'in_progress', 'urgent', 'Development', {
      description: 'Set up login, signup, and password reset',
      tags: ['auth', 'security'],
    }),
    make('t3', 'Write API documentation', 'todo', 'medium', 'Documentation', {
      description: 'Document all endpoints and data models',
      dueDate: new Date(Date.now() + 86400000 * 3).toISOString(),
      tags: ['docs'],
    }),
  ];
};

export const projects: Project[] = (() => {
  const p1: Project = {
    id: 'p1',
    name: 'FlowState Core',
    description: 'Core features and infrastructure',
    createdAt: nowIso(),
    updatedAt: nowIso(),
    tasks: [],
  };

  p1.tasks = seedTasks(p1.id);

  return [p1];
})();

export const findUserByEmail = (email: string) => users.find(u => u.email === email.toLowerCase());

export const getUserStats = (userId: string): UserStats => {
  // In this demo, all projects/tasks belong to the single demo user
  const allTasks = projects.flatMap(p => p.tasks);
  const totalTasks = allTasks.length;
  const completedTasks = allTasks.filter(t => t.status === 'done').length;
  const inProgressTasks = allTasks.filter(t => t.status === 'in_progress').length;
  const overdueTasks = allTasks.filter(
    t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done',
  ).length;
  const completionRate = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Mock a simple "weekly completed" dataset
  const weeklyCompleted = [3, 5, 4, 6, 7, 2, 4];

  const productivityScore = Math.min(
    100,
    Math.round(completionRate * 0.7 + weeklyCompleted.reduce((a, b) => a + b, 0) * 3),
  );

  return {
    totalTasks,
    completedTasks,
    inProgressTasks,
    overdueTasks,
    completionRate,
    weeklyCompleted,
    productivityScore,
  };
};


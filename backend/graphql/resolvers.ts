import type { Task, TaskStatus } from '../models/task';
import type { Project, } from '../models/project';
import type { User } from '../models/user';
import { projects, users, findUserByEmail, getUserStats } from '../models/data';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export interface GraphQLContext {
  user: User | null;
}

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

const createToken = (user: User) =>
  jwt.sign({ sub: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

export const resolvers = {
  DateTime: {
    __parseValue(value: string) {
      return new Date(value);
    },
    __serialize(value: Date | string) {
      return value instanceof Date ? value.toISOString() : value;
    },
  },
  Query: {
    me: (_: unknown, __: unknown, ctx: GraphQLContext) => ctx.user,
    getProjects: () => projects,
    getTasks: (
      _: unknown,
      args: { projectId?: string; status?: TaskStatus },
    ): Task[] => {
      let all: Task[] = projects.flatMap(p => p.tasks);
      if (args.projectId) {
        all = all.filter(t => t.projectId === args.projectId);
      }
      if (args.status) {
        all = all.filter(t => t.status === args.status);
      }
      return all;
    },
    getUserStats: (_: unknown, __: unknown, ctx: GraphQLContext) => {
      const user = ctx.user ?? users[0];
      return getUserStats(user.id);
    },
  },
  Mutation: {
    register: async (
      _: unknown,
      args: { email: string; name: string; password: string },
    ) => {
      const existing = findUserByEmail(args.email);
      if (existing) {
        throw new Error('User already exists');
      }
      const now = new Date().toISOString();
      const user: User = {
        id: `u${users.length + 1}`,
        email: args.email.toLowerCase(),
        name: args.name,
        passwordHash: await bcrypt.hash(args.password, 10),
        createdAt: now,
      };
      users.push(user);
      const token = createToken(user);
      return { token, user };
    },
    login: async (_: unknown, args: { email: string; password: string }) => {
      const user = findUserByEmail(args.email);
      if (!user) {
        throw new Error('Invalid credentials');
      }
      const valid = await bcrypt.compare(args.password, user.passwordHash);
      if (!valid) {
        throw new Error('Invalid credentials');
      }
      const token = createToken(user);
      return { token, user };
    },
    createProject: (
      _: unknown,
      args: { input: { name: string; description?: string } },
    ): Project => {
      const now = new Date().toISOString();
      const project: Project = {
        id: `p${projects.length + 1}`,
        name: args.input.name,
        description: args.input.description,
        createdAt: now,
        updatedAt: now,
        tasks: [],
      };
      projects.push(project);
      return project;
    },
    deleteProject: (_: unknown, args: { id: string }): boolean => {
      const index = projects.findIndex(p => p.id === args.id);
      if (index === -1) return false;
      projects.splice(index, 1);
      return true;
    },
    createTask: (
      _: unknown,
      args: {
        input: {
          projectId: string;
          title: string;
          description?: string;
          status?: TaskStatus;
          priority?: Task['priority'];
          category?: string;
          dueDate?: string;
          tags?: string[];
        };
      },
    ): Task => {
      const project = projects.find(p => p.id === args.input.projectId);
      if (!project) {
        throw new Error('Project not found');
      }
      const now = new Date().toISOString();
      const task: Task = {
        id: `t${project.tasks.length + 1}-${Date.now()}`,
        title: args.input.title,
        description: args.input.description,
        status: args.input.status ?? 'todo',
        priority: args.input.priority ?? 'medium',
        category: args.input.category ?? 'General',
        projectId: args.input.projectId,
        createdAt: now,
        updatedAt: now,
        dueDate: args.input.dueDate,
        tags: args.input.tags ?? [],
      };
      project.tasks.push(task);
      project.updatedAt = now;
      return task;
    },
    updateTask: (
      _: unknown,
      args: {
        id: string;
        input: Partial<
          Pick<
            Task,
            'title' | 'description' | 'status' | 'priority' | 'category' | 'dueDate' | 'tags'
          >
        >;
      },
    ): Task => {
      const project = projects.find(p => p.tasks.some(t => t.id === args.id));
      if (!project) {
        throw new Error('Task not found');
      }
      const task = project.tasks.find(t => t.id === args.id)!;
      Object.assign(task, args.input, { updatedAt: new Date().toISOString() });
      project.updatedAt = new Date().toISOString();
      return task;
    },
    deleteTask: (_: unknown, args: { id: string }): boolean => {
      const project = projects.find(p => p.tasks.some(t => t.id === args.id));
      if (!project) return false;
      const index = project.tasks.findIndex(t => t.id === args.id);
      if (index === -1) return false;
      project.tasks.splice(index, 1);
      project.updatedAt = new Date().toISOString();
      return true;
    },
    toggleTaskComplete: (_: unknown, args: { id: string }): Task => {
      const project = projects.find(p => p.tasks.some(t => t.id === args.id));
      if (!project) {
        throw new Error('Task not found');
      }
      const task = project.tasks.find(t => t.id === args.id)!;
      task.status = task.status === 'done' ? 'todo' : 'done';
      task.updatedAt = new Date().toISOString();
      project.updatedAt = task.updatedAt;
      return task;
    },
  },
  Project: {
    tasks: (project: Project) => project.tasks,
  },
};


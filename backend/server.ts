import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { makeExecutableSchema } from '@graphql-tools/schema';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

interface User {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
}

type TaskStatus = 'todo' | 'in_progress' | 'done' | 'archived';
type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

interface Task {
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

interface TaskStats {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
  completionRate: number;
  weeklyCompleted: number[];
  productivityScore: number;
}

interface Context {
  user: User | null;
}

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL is required');
}
const adapter = new PrismaPg({ connectionString: databaseUrl });
const prisma = new PrismaClient({ adapter });

const typeDefs = /* GraphQL */ `
  scalar DateTime

  enum TaskStatus {
    todo
    in_progress
    done
    archived
  }

  enum TaskPriority {
    low
    medium
    high
    urgent
  }

  type Task {
    id: ID!
    title: String!
    description: String
    status: TaskStatus!
    priority: TaskPriority!
    category: String!
    projectId: ID!
    createdAt: DateTime!
    updatedAt: DateTime!
    dueDate: DateTime
    tags: [String!]!
  }

  type Project {
    id: ID!
    name: String!
    description: String
    createdAt: DateTime!
    updatedAt: DateTime!
    tasks: [Task!]!
  }

  type User {
    id: ID!
    email: String!
    name: String!
    createdAt: DateTime!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type UserStats {
    totalTasks: Int!
    completedTasks: Int!
    inProgressTasks: Int!
    overdueTasks: Int!
    completionRate: Int!
    weeklyCompleted: [Int!]!
    productivityScore: Int!
  }

  input CreateProjectInput {
    name: String!
    description: String
  }

  input CreateTaskInput {
    projectId: ID!
    title: String!
    description: String
    status: TaskStatus!
    priority: TaskPriority!
    category: String!
    dueDate: DateTime
    tags: [String!]!
  }

  input UpdateTaskInput {
    title: String
    description: String
    status: TaskStatus
    priority: TaskPriority
    category: String
    dueDate: DateTime
    tags: [String!]
  }

  type Query {
    getProjects: [Project!]!
    getTasks(projectId: ID, status: TaskStatus): [Task!]!
    getUserStats: UserStats!
  }

  type Mutation {
    createProject(input: CreateProjectInput!): Project!
    deleteProject(id: ID!): Boolean!
    createTask(input: CreateTaskInput!): Task!
    updateTask(id: ID!, input: UpdateTaskInput!): Task!
    deleteTask(id: ID!): Boolean!
    toggleTaskComplete(id: ID!): Task!
    login(email: String!, password: String!): AuthPayload!
    register(email: String!, name: String!, password: String!): AuthPayload!
  }
`;

const projects: { id: string; name: string; description?: string; createdAt: string; updatedAt: string }[] = [];
const tasks: Task[] = [];

function seedDemoData() {
  if (projects.length > 0 || tasks.length > 0) return;
  const now = new Date().toISOString();
  const projectId = 'p1';
  projects.push({
    id: projectId,
    name: 'Demo Project',
    description: 'Example project to get you started',
    createdAt: now,
    updatedAt: now,
  });
  tasks.push(
    {
      id: '1',
      title: 'Design system architecture',
      description: 'Plan the component library and design tokens',
      status: 'done',
      priority: 'high',
      category: 'Design',
      projectId,
      createdAt: now,
      updatedAt: now,
      tags: ['design', 'planning'],
    },
    {
      id: '2',
      title: 'Implement authentication flow',
      description: 'Set up login, signup, and password reset',
      status: 'in_progress',
      priority: 'urgent',
      category: 'Development',
      projectId,
      createdAt: now,
      updatedAt: now,
      tags: ['auth', 'security'],
    },
    {
      id: '3',
      title: 'Write API documentation',
      description: 'Document all endpoints and data models',
      status: 'todo',
      priority: 'medium',
      category: 'Documentation',
      projectId,
      createdAt: now,
      updatedAt: now,
      dueDate: new Date(Date.now() + 3 * 86400000).toISOString(),
      tags: ['docs'],
    },
  );
}

seedDemoData();

function computeStats(allTasks: Task[]): TaskStats {
  const total = allTasks.length;
  const completedTasks = allTasks.filter(t => t.status === 'done').length;
  const inProgressTasks = allTasks.filter(t => t.status === 'in_progress').length;
  const overdueTasks = allTasks.filter(
    t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done',
  ).length;
  const completionRate = total ? Math.round((completedTasks / total) * 100) : 0;
  const weeklyCompleted = Array.from({ length: 7 }, () => 0);
  const productivityScore = completionRate + inProgressTasks * 2;
  return { totalTasks: total, completedTasks, inProgressTasks, overdueTasks, completionRate, weeklyCompleted, productivityScore };
}

const resolvers = {
  Query: {
    getProjects: (_: unknown, __: unknown, ctx: Context) => {
      if (!ctx.user) {
        throw new Error('Unauthorized');
      }
      return projects.map(p => ({
        ...p,
        tasks: tasks.filter(t => t.projectId === p.id),
      }));
    },
    getTasks: (_: unknown, args: { projectId?: string; status?: Task['status'] }, ctx: Context) => {
      if (!ctx.user) {
        throw new Error('Unauthorized');
      }
      let filtered = tasks.slice();
      if (args.projectId) {
        filtered = filtered.filter(t => t.projectId === args.projectId);
      }
      if (args.status) {
        filtered = filtered.filter(t => t.status === args.status);
      }
      return filtered;
    },
    getUserStats: (_: unknown, __: unknown, ctx: Context) => {
      if (!ctx.user) {
        throw new Error('Unauthorized');
      }
      return computeStats(tasks);
    },
  },
  Mutation: {
    createProject: (_: unknown, args: { input: { name: string; description?: string } }, ctx: Context) => {
      if (!ctx.user) {
        throw new Error('Unauthorized');
      }
      const now = new Date().toISOString();
      const project = {
        id: `p${projects.length + 1}`,
        name: args.input.name,
        description: args.input.description,
        createdAt: now,
        updatedAt: now,
      };
      projects.push(project);
      return { ...project, tasks: tasks.filter(t => t.projectId === project.id) };
    },
    deleteProject: (_: unknown, args: { id: string }, ctx: Context) => {
      if (!ctx.user) {
        throw new Error('Unauthorized');
      }
      const index = projects.findIndex(p => p.id === args.id);
      if (index === -1) return false;
      projects.splice(index, 1);
      for (let i = tasks.length - 1; i >= 0; i -= 1) {
        if (tasks[i].projectId === args.id) {
          tasks.splice(i, 1);
        }
      }
      return true;
    },
    createTask: (_: unknown, args: { input: Omit<Task, 'id' | 'createdAt' | 'updatedAt'> }, ctx: Context) => {
      if (!ctx.user) {
        throw new Error('Unauthorized');
      }
      const now = new Date().toISOString();
      const task: Task = {
        ...args.input,
        id: `${tasks.length + 1}`,
        createdAt: now,
        updatedAt: now,
      };
      tasks.push(task);
      return task;
    },
    updateTask: (_: unknown, args: { id: string; input: Partial<Task> }, ctx: Context) => {
      if (!ctx.user) {
        throw new Error('Unauthorized');
      }
      const task = tasks.find(t => t.id === args.id);
      if (!task) {
        throw new Error('Task not found');
      }
      Object.assign(task, args.input, { updatedAt: new Date().toISOString() });
      return task;
    },
    deleteTask: (_: unknown, args: { id: string }, ctx: Context) => {
      if (!ctx.user) {
        throw new Error('Unauthorized');
      }
      const index = tasks.findIndex(t => t.id === args.id);
      if (index === -1) return false;
      tasks.splice(index, 1);
      return true;
    },
    toggleTaskComplete: (_: unknown, args: { id: string }, ctx: Context) => {
      if (!ctx.user) {
        throw new Error('Unauthorized');
      }
      const task = tasks.find(t => t.id === args.id);
      if (!task) {
        throw new Error('Task not found');
      }
      task.status = task.status === 'done' ? 'todo' : 'done';
      task.updatedAt = new Date().toISOString();
      return task;
    },
    register: async (_: unknown, args: { email: string; name: string; password: string }) => {
      const normalizedEmail = args.email.toLowerCase();
      const existing = await prisma.user.findUnique({
        where: { email: normalizedEmail },
      });
      if (existing) {
        throw new Error('Email already in use');
      }
      const passwordHash = await bcrypt.hash(args.password, 10);
      const user = await prisma.user.create({
        data: {
          email: normalizedEmail,
          name: args.name,
          passwordHash,
        },
      });
      const authUser: User = {
        id: user.id,
        email: user.email,
        name: args.name,
        passwordHash,
      };
      const token = jwt.sign({ sub: authUser.id }, JWT_SECRET, { expiresIn: '7d' });
      return {
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          createdAt: user.createdAt.toISOString(),
        },
      };
    },
    login: async (_: unknown, args: { email: string; password: string }) => {
      const user = await prisma.user.findUnique({
        where: { email: args.email.toLowerCase() },
      });
      if (!user) {
        throw new Error('Invalid credentials');
      }
      const ok = await bcrypt.compare(args.password, user.passwordHash);
      if (!ok) {
        throw new Error('Invalid credentials');
      }
      const token = jwt.sign({ sub: user.id }, JWT_SECRET, { expiresIn: '7d' });
      return {
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          createdAt: user.createdAt.toISOString(),
        },
      };
    },
  },
};

async function start() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  const schema = makeExecutableSchema({ typeDefs, resolvers });
  const server = new ApolloServer<Context>({ schema });
  await server.start();

  app.use(
    '/graphql',
    expressMiddleware(server, {
      context: async ({ req }) => {
        const auth = req.headers.authorization;
        if (!auth?.startsWith('Bearer ')) {
          return { user: null };
        }
        try {
          const token = auth.slice('Bearer '.length);
          const decoded = jwt.verify(token, JWT_SECRET) as { sub: string };
          const user = await prisma.user.findUnique({ where: { id: decoded.sub } });
          if (!user) {
            return { user: null };
          }
          return {
            user: {
              id: user.id,
              email: user.email,
              name: user.name,
              passwordHash: user.passwordHash,
            },
          };
        } catch {
          return { user: null };
        }
      },
    }),
  );

  const port = Number(process.env.PORT) || 4000;
  app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`GraphQL server running at http://localhost:${port}/graphql`);
  });
}

start().catch(err => {
  // eslint-disable-next-line no-console
  console.error('Failed to start GraphQL server', err);
});

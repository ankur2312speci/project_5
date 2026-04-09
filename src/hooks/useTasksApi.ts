import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { GET_PROJECTS, GET_TASKS, GET_USER_STATS } from '@/graphql/queries';
import {
  CREATE_PROJECT,
  DELETE_PROJECT,
  CREATE_TASK,
  UPDATE_TASK,
  DELETE_TASK,
  TOGGLE_TASK_COMPLETE,
} from '@/graphql/mutations';
import { graphQLRequest } from '@/services/graphqlClient';
import type { Task, TaskStats } from '@/types/task';

const PROJECTS_KEY = ['projects'];
const TASKS_KEY = (projectId?: string) => ['tasks', projectId ?? 'all'];
const USER_STATS_KEY = ['userStats'];

export interface ProjectWithTasks {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  tasks: Task[];
}

interface GetProjectsResponse {
  getProjects: {
    id: string;
    name: string;
    description?: string;
    createdAt: string;
    updatedAt: string;
    tasks: Task[];
  }[];
}

interface GetTasksResponse {
  getTasks: Task[];
}

interface GetUserStatsResponse {
  getUserStats: {
    totalTasks: number;
    completedTasks: number;
    inProgressTasks: number;
    overdueTasks: number;
    completionRate: number;
    weeklyCompleted: number[];
    productivityScore: number;
  };
}

export function useProjects() {
  const queryClient = useQueryClient();

  const projectsQuery = useQuery<ProjectWithTasks[]>({
    queryKey: PROJECTS_KEY,
    queryFn: async () => {
      const data = await graphQLRequest<GetProjectsResponse>({ query: GET_PROJECTS });
      return data.getProjects;
    },
  });

  const createProject = useMutation({
    mutationFn: async (input: { name: string; description?: string }) => {
      return graphQLRequest<{ createProject: ProjectWithTasks }>({
        query: CREATE_PROJECT,
        variables: { input },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROJECTS_KEY });
    },
  });

  const deleteProject = useMutation({
    mutationFn: async (id: string) => {
      return graphQLRequest<{ deleteProject: boolean }>({
        query: DELETE_PROJECT,
        variables: { id },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROJECTS_KEY });
    },
  });

  return {
    projectsQuery,
    createProject,
    deleteProject,
  };
}

export function useTasks(projectId?: string) {
  const queryClient = useQueryClient();

  const tasksQuery = useQuery<Task[]>({
    queryKey: TASKS_KEY(projectId),
    queryFn: async () => {
      const data = await graphQLRequest<GetTasksResponse>({
        query: GET_TASKS,
        variables: { projectId },
      });
      return data.getTasks;
    },
  });

  const createTask = useMutation({
    mutationFn: async (
      input: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'projectId'> & { projectId: string },
    ) => {
      return graphQLRequest<{ createTask: Task }>({
        query: CREATE_TASK,
        variables: {
          input: {
            projectId: input.projectId,
            title: input.title,
            description: input.description,
            status: input.status,
            priority: input.priority,
            category: input.category,
            dueDate: input.dueDate,
            tags: input.tags,
          },
        },
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: TASKS_KEY(variables.projectId) });
      queryClient.invalidateQueries({ queryKey: USER_STATS_KEY });
    },
  });

  const updateTask = useMutation({
    mutationFn: async (params: { id: string; updates: Partial<Task> }) => {
      return graphQLRequest<{ updateTask: Task }>({
        query: UPDATE_TASK,
        variables: {
          id: params.id,
          input: {
            title: params.updates.title,
            description: params.updates.description,
            status: params.updates.status,
            priority: params.updates.priority,
            category: params.updates.category,
            dueDate: params.updates.dueDate,
            tags: params.updates.tags,
          },
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TASKS_KEY(projectId) });
      queryClient.invalidateQueries({ queryKey: USER_STATS_KEY });
    },
  });

  const deleteTask = useMutation({
    mutationFn: async (id: string) => {
      return graphQLRequest<{ deleteTask: boolean }>({
        query: DELETE_TASK,
        variables: { id },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TASKS_KEY(projectId) });
      queryClient.invalidateQueries({ queryKey: USER_STATS_KEY });
    },
  });

  const toggleTaskComplete = useMutation({
    mutationFn: async (id: string) => {
      return graphQLRequest<{ toggleTaskComplete: Task }>({
        query: TOGGLE_TASK_COMPLETE,
        variables: { id },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TASKS_KEY(projectId) });
      queryClient.invalidateQueries({ queryKey: USER_STATS_KEY });
    },
  });

  return {
    tasksQuery,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskComplete,
  };
}

export function useUserStats(): { statsQuery: { data?: TaskStats; isLoading: boolean; error: unknown } } {
  const statsQuery = useQuery<TaskStats>({
    queryKey: USER_STATS_KEY,
    queryFn: async () => {
      const data = await graphQLRequest<GetUserStatsResponse>({ query: GET_USER_STATS });
      const s = data.getUserStats;
      return {
        total: s.totalTasks,
        completed: s.completedTasks,
        inProgress: s.inProgressTasks,
        overdue: s.overdueTasks,
        completionRate: s.completionRate,
        streak: Math.max(1, Math.min(30, s.productivityScore / 3)),
      } satisfies TaskStats;
    },
  });

  return { statsQuery };
}


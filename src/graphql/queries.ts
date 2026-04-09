export const GET_PROJECTS = /* GraphQL */ `
  query GetProjects {
    getProjects {
      id
      name
      description
      createdAt
      updatedAt
      tasks {
        id
        title
        description
        status
        priority
        category
        projectId
        createdAt
        updatedAt
        dueDate
        tags
      }
    }
  }
`;

export const GET_TASKS = /* GraphQL */ `
  query GetTasks($projectId: ID, $status: TaskStatus) {
    getTasks(projectId: $projectId, status: $status) {
      id
      title
      description
      status
      priority
      category
      projectId
      createdAt
      updatedAt
      dueDate
      tags
    }
  }
`;

export const GET_USER_STATS = /* GraphQL */ `
  query GetUserStats {
    getUserStats {
      totalTasks
      completedTasks
      inProgressTasks
      overdueTasks
      completionRate
      weeklyCompleted
      productivityScore
    }
  }
`;


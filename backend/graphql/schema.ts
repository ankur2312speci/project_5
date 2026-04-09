export const typeDefs = /* GraphQL */ `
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

  type User {
    id: ID!
    email: String!
    name: String!
    createdAt: DateTime!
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

  type UserStats {
    totalTasks: Int!
    completedTasks: Int!
    inProgressTasks: Int!
    overdueTasks: Int!
    completionRate: Int!
    weeklyCompleted: [Int!]!
    productivityScore: Int!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type Query {
    me: User
    getProjects: [Project!]!
    getTasks(projectId: ID, status: TaskStatus): [Task!]!
    getUserStats: UserStats!
  }

  input CreateProjectInput {
    name: String!
    description: String
  }

  input CreateTaskInput {
    projectId: ID!
    title: String!
    description: String
    status: TaskStatus = todo
    priority: TaskPriority = medium
    category: String = "General"
    dueDate: DateTime
    tags: [String!]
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

  type Mutation {
    # Auth
    register(email: String!, name: String!, password: String!): AuthPayload!
    login(email: String!, password: String!): AuthPayload!

    # Projects
    createProject(input: CreateProjectInput!): Project!
    deleteProject(id: ID!): Boolean!

    # Tasks
    createTask(input: CreateTaskInput!): Task!
    updateTask(id: ID!, input: UpdateTaskInput!): Task!
    deleteTask(id: ID!): Boolean!
    toggleTaskComplete(id: ID!): Task!
  }
`;


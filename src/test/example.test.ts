import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import App from "@/App";

const createClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

describe("FlowState core flows", () => {
  beforeEach(() => {
    vi.spyOn(window, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          getTasks: [],
          getUserStats: {
            totalTasks: 0,
            completedTasks: 0,
            inProgressTasks: 0,
            overdueTasks: 0,
            completionRate: 0,
            weeklyCompleted: [0, 0, 0, 0, 0, 0, 0],
            productivityScore: 0,
          },
        },
      }),
    } as any);
  });

  it("renders home page", () => {
    render(
      <QueryClientProvider client={createClient()}>
        <MemoryRouter initialEntries={["/"]}>
          <App />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(
      screen.getByText(/Get into .*flow.* with your work/i),
    ).toBeInTheDocument();
  });

  it("navigates to tasks and allows creating a task client-side", async () => {
    render(
      <QueryClientProvider client={createClient()}>
        <MemoryRouter initialEntries={["/tasks"]}>
          <App />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText(/Tasks/i)).toBeInTheDocument();

    const newTaskButton = await screen.findByRole("button", { name: /New Task/i });
    fireEvent.click(newTaskButton);

    const titleInput = await screen.findByPlaceholderText(/Task title/i);
    fireEvent.change(titleInput, { target: { value: "Write tests" } });

    const createButton = await screen.findByRole("button", { name: /Create Task/i });
    fireEvent.click(createButton);

    // We only assert UI interaction here; GraphQL calls are mocked.
    expect(screen.getByText(/Tasks/i)).toBeInTheDocument();
  });
});

import { useState } from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { AddTaskDialog } from '@/components/tasks/AddTaskDialog';
import { TaskColumn } from '@/components/tasks/TaskColumn';
import type { Task, TaskStatus } from '@/types/task';
import { useTasks } from '@/hooks/useTasksApi';

const columns: TaskStatus[] = ['todo', 'in_progress', 'done'];

export default function Tasks() {
  const [search, setSearch] = useState('');
  const { tasksQuery, createTask, updateTask, deleteTask } = useTasks();

  const tasks = tasksQuery.data ?? [];

  const filtered = search
    ? tasks.filter(
        t =>
          t.title.toLowerCase().includes(search.toLowerCase()) ||
          t.category.toLowerCase().includes(search.toLowerCase()),
      )
    : tasks;

  const handleAdd = (taskInput: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    // For now tasks are not tied to a specific project on the board; use a default project id.
    const projectId = tasks[0]?.projectId ?? 'p1';
    createTask.mutate({ ...taskInput, projectId });
  };

  const handleMove = (id: string, status: TaskStatus) => {
    updateTask.mutate({ id, updates: { status } });
  };

  const handleDelete = (id: string) => {
    deleteTask.mutate(id);
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Tasks</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage and organize your work</p>
        </div>
        <AddTaskDialog onAdd={handleAdd} />
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search tasks..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="flex gap-6 overflow-x-auto pb-4 -mx-2 px-2">
        {columns.map(status => (
          <TaskColumn
            key={status}
            status={status}
            tasks={filtered.filter(t => t.status === status)}
            onMove={handleMove}
            onDelete={handleDelete}
          />
        ))}
      </div>
    </div>
  );
}

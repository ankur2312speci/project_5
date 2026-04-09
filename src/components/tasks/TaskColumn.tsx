import { AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { Task, TaskStatus } from '@/types/task';
import { TaskCard } from './TaskCard';

const statusConfig: Record<TaskStatus, { label: string; dotClass: string }> = {
  todo: { label: 'To Do', dotClass: 'bg-muted-foreground' },
  in_progress: { label: 'In Progress', dotClass: 'bg-warning' },
  done: { label: 'Done', dotClass: 'bg-success' },
  archived: { label: 'Archived', dotClass: 'bg-muted-foreground/50' },
};

interface TaskColumnProps {
  status: TaskStatus;
  tasks: Task[];
  onMove: (id: string, status: TaskStatus) => void;
  onDelete: (id: string) => void;
}

export function TaskColumn({ status, tasks, onMove, onDelete }: TaskColumnProps) {
  const config = statusConfig[status];
  return (
    <div className="flex flex-col min-w-[280px] w-full md:w-80">
      <div className="flex items-center gap-2 mb-4 px-1">
        <span className={cn("w-2 h-2 rounded-full", config.dotClass)} />
        <h2 className="text-sm font-semibold text-foreground">{config.label}</h2>
        <span className="text-xs text-muted-foreground font-mono ml-auto">{tasks.length}</span>
      </div>
      <div className="space-y-3 flex-1">
        <AnimatePresence mode="popLayout">
          {tasks.map(task => (
            <TaskCard key={task.id} task={task} onMove={onMove} onDelete={onDelete} />
          ))}
        </AnimatePresence>
        {tasks.length === 0 && (
          <div className="p-6 rounded-xl border border-dashed border-border text-center">
            <p className="text-xs text-muted-foreground">No tasks</p>
          </div>
        )}
      </div>
    </div>
  );
}

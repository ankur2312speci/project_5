import { motion } from 'framer-motion';
import { Clock, Flag, MoreHorizontal, Trash2, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Task, TaskStatus } from '@/types/task';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { format, isPast } from 'date-fns';

const priorityConfig: Record<string, { color: string; label: string }> = {
  low: { color: 'text-muted-foreground', label: 'Low' },
  medium: { color: 'text-warning', label: 'Med' },
  high: { color: 'text-destructive', label: 'High' },
  urgent: { color: 'text-destructive', label: 'Urgent' },
};

const statusFlow: Record<TaskStatus, TaskStatus> = {
  todo: 'in_progress',
  in_progress: 'done',
  done: 'archived',
  archived: 'todo',
};

interface TaskCardProps {
  task: Task;
  onMove: (id: string, status: TaskStatus) => void;
  onDelete: (id: string) => void;
}

export function TaskCard({ task, onMove, onDelete }: TaskCardProps) {
  const priority = priorityConfig[task.priority];
  const isOverdue = task.dueDate && isPast(new Date(task.dueDate)) && task.status !== 'done';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={cn(
        "group p-4 rounded-xl bg-card border border-border hover:border-primary/30 transition-all",
        "hover:shadow-[var(--shadow-elevated)]",
        task.status === 'done' && "opacity-60"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h3 className={cn(
            "text-sm font-semibold text-card-foreground leading-snug",
            task.status === 'done' && "line-through"
          )}>
            {task.title}
          </h3>
          {task.description && (
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{task.description}</p>
          )}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onMove(task.id, statusFlow[task.status])}>
              <ArrowRight className="h-4 w-4 mr-2" />
              Move to {statusFlow[task.status].replace('_', ' ')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDelete(task.id)} className="text-destructive">
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex items-center gap-2 mt-3 flex-wrap">
        <Badge variant="secondary" className="text-[10px] px-2 py-0.5">{task.category}</Badge>
        <span className={cn("flex items-center gap-1 text-[10px] font-medium", priority.color)}>
          <Flag className="h-3 w-3" />
          {priority.label}
        </span>
        {task.dueDate && (
          <span className={cn("flex items-center gap-1 text-[10px]", isOverdue ? "text-destructive font-medium" : "text-muted-foreground")}>
            <Clock className="h-3 w-3" />
            {format(new Date(task.dueDate), 'MMM d')}
          </span>
        )}
      </div>
    </motion.div>
  );
}

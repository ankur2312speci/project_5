import { motion } from 'framer-motion';
import { CheckCircle2, Clock, AlertTriangle, TrendingUp, Flame } from 'lucide-react';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { TaskCard } from '@/components/tasks/TaskCard';
import type { TaskStatus } from '@/types/task';
import { useTasks, useUserStats } from '@/hooks/useTasksApi';

export default function Dashboard() {
  const { tasksQuery, updateTask, deleteTask } = useTasks();
  const { statsQuery } = useUserStats();

  const tasks = tasksQuery.data ?? [];
  const stats = statsQuery.data ?? {
    total: tasks.length,
    completed: tasks.filter(t => t.status === 'done').length,
    inProgress: tasks.filter(t => t.status === 'in_progress').length,
    overdue: tasks.filter(
      t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done',
    ).length,
    completionRate: tasks.length
      ? Math.round((tasks.filter(t => t.status === 'done').length / tasks.length) * 100)
      : 0,
    streak: 1,
  };

  const onMoveTask = (id: string, status: TaskStatus) => {
    updateTask.mutate({ id, updates: { status } });
  };

  const onDeleteTask = (id: string) => {
    deleteTask.mutate(id);
  };

  const recentTasks = tasks.filter(t => t.status !== 'done' && t.status !== 'archived').slice(0, 4);

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">
          Good {getGreeting()}, <span className="gradient-text">Builder</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Here's your productivity overview</p>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Tasks" value={stats.total} icon={CheckCircle2} index={0} />
        <StatsCard title="In Progress" value={stats.inProgress} icon={Clock} trend={{ value: 12, positive: true }} index={1} />
        <StatsCard title="Completion" value={`${stats.completionRate}%`} icon={TrendingUp} index={2} />
        <StatsCard
          title="Streak"
          value={`${stats.streak} days`}
          icon={Flame}
          subtitle="Keep it up!"
          index={3}
        />
      </div>

      {stats.overdue > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center gap-3 p-4 rounded-xl bg-destructive/10 border border-destructive/20"
        >
          <AlertTriangle className="w-5 h-5 text-destructive shrink-0" />
          <p className="text-sm text-destructive font-medium">
            You have {stats.overdue} overdue task{stats.overdue > 1 ? 's' : ''}
          </p>
        </motion.div>
      )}

      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">Active Tasks</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {recentTasks.map(task => (
            <TaskCard key={task.id} task={task} onMove={onMoveTask} onDelete={onDeleteTask} />
          ))}
          {recentTasks.length === 0 && (
            <p className="text-sm text-muted-foreground col-span-2">All caught up! 🎉</p>
          )}
        </div>
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

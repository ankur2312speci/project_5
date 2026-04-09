import { useState } from 'react';
import { FolderPlus, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useProjects } from '@/hooks/useTasksApi';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export default function ProjectsPage() {
  const { projectsQuery, createProject, deleteProject } = useProjects();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleCreate = async () => {
    if (!name.trim()) return;
    await createProject.mutateAsync({ name: name.trim(), description: description || undefined });
    setName('');
    setDescription('');
  };

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-foreground">Projects</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Organize your tasks into focused workstreams.
        </p>
      </motion.div>

      <Card className="p-4 md:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <FolderPlus className="w-4 h-4 text-primary" />
          <h2 className="text-sm font-semibold text-card-foreground">New project</h2>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <Input
            placeholder="Project name"
            value={name}
            onChange={e => setName(e.target.value)}
          />
          <Textarea
            placeholder="Optional description"
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="md:col-span-1"
          />
        </div>
        <div className="flex justify-end">
          <Button size="sm" onClick={handleCreate} disabled={createProject.isPending}>
            Create project
          </Button>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {projectsQuery.isLoading && (
          <p className="text-sm text-muted-foreground">Loading projects...</p>
        )}
        {projectsQuery.error && (
          <p className="text-sm text-destructive">
            Failed to load projects. Check your connection and GraphQL server.
          </p>
        )}
        {projectsQuery.data?.map(project => (
          <Card key={project.id} className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-card-foreground">{project.name}</h3>
                {project.description && (
                  <p className="text-xs text-muted-foreground mt-1">{project.description}</p>
                )}
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-destructive"
                onClick={() => deleteProject.mutate(project.id)}
                disabled={deleteProject.isPending}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              {project.tasks.length} task{project.tasks.length === 1 ? '' : 's'}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}


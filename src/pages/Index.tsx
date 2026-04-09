import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Zap, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted">
      <div className="mx-auto flex max-w-5xl flex-col gap-10 px-6 py-12 md:px-10 md:py-16">
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)] items-center"
        >
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur">
              <Zap className="h-3.5 w-3.5 text-primary" />
              FlowState · Offline-first task management
            </div>
            <div>
              <h1 className="text-balance text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl md:text-5xl">
                Get into <span className="gradient-text">flow</span> with your work.
              </h1>
              <p className="mt-3 max-w-xl text-sm text-muted-foreground md:text-base">
                FlowState combines a powerful task board, project organization, and rich analytics
                into an installable, offline-ready workspace.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button asChild size="sm" className="gap-2">
                <Link to="/dashboard">
                  Open dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link to="/tasks">Jump to tasks</Link>
              </Button>
            </div>
            <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                Works fully offline
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                Install as a PWA
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                JWT-secured GraphQL API
              </div>
            </div>
          </div>

          <Card className="relative overflow-hidden border-border/60 bg-card/80 p-5 shadow-[var(--shadow-soft)] backdrop-blur">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Today&apos;s focus
            </p>
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between rounded-lg border border-border/60 bg-background/60 px-3 py-2">
                <div>
                  <p className="font-medium text-card-foreground">Ship FlowState dashboard</p>
                  <p className="text-[11px] text-muted-foreground">3 of 5 tasks completed</p>
                </div>
                <span className="rounded-full bg-primary/10 px-2 py-1 text-[11px] font-medium text-primary">
                  In progress
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Metric label="Tasks" value="12" />
                <Metric label="Focus streak" value="5d" />
                <Metric label="Completion" value="68%" />
              </div>
              <p className="mt-3 text-[11px] text-muted-foreground">
                Head to the dashboard for your full kanban board, or open analytics to see your
                productivity trends.
              </p>
            </div>
          </Card>
        </motion.section>
      </div>
    </div>
  );
};

const Metric = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-lg border border-border/60 bg-background/60 px-3 py-2">
    <p className="text-[10px] text-muted-foreground">{label}</p>
    <p className="text-sm font-semibold text-foreground">{value}</p>
  </div>
);

export default Index;

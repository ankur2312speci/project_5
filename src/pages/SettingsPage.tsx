import { motion } from 'framer-motion';
import { Moon, Sun, Monitor, Wifi, WifiOff, Download, Bell } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type Theme = 'light' | 'dark' | 'system';

export default function SettingsPage() {
  const [theme, setTheme] = useState<Theme>('system');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [pushSupported, setPushSupported] = useState(
    'serviceWorker' in navigator && 'PushManager' in window,
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else if (theme === 'light') root.classList.remove('dark');
    else {
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) root.classList.add('dark');
      else root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  useEffect(() => {
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);

  const themes: { value: Theme; icon: typeof Sun; label: string }[] = [
    { value: 'light', icon: Sun, label: 'Light' },
    { value: 'dark', icon: Moon, label: 'Dark' },
    { value: 'system', icon: Monitor, label: 'System' },
  ];

  return (
    <div className="p-6 md:p-8 max-w-2xl mx-auto space-y-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Customize your experience</p>
      </motion.div>

      <Card className="p-6 space-y-4">
        <h2 className="text-sm font-semibold text-card-foreground">Appearance</h2>
        <div className="grid grid-cols-3 gap-3">
          {themes.map(t => (
            <button
              key={t.value}
              onClick={() => setTheme(t.value)}
              className={cn(
                "flex flex-col items-center gap-2 p-4 rounded-xl border transition-all",
                theme === t.value ? "border-primary bg-primary/5 shadow-[var(--shadow-glow)]" : "border-border hover:border-primary/30"
              )}
            >
              <t.icon className={cn("w-5 h-5", theme === t.value ? "text-primary" : "text-muted-foreground")} />
              <span className="text-xs font-medium">{t.label}</span>
            </button>
          ))}
        </div>
      </Card>

      <Card className="p-6 space-y-4">
        <h2 className="text-sm font-semibold text-card-foreground">Connection Status</h2>
        <div className="flex items-center gap-3">
          {isOnline ? (
            <Wifi className="w-5 h-5 text-success" />
          ) : (
            <WifiOff className="w-5 h-5 text-destructive" />
          )}
          <div>
            <p className="text-sm font-medium text-card-foreground">{isOnline ? 'Online' : 'Offline'}</p>
            <p className="text-xs text-muted-foreground">
              {isOnline ? 'All data is synced' : 'Working with cached data'}
            </p>
          </div>
        </div>
      </Card>

      <Card className="p-6 space-y-4">
        <h2 className="text-sm font-semibold text-card-foreground">PWA</h2>
        <p className="text-xs text-muted-foreground">This app is a Progressive Web App. Install it for the best experience.</p>
        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          disabled={!deferredPrompt}
          onClick={async () => {
            if (!deferredPrompt) return;
            deferredPrompt.prompt();
            await deferredPrompt.userChoice;
            setDeferredPrompt(null);
          }}
        >
          <Download className="h-4 w-4" /> Install App
        </Button>
      </Card>

      <Card className="p-6 space-y-4">
        <h2 className="text-sm font-semibold text-card-foreground">Notifications</h2>
        <p className="text-xs text-muted-foreground">
          Enable push notifications to get nudges for upcoming and overdue tasks.
        </p>
        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          disabled={!pushSupported}
          onClick={async () => {
            if (!pushSupported) return;
            const permission = await Notification.requestPermission();
            if (permission !== 'granted') return;
            const reg = await navigator.serviceWorker.ready;
            const subscription = await reg.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: import.meta.env.VITE_WEB_PUSH_PUBLIC_KEY,
            });
            // In a real deployment you would POST this subscription to your serverless endpoint.
            console.log('Push subscription', subscription);
          }}
        >
          <Bell className="h-4 w-4" /> Enable push
        </Button>
      </Card>
    </div>
  );
}

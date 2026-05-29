import { useLocation } from 'wouter';
import { useGetParentDashboard } from '@workspace/api-client-react';
import { useAuth } from '@/lib/auth-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { LogOut, Users, Settings, Activity } from 'lucide-react';
import { getGetParentDashboardQueryKey } from '@workspace/api-client-react/src/generated/api';

export default function ParentDashboard() {
  const [, setLocation] = useLocation();
  const { parentId, logout } = useAuth();

  const { data: dashboard, isLoading } = useGetParentDashboard(parentId ?? 0, {
    query: { enabled: !!parentId, queryKey: getGetParentDashboardQueryKey(parentId ?? 0) }
  });

  const handleLogout = () => { logout(); setLocation('/'); };

  if (!parentId) return null;

  if (isLoading || !dashboard) {
    return <div className="p-6 space-y-6 max-w-4xl mx-auto"><Skeleton className="h-32 rounded-xl" /><Skeleton className="h-64 rounded-xl" /></div>;
  }

  return (
    <div className="min-h-[100dvh] bg-slate-50">
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold text-xs">W</div>
          <h1 className="font-bold text-lg text-primary">Mode Parent</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => setLocation('/profiles')}>Retour Profils</Button>
          <Button variant="outline" size="icon" onClick={handleLogout}><LogOut className="w-4 h-4" /></Button>
        </div>
      </header>

      <main className="p-6 max-w-5xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex-1 bg-white p-6 rounded-2xl border shadow-sm">
            <h2 className="text-xl font-bold mb-1">Bonjour, {dashboard.parent.name}</h2>
            <p className="text-muted-foreground mb-6">{dashboard.weeklyHighlight}</p>
            <div className="flex items-center gap-3 text-sm font-semibold text-primary bg-primary/5 p-3 rounded-lg w-fit">
              <Activity className="w-5 h-5" /> Temps total aujourd'hui: {dashboard.totalStudyTimeToday} minutes
            </div>
          </div>
          <div className="flex gap-4 md:flex-col md:w-48">
            <Button className="flex-1 h-auto py-4 rounded-xl flex flex-col gap-2" variant="outline" onClick={() => setLocation('/parent/children')}>
              <Users className="w-6 h-6" /> Gérer les enfants
            </Button>
            <Button className="flex-1 h-auto py-4 rounded-xl flex flex-col gap-2" variant="outline" onClick={() => setLocation('/parent/settings')}>
              <Settings className="w-6 h-6" /> Paramètres
            </Button>
          </div>
        </div>

        <div>
          <h3 className="font-bold text-lg mb-4">Vue d'ensemble des enfants</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dashboard.childrenSummaries.map((summary: any) => (
              <div key={summary.child.id} onClick={() => setLocation(`/parent/child/${summary.child.id}`)} className="bg-white p-5 rounded-2xl border shadow-sm hover:shadow-md transition-all cursor-pointer flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl flex items-center justify-center text-3xl" style={{ backgroundColor: `${summary.child.avatarColor}30` }}>
                  {summary.child.avatarType === 'boy' ? '👦' : summary.child.avatarType === 'girl' ? '👧' : summary.child.avatarType === 'animal' ? '🐻' : '🤖'}
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-lg">{summary.child.name}</h4>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                    <span>Leçons: {summary.lessonsToday}</span>
                    <span>Série: {summary.streak}j</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

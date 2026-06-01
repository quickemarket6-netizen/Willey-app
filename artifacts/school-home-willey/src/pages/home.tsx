import { useLocation } from 'wouter';
import { useGetChildDashboard } from '@workspace/api-client-react';
import { useChild } from '@/lib/child-context';
import { useI18n } from '@/lib/i18n';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';
import { Flame, Star, Play } from 'lucide-react';
import { getGetChildDashboardQueryKey } from '@workspace/api-client-react/src/generated/api';

export default function Home() {
  const [, setLocation] = useLocation();
  const { activeChild } = useChild();
  const { t } = useI18n();

  const { data: dashboard, isLoading } = useGetChildDashboard(activeChild?.id ?? 0, {
    query: {
      enabled: !!activeChild?.id,
      queryKey: getGetChildDashboardQueryKey(activeChild?.id ?? 0),
    }
  });

  if (!activeChild) return <div>No child selected.</div>;

  if (isLoading || !dashboard) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 w-full rounded-3xl" />
        <Skeleton className="h-48 w-full rounded-3xl" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-32 rounded-3xl" />
          <Skeleton className="h-32 rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white rounded-[2rem] p-6 shadow-sm border flex items-center gap-6 relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-yellow-100 rounded-full blur-2xl opacity-50"></div>
        <div className="w-24 h-24 rounded-[1.5rem] flex items-center justify-center text-5xl shadow-md z-10 shrink-0" style={{ backgroundColor: activeChild.avatarColor || '#FFC107' }}>
          {activeChild.avatarType === 'boy' ? '👦' : activeChild.avatarType === 'girl' ? '👧' : activeChild.avatarType === 'animal' ? '🐻' : '🤖'}
        </div>
        <div className="z-10">
          <h1 className="text-3xl font-extrabold text-foreground mb-1">Salut {activeChild.name} !</h1>
          <p className="text-muted-foreground font-medium">Prêt pour une nouvelle aventure ?</p>
          <div className="flex gap-4 mt-3">
            <div className="flex items-center gap-1.5 text-orange-500 font-bold bg-orange-50 px-3 py-1 rounded-full text-sm">
              <Flame className="w-4 h-4 fill-current" /> {dashboard.streak} jours
            </div>
            <div className="flex items-center gap-1.5 text-yellow-600 font-bold bg-yellow-50 px-3 py-1 rounded-full text-sm">
              <Star className="w-4 h-4 fill-current" /> Niv. {Math.floor(dashboard.progress.totalXp / 500) + 1}
            </div>
          </div>
        </div>
      </div>

      {dashboard.currentLesson && (
        <Card className="bg-primary text-primary-foreground border-0 shadow-lg overflow-hidden rounded-[2rem] relative group cursor-pointer hover:shadow-xl transition-all" onClick={() => setLocation(`/lesson/${dashboard.currentLesson!.id}`)}>
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-white/10 skew-x-12 transform group-hover:scale-110 transition-transform duration-500"></div>
          <div className="p-6 md:p-8 flex items-center justify-between relative z-10">
            <div>
              <div className="text-primary-foreground/80 font-bold text-sm uppercase tracking-wider mb-2">Continuer</div>
              <h2 className="text-2xl md:text-3xl font-extrabold mb-2">{t(dashboard.currentLesson.titleKey)}</h2>
              <p className="text-primary-foreground/90 font-medium">{t(dashboard.currentLesson.descriptionKey)}</p>
            </div>
            <div className="w-16 h-16 rounded-full bg-white text-primary flex items-center justify-center shrink-0 shadow-lg group-hover:scale-110 transition-transform">
              <Play className="w-8 h-8 fill-current ml-1" />
            </div>
          </div>
        </Card>
      )}

      <div>
        <div className="flex items-center justify-between mb-4 px-2">
          <h2 className="text-xl font-extrabold">Missions du jour</h2>
          <span className="text-sm font-bold text-muted-foreground">{dashboard.todayMissions.filter((m: any) => m.completed).length}/{dashboard.todayMissions.length}</span>
        </div>
        <div className="space-y-3">
          {dashboard.todayMissions.map((mission: any) => (
            <div key={mission.id} className={`p-4 rounded-2xl flex items-center gap-4 transition-all ${mission.completed ? 'bg-green-50 border-green-200 border' : 'bg-white border shadow-sm'}`}>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 ${mission.completed ? 'bg-green-100' : 'bg-muted'}`}>
                {mission.iconEmoji || '🎯'}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className={`font-bold truncate ${mission.completed ? 'text-green-800' : ''}`}>{t(mission.titleKey)}</h3>
                <div className="w-full bg-muted h-2 rounded-full mt-2 overflow-hidden">
                  <div className={`h-full rounded-full ${mission.completed ? 'bg-green-500' : 'bg-accent'}`} style={{ width: `${Math.min(100, (mission.currentCount / mission.targetCount) * 100)}%` }} />
                </div>
              </div>
              <div className="shrink-0 font-bold text-sm text-yellow-600 flex items-center gap-1">
                <Star className="w-4 h-4 fill-current" /> {mission.xpReward}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

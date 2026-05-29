import { useGetChildProgress } from '@workspace/api-client-react';
import { useChild } from '@/lib/child-context';
import { useI18n } from '@/lib/i18n';
import { Skeleton } from '@/components/ui/skeleton';
import { Flame, CheckCircle, Clock, Target } from 'lucide-react';
import { getGetChildProgressQueryKey } from '@workspace/api-client-react/src/generated/api';

export default function Progress() {
  const { activeChild } = useChild();
  const { t } = useI18n();

  const { data: progress, isLoading } = useGetChildProgress(activeChild?.id ?? 0, {
    query: { enabled: !!activeChild?.id, queryKey: getGetChildProgressQueryKey(activeChild?.id ?? 0) }
  });

  if (!activeChild) return null;

  if (isLoading || !progress) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-48 rounded-3xl" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-sm border-2" style={{ backgroundColor: activeChild.avatarColor || '#fff', borderColor: 'white' }}>
          {activeChild.avatarType === 'boy' ? '👦' : activeChild.avatarType === 'girl' ? '👧' : activeChild.avatarType === 'animal' ? '🐻' : '🤖'}
        </div>
        <div>
          <h1 className="text-3xl font-extrabold">Ton Profil</h1>
          <p className="text-muted-foreground font-medium">Regarde tes progrès !</p>
        </div>
      </div>

      <div className="bg-gradient-to-br from-primary to-blue-700 text-white rounded-[2rem] p-6 shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 opacity-10 text-9xl -mt-4 -mr-4">📈</div>
        <h2 className="text-lg font-bold opacity-90 mb-6">Niveau Global</h2>
        <div className="mb-2 flex justify-between items-end">
          <span className="text-4xl font-extrabold">{progress.totalXp} XP</span>
          <span className="font-bold opacity-80">Niv. {Math.floor(progress.totalXp / 500) + 1}</span>
        </div>
        <div className="w-full bg-black/20 h-4 rounded-full overflow-hidden">
          <div className="h-full bg-accent rounded-full" style={{ width: `${(progress.totalXp % 500) / 5}%` }}></div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-[1.5rem] p-5 shadow-sm border border-orange-100 flex flex-col items-center text-center">
          <Flame className="w-8 h-8 text-orange-500 mb-2" />
          <div className="text-2xl font-extrabold text-foreground">{progress.streak} jours</div>
          <div className="text-sm font-bold text-muted-foreground">Série</div>
        </div>
        <div className="bg-white rounded-[1.5rem] p-5 shadow-sm border border-green-100 flex flex-col items-center text-center">
          <CheckCircle className="w-8 h-8 text-green-500 mb-2" />
          <div className="text-2xl font-extrabold text-foreground">{progress.lessonsCompleted}</div>
          <div className="text-sm font-bold text-muted-foreground">Leçons finies</div>
        </div>
        <div className="bg-white rounded-[1.5rem] p-5 shadow-sm border border-blue-100 flex flex-col items-center text-center">
          <Clock className="w-8 h-8 text-blue-500 mb-2" />
          <div className="text-2xl font-extrabold text-foreground">{progress.totalMinutes}m</div>
          <div className="text-sm font-bold text-muted-foreground">Temps d'étude</div>
        </div>
        <div className="bg-white rounded-[1.5rem] p-5 shadow-sm border border-purple-100 flex flex-col items-center text-center">
          <Target className="w-8 h-8 text-purple-500 mb-2" />
          <div className="text-2xl font-extrabold text-foreground">{progress.accuracyPercent}%</div>
          <div className="text-sm font-bold text-muted-foreground">Précision</div>
        </div>
      </div>
    </div>
  );
}

import { useGetChildProgress, useGetChildWeeklyProgress, useGetChildSubjectProgress } from '@workspace/api-client-react';
import { getGetChildProgressQueryKey, getGetChildWeeklyProgressQueryKey, getGetChildSubjectProgressQueryKey } from '@workspace/api-client-react/src/generated/api';
import { useChild } from '@/lib/child-context';
import { Skeleton } from '@/components/ui/skeleton';
import { Flame, CheckCircle, Clock, Target, Star, TrendingUp } from 'lucide-react';

const AVATAR_EMOJI: Record<string, string> = {
  boy: '👦', girl: '👧', animal: '🐻', robot: '🤖',
};

const DAY_LABELS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

export default function Progress() {
  const { activeChild } = useChild();

  const { data: progress, isLoading } = useGetChildProgress(activeChild?.id ?? 0, {
    query: { enabled: !!activeChild?.id, queryKey: getGetChildProgressQueryKey(activeChild?.id ?? 0) },
  });
  const { data: weekly } = useGetChildWeeklyProgress(activeChild?.id ?? 0, {
    query: { enabled: !!activeChild?.id, queryKey: getGetChildWeeklyProgressQueryKey(activeChild?.id ?? 0) },
  });
  const { data: subjects } = useGetChildSubjectProgress(activeChild?.id ?? 0, {
    query: { enabled: !!activeChild?.id, queryKey: getGetChildSubjectProgressQueryKey(activeChild?.id ?? 0) },
  });

  if (!activeChild) return null;

  if (isLoading || !progress) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-48 rounded-3xl" />
        <div className="grid grid-cols-2 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-28 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  const level = Math.floor(progress.totalXp / 500) + 1;
  const xpInLevel = progress.totalXp % 500;
  const maxXp = weekly && weekly.length > 0 ? Math.max(...weekly.map((d: any) => d.xpEarned), 1) : 1;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
      <div className="flex items-center gap-4 mb-2">
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-sm border-4 border-white"
          style={{ backgroundColor: activeChild.avatarColor || '#FFC107' }}
        >
          {AVATAR_EMOJI[activeChild.avatarType] ?? '👦'}
        </div>
        <div>
          <h1 className="text-3xl font-extrabold">{activeChild.name}</h1>
          <p className="text-muted-foreground font-medium">Tes progrès en détail</p>
        </div>
      </div>

      <div className="bg-gradient-to-br from-primary to-blue-700 text-white rounded-[2rem] p-6 shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 opacity-10 text-9xl -mt-4 -mr-4 select-none">🏆</div>
        <div className="flex items-center gap-2 mb-1">
          <Star className="w-5 h-5 text-yellow-300 fill-current" />
          <span className="font-bold text-sm opacity-80 uppercase tracking-wide">Niveau {level}</span>
        </div>
        <div className="text-4xl font-extrabold mb-3">{progress.totalXp} XP</div>
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-white/20 h-3 rounded-full overflow-hidden">
            <div
              className="h-full bg-yellow-300 rounded-full transition-all duration-700"
              style={{ width: `${(xpInLevel / 500) * 100}%` }}
            />
          </div>
          <span className="text-xs font-bold opacity-80">{500 - xpInLevel} XP → niv. {level + 1}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {([
          { icon: <Flame className="w-7 h-7 text-orange-500" />, value: `${progress.streak}j`, label: 'Série', border: 'border-orange-100' },
          { icon: <CheckCircle className="w-7 h-7 text-green-500" />, value: String(progress.lessonsCompleted), label: 'Leçons', border: 'border-green-100' },
          { icon: <Clock className="w-7 h-7 text-blue-500" />, value: `${progress.totalMinutes}m`, label: 'Temps', border: 'border-blue-100' },
          { icon: <Target className="w-7 h-7 text-purple-500" />, value: `${progress.accuracyPercent}%`, label: 'Précision', border: 'border-purple-100' },
        ] as const).map(({ icon, value, label, border }) => (
          <div key={label} className={`bg-white rounded-[1.5rem] p-4 shadow-sm border ${border} flex flex-col items-center text-center`}>
            <div className="mb-1">{icon}</div>
            <div className="text-2xl font-extrabold text-foreground">{value}</div>
            <div className="text-sm font-bold text-muted-foreground">{label}</div>
          </div>
        ))}
      </div>

      {weekly && weekly.length > 0 && (
        <div className="bg-white rounded-[2rem] p-5 shadow-sm border">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-extrabold">Cette semaine</h2>
          </div>
          <div className="flex items-end gap-2 h-28">
            {[...weekly].reverse().map((day: any) => {
              const barH = maxXp > 0 ? Math.max(6, (day.xpEarned / maxXp) * 88) : 6;
              const date = new Date(day.date);
              const dayLabel = DAY_LABELS[date.getDay() === 0 ? 6 : date.getDay() - 1];
              return (
                <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full flex items-end justify-center" style={{ height: 88 }}>
                    <div
                      className="w-full rounded-t-lg transition-all duration-500"
                      style={{
                        height: barH,
                        backgroundColor: day.xpEarned > 0 ? 'hsl(var(--primary))' : '#e5e7eb',
                      }}
                    />
                  </div>
                  <span className="text-[10px] font-bold text-muted-foreground">{dayLabel}</span>
                  {day.xpEarned > 0 && (
                    <span className="text-[10px] font-extrabold text-primary">{day.xpEarned}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subjects && subjects.length > 0 && (
        <div className="bg-white rounded-[2rem] p-5 shadow-sm border">
          <h2 className="text-lg font-extrabold mb-4">Par matière</h2>
          <div className="space-y-3">
            {subjects
              .filter((s: any) => s.totalLessons > 0)
              .map((s: any) => {
                const pct = s.totalLessons > 0 ? Math.round((s.lessonsCompleted / s.totalLessons) * 100) : 0;
                return (
                  <div key={s.subjectId}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{s.iconEmoji}</span>
                        <span className="font-bold text-sm capitalize">{String(s.nameKey).replace('subjects.', '').replace(/_/g, ' ')}</span>
                      </div>
                      <span className="text-xs font-bold text-muted-foreground">
                        {s.lessonsCompleted}/{s.totalLessons}
                      </span>
                    </div>
                    <div className="w-full bg-muted h-2.5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, backgroundColor: s.color || 'hsl(var(--primary))' }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}

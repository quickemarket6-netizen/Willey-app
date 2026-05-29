import { useLocation, useParams } from 'wouter';
import { useGetChild, useGetChildProgress, useGetChildSubjectProgress } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Target, Award, Clock } from 'lucide-react';
import { getGetChildQueryKey, getGetChildProgressQueryKey, getGetChildSubjectProgressQueryKey } from '@workspace/api-client-react/src/generated/api';

export default function ChildReport() {
  const { id } = useParams();
  const childId = Number(id);

  const { data: child, isLoading: load1 } = useGetChild(childId, { query: { enabled: !!childId, queryKey: getGetChildQueryKey(childId) }});
  const { data: progress, isLoading: load2 } = useGetChildProgress(childId, { query: { enabled: !!childId, queryKey: getGetChildProgressQueryKey(childId) }});
  const { data: subjects, isLoading: load3 } = useGetChildSubjectProgress(childId, { query: { enabled: !!childId, queryKey: getGetChildSubjectProgressQueryKey(childId) }});

  if (load1 || load2 || load3 || !child || !progress) {
    return <div className="p-6"><Skeleton className="h-64 w-full mb-4" /><Skeleton className="h-64 w-full" /></div>;
  }

  return (
    <div className="min-h-[100dvh] bg-slate-50 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => window.history.back()}><ArrowLeft className="w-5 h-5" /></Button>
          <h1 className="text-2xl font-bold">Rapport de {child.name}</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-6 rounded-2xl border shadow-sm flex flex-col items-center text-center">
            <Award className="w-8 h-8 text-yellow-500 mb-2" />
            <div className="text-3xl font-bold">{progress.totalXp}</div>
            <div className="text-sm text-muted-foreground font-medium uppercase">XP Total</div>
          </div>
          <div className="bg-white p-6 rounded-2xl border shadow-sm flex flex-col items-center text-center">
            <Clock className="w-8 h-8 text-blue-500 mb-2" />
            <div className="text-3xl font-bold">{progress.totalMinutes}</div>
            <div className="text-sm text-muted-foreground font-medium uppercase">Minutes (Total)</div>
          </div>
          <div className="bg-white p-6 rounded-2xl border shadow-sm flex flex-col items-center text-center">
            <Target className="w-8 h-8 text-green-500 mb-2" />
            <div className="text-3xl font-bold">{progress.accuracyPercent}%</div>
            <div className="text-sm text-muted-foreground font-medium uppercase">Précision Moyenne</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border shadow-sm">
          <h3 className="font-bold text-lg mb-6">Progrès par matière</h3>
          <div className="space-y-4">
            {subjects?.map((sub: any) => (
              <div key={sub.subjectId}>
                <div className="flex justify-between text-sm font-semibold mb-1">
                  <span className="flex items-center gap-2">{sub.iconEmoji} {sub.nameKey}</span>
                  <span>{sub.accuracyPercent}% précision</span>
                </div>
                <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                  <div className="h-full bg-primary" style={{ width: `${(sub.lessonsCompleted / (sub.totalLessons || 1)) * 100}%` }}></div>
                </div>
                <div className="text-xs text-muted-foreground mt-1 text-right">{sub.lessonsCompleted} / {sub.totalLessons} leçons</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

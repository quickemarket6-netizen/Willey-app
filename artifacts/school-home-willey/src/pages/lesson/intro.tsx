import { useLocation, useParams } from 'wouter';
import { useGetLesson } from '@workspace/api-client-react';
import { useI18n } from '@/lib/i18n';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Play, Clock, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getGetLessonQueryKey } from '@workspace/api-client-react/src/generated/api';

export default function LessonIntro() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { t } = useI18n();

  const { data: lesson, isLoading } = useGetLesson(Number(id), {
    query: { enabled: !!id, queryKey: getGetLessonQueryKey(Number(id)) }
  });

  if (isLoading || !lesson) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-64 rounded-3xl" />
        <Skeleton className="h-16 rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[#f0f9ff] p-6 flex flex-col max-w-lg mx-auto">
      <Button variant="ghost" size="icon" className="mb-6 rounded-full self-start" onClick={() => window.history.back()}>
        <ArrowLeft className="w-6 h-6" />
      </Button>

      <div className="flex-1 flex flex-col items-center justify-center text-center">
        <div className="text-[100px] mb-8 animate-bounce drop-shadow-xl">{lesson.thumbnailEmoji || '📚'}</div>
        <h1 className="text-4xl font-extrabold text-primary mb-4">{t(lesson.titleKey)}</h1>
        <p className="text-xl text-muted-foreground font-medium mb-8">{t(lesson.descriptionKey)}</p>

        <div className="flex justify-center gap-6 mb-12 w-full">
          <div className="bg-white px-6 py-4 rounded-2xl shadow-sm border text-center flex-1">
            <Clock className="w-8 h-8 text-blue-500 mx-auto mb-2" />
            <div className="font-extrabold text-xl">{lesson.estimatedMinutes} min</div>
            <div className="text-sm font-bold text-muted-foreground">Temps</div>
          </div>
          <div className="bg-white px-6 py-4 rounded-2xl shadow-sm border text-center flex-1">
            <Star className="w-8 h-8 text-yellow-500 mx-auto mb-2 fill-current" />
            <div className="font-extrabold text-xl">{(lesson as any).exercises?.length ?? (lesson as any).exerciseCount ?? 0}</div>
            <div className="text-sm font-bold text-muted-foreground">Défis</div>
          </div>
        </div>

        <Button onClick={() => setLocation(`/lesson/${lesson.id}/play`)} className="w-full h-20 text-2xl font-extrabold rounded-[2rem] bg-accent text-accent-foreground hover:bg-accent/90 shadow-[0_8px_0_0_rgba(230,150,0,1)] active:translate-y-2 active:shadow-none transition-all flex items-center justify-center gap-3">
          <Play className="w-8 h-8 fill-current" /> {t('common.start')}
        </Button>
      </div>
    </div>
  );
}

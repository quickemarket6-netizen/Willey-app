import { useLocation, useParams } from 'wouter';
import { useGetSubject } from '@workspace/api-client-react';
import { useI18n } from '@/lib/i18n';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Play, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getGetSubjectQueryKey } from '@workspace/api-client-react/src/generated/api';

export default function SubjectDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { t } = useI18n();

  const { data: subject, isLoading } = useGetSubject(Number(id), {
    query: { enabled: !!id, queryKey: getGetSubjectQueryKey(Number(id)) }
  });

  if (isLoading || !subject) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-40 rounded-3xl" />
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Button variant="ghost" size="icon" className="mb-6 rounded-full" onClick={() => setLocation('/learn')}>
        <ArrowLeft className="w-6 h-6" />
      </Button>

      <div className="rounded-[2rem] p-8 mb-8 text-center text-white relative overflow-hidden" style={{ backgroundColor: subject.color }}>
        <div className="absolute inset-0 bg-black/10 mix-blend-overlay"></div>
        <div className="text-6xl mb-4 relative z-10">{subject.iconEmoji}</div>
        <h1 className="text-4xl font-extrabold relative z-10">{t(subject.nameKey)}</h1>
      </div>

      <div className="space-y-4">
        {subject.lessons.map((lesson, index) => {
          const isLocked = false;
          return (
            <button key={lesson.id} onClick={() => !isLocked && setLocation(`/lesson/${lesson.id}`)} className={`w-full p-4 rounded-2xl border flex items-center gap-4 transition-all duration-300 ${isLocked ? 'bg-muted/50 grayscale opacity-70 cursor-not-allowed' : 'bg-white hover:shadow-md active:scale-[0.98]'}`}>
              <div className="w-16 h-16 rounded-[1rem] bg-muted flex items-center justify-center text-3xl shrink-0">
                {isLocked ? <Lock className="w-8 h-8 text-muted-foreground" /> : lesson.thumbnailEmoji || '📚'}
              </div>
              <div className="flex-1 text-left">
                <h3 className="text-lg font-bold text-foreground mb-1">{t(lesson.titleKey)}</h3>
                <p className="text-sm font-medium text-muted-foreground line-clamp-1">{t(lesson.descriptionKey)}</p>
              </div>
              {!isLocked && (
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Play className="w-5 h-5 fill-current ml-1" />
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

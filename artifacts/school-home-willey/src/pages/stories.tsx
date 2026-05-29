import { useGetStories } from '@workspace/api-client-react';
import { useI18n } from '@/lib/i18n';
import { Skeleton } from '@/components/ui/skeleton';
import { BookOpen } from 'lucide-react';

export default function Stories() {
  const { t } = useI18n();
  const { data: stories, isLoading } = useGetStories();

  if (isLoading) {
    return <div className="space-y-4">{[1,2,3].map(i => <Skeleton key={i} className="h-32 rounded-2xl" />)}</div>;
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-foreground mb-2">Histoires</h1>
        <p className="text-muted-foreground font-medium">L'heure du conte !</p>
      </div>

      <div className="space-y-4">
        {stories?.map((story) => (
          <div key={story.id} className="bg-white rounded-2xl p-4 flex items-center gap-6 shadow-sm border hover:shadow-md cursor-pointer transition-shadow">
            <div className="w-24 h-24 rounded-[1.2rem] flex items-center justify-center text-4xl shrink-0" style={{ backgroundColor: `${story.color || '#f3f4f6'}40` }}>
              {story.iconEmoji}
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-extrabold mb-1">{t(story.titleKey)}</h2>
              <p className="text-muted-foreground font-medium text-sm line-clamp-2 mb-2">{t(story.descriptionKey)}</p>
              <div className="flex gap-2">
                <span className="text-xs font-bold bg-muted px-2 py-1 rounded-md">{story.ageGroup} ans</span>
                <span className="text-xs font-bold bg-muted px-2 py-1 rounded-md">{story.pageCount} pages</span>
              </div>
            </div>
            <BookOpen className="w-6 h-6 text-primary shrink-0 opacity-50" />
          </div>
        ))}
      </div>
    </div>
  );
}

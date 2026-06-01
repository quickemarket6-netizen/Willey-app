import { useLocation } from 'wouter';
import { useGetStories } from '@workspace/api-client-react';
import { useI18n } from '@/lib/i18n';
import { Skeleton } from '@/components/ui/skeleton';
import { BookOpen, ChevronRight, Lock } from 'lucide-react';

const STORY_TITLES: Record<string, string> = {
  'stories.little_lion': 'Le Petit Lion',
  'stories.magic_forest': 'La Forêt Magique',
  'stories.space_adventure': 'Aventure dans l\'Espace',
  'stories.little_chef': 'Le Petit Chef',
  'stories.rainbow_friends': 'Les Amis de l\'Arc-en-ciel',
};

const STORY_DESCS: Record<string, string> = {
  'stories.little_lion': 'Léo apprend à rugir fort comme un grand lion.',
  'stories.magic_forest': 'Une fée et un renard sauvent leur forêt enchantée.',
  'stories.space_adventure': 'L\'astronaute Zara explore les étoiles et fait un ami.',
  'stories.little_chef': 'Lucas fait seul son premier gâteau pour son papa.',
  'stories.rainbow_friends': 'Des amis colorés unissent leurs pouvoirs contre la tempête.',
};

export default function Stories() {
  const [, setLocation] = useLocation();
  const { data: stories, isLoading } = useGetStories();

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 rounded-2xl" />)}
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-foreground mb-1">📚 Histoires</h1>
        <p className="text-muted-foreground font-medium">L'heure du conte !</p>
      </div>

      <div className="space-y-4">
        {stories?.map((story) => (
          <button
            key={story.id}
            onClick={() => setLocation(`/stories/${story.id}`)}
            className="w-full bg-white rounded-2xl p-4 flex items-center gap-5 shadow-sm border hover:shadow-md hover:border-primary/30 active:scale-[0.98] cursor-pointer transition-all text-left"
          >
            <div
              className="w-20 h-20 rounded-[1.2rem] flex items-center justify-center text-4xl shrink-0 shadow-sm"
              style={{ backgroundColor: `${story.color || '#f3f4f6'}30` }}
            >
              {story.iconEmoji}
            </div>

            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-extrabold mb-0.5 truncate">
                {STORY_TITLES[story.titleKey] ?? story.titleKey}
              </h2>
              <p className="text-muted-foreground font-medium text-sm line-clamp-2 mb-2">
                {STORY_DESCS[story.titleKey] ?? story.descriptionKey}
              </p>
              <div className="flex gap-2 flex-wrap">
                <span className="text-xs font-bold bg-muted px-2 py-1 rounded-lg">{story.ageGroup} ans</span>
                <span className="text-xs font-bold bg-muted px-2 py-1 rounded-lg">{story.pageCount} pages</span>
                {story.availableOffline && (
                  <span className="text-xs font-bold bg-green-50 text-green-700 px-2 py-1 rounded-lg">📥 Hors ligne</span>
                )}
              </div>
            </div>

            <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0" />
          </button>
        ))}

        {(!stories || stories.length === 0) && (
          <div className="text-center py-16 text-muted-foreground">
            <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <p className="font-bold text-lg">Aucune histoire disponible</p>
          </div>
        )}
      </div>
    </div>
  );
}

import { useGetGames } from '@workspace/api-client-react';
import { useI18n } from '@/lib/i18n';
import { Skeleton } from '@/components/ui/skeleton';
import { Play } from 'lucide-react';

export default function GamesHub() {
  const { t } = useI18n();
  const { data: games, isLoading } = useGetGames();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {[1,2,3,4].map(i => <Skeleton key={i} className="h-48 rounded-3xl" />)}
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-foreground mb-2">{t('common.games')}</h1>
        <p className="text-muted-foreground font-medium">Apprends en t'amusant !</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {games?.map((game) => (
          <div key={game.id} className="group relative h-48 rounded-[2rem] p-6 flex flex-col justify-between overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border cursor-pointer" style={{ backgroundColor: `${game.color}10`, borderColor: `${game.color}30` }}>
            <div className="absolute -right-4 -top-4 text-8xl opacity-10 group-hover:scale-110 transition-transform rotate-12">{game.iconEmoji}</div>
            <div>
              <div className="text-4xl mb-2">{game.iconEmoji}</div>
              <h2 className="text-xl font-extrabold" style={{ color: game.color }}>{t(game.titleKey)}</h2>
              <p className="text-muted-foreground font-medium text-sm mt-1 line-clamp-2">{t(game.descriptionKey)}</p>
            </div>
            <div className="self-end bg-white rounded-full p-3 shadow-md group-hover:bg-primary group-hover:text-white transition-colors">
              <Play className="w-5 h-5 fill-current ml-0.5" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

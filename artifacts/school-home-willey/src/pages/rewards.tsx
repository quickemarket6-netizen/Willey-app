import { useGetChildRewards } from '@workspace/api-client-react';
import { useChild } from '@/lib/child-context';
import { useI18n } from '@/lib/i18n';
import { Skeleton } from '@/components/ui/skeleton';
import { Star, Award, Gift } from 'lucide-react';
import { getGetChildRewardsQueryKey } from '@workspace/api-client-react/src/generated/api';

export default function Rewards() {
  const { activeChild } = useChild();
  const { t } = useI18n();

  const { data: rewards, isLoading } = useGetChildRewards(activeChild?.id ?? 0, {
    query: { enabled: !!activeChild?.id, queryKey: getGetChildRewardsQueryKey(activeChild?.id ?? 0) }
  });

  if (!activeChild) return null;

  if (isLoading || !rewards) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-40 rounded-3xl" />
        <Skeleton className="h-64 rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-yellow-100 rounded-full text-4xl mb-4 shadow-inner border-4 border-white">🏆</div>
        <h1 className="text-3xl font-extrabold text-foreground">{t('common.rewards')}</h1>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-yellow-50 rounded-[2rem] p-6 text-center border-2 border-yellow-200">
          <Star className="w-12 h-12 text-yellow-500 fill-current mx-auto mb-2" />
          <div className="text-3xl font-extrabold text-yellow-700">{rewards.totalStars}</div>
          <div className="text-yellow-600 font-bold text-sm uppercase">Étoiles</div>
        </div>
        <div className="bg-orange-50 rounded-[2rem] p-6 text-center border-2 border-orange-200">
          <Award className="w-12 h-12 text-orange-500 fill-current mx-auto mb-2" />
          <div className="text-3xl font-extrabold text-orange-700">Niv. {rewards.level}</div>
          <div className="text-orange-600 font-bold text-sm uppercase">{rewards.totalXp} XP</div>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-extrabold mb-4 flex items-center gap-2"><Gift className="text-primary" /> Badges débloqués</h2>
        {rewards.badges.length === 0 ? (
          <div className="bg-white rounded-[2rem] p-8 text-center border shadow-sm">
            <p className="text-muted-foreground font-medium">Continue à apprendre pour débloquer des badges !</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
            {rewards.badges.map((badge: any) => (
              <div key={badge.id} className="bg-white rounded-[1.5rem] p-4 text-center border shadow-sm hover:shadow-md transition-shadow">
                <div className="text-4xl mb-2">{badge.iconEmoji}</div>
                <div className="text-sm font-bold leading-tight text-foreground">{t(badge.nameKey)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

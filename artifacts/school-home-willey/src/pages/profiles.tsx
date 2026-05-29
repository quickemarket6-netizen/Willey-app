import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { useGetChildren } from '@workspace/api-client-react';
import { useI18n } from '@/lib/i18n';
import { useChild } from '@/lib/child-context';
import { Button } from '@/components/ui/button';
import { Plus, Settings } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function Profiles() {
  const [, setLocation] = useLocation();
  const { t } = useI18n();
  const { setActiveChild } = useChild();
  const { data: children, isLoading } = useGetChildren();

  useEffect(() => { setActiveChild(null); }, [setActiveChild]);

  const handleSelectChild = (child: any) => {
    setActiveChild(child);
    setLocation('/home');
  };

  return (
    <div className="min-h-[100dvh] bg-primary flex flex-col p-6 items-center justify-center relative overflow-hidden">
      <div className="absolute top-4 right-4">
        <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 rounded-full" onClick={() => setLocation('/parent')}>
          <Settings className="w-6 h-6" />
        </Button>
      </div>

      <div className="text-center mb-12 animate-in fade-in duration-500 z-10">
        <h1 className="text-4xl font-extrabold text-white mb-2">Qui est là ?</h1>
        <p className="text-primary-foreground/80 font-medium">Choisis ton profil pour jouer !</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-6 max-w-3xl w-full z-10">
        {isLoading ? (
          <>
            <Skeleton className="h-40 rounded-3xl bg-white/20" />
            <Skeleton className="h-40 rounded-3xl bg-white/20" />
          </>
        ) : (
          children?.map((child) => (
            <button key={child.id} onClick={() => handleSelectChild(child)} className="flex flex-col items-center gap-4 group">
              <div
                className="w-32 h-32 rounded-[2rem] flex items-center justify-center text-6xl shadow-xl transition-all duration-300 transform group-hover:scale-110 group-hover:-translate-y-2 group-active:scale-95 border-4"
                style={{ backgroundColor: child.avatarColor || '#fff', borderColor: 'rgba(255,255,255,0.5)' }}
              >
                {child.avatarType === 'boy' ? '👦' : child.avatarType === 'girl' ? '👧' : child.avatarType === 'animal' ? '🐻' : '🤖'}
              </div>
              <span className="text-2xl font-bold text-white drop-shadow-md group-hover:scale-110 transition-transform">{child.name}</span>
            </button>
          ))
        )}

        <button onClick={() => setLocation('/child/create')} className="flex flex-col items-center gap-4 group">
          <div className="w-32 h-32 rounded-[2rem] flex items-center justify-center shadow-xl transition-all duration-300 transform group-hover:scale-110 group-hover:-translate-y-2 group-active:scale-95 border-4 border-dashed border-white/40 bg-white/10 text-white hover:bg-white/20">
            <Plus className="w-16 h-16 opacity-80" />
          </div>
          <span className="text-xl font-bold text-white/80 drop-shadow-md">Ajouter</span>
        </button>
      </div>
    </div>
  );
}

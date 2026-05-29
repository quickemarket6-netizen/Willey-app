import { useLocation } from 'wouter';
import { useGetSubjects } from '@workspace/api-client-react';
import { useI18n } from '@/lib/i18n';
import { Skeleton } from '@/components/ui/skeleton';

export default function LearnHub() {
  const [, setLocation] = useLocation();
  const { t } = useI18n();
  const { data: subjects, isLoading } = useGetSubjects();

  if (isLoading) {
    return <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">{[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-40 rounded-3xl" />)}</div>;
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-extrabold text-foreground">{t('common.learn')}</h1>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {subjects?.map((subject) => (
          <button key={subject.id} onClick={() => setLocation(`/learn/${subject.id}`)} className="group relative h-40 rounded-[2rem] p-4 flex flex-col items-center justify-center gap-3 overflow-hidden transition-all duration-300 transform hover:scale-105 hover:-translate-y-2 active:scale-95 shadow-sm hover:shadow-xl border-b-4" style={{ backgroundColor: `${subject.color}15`, borderColor: subject.color }}>
            <div className="absolute inset-0 opacity-10 bg-gradient-to-br from-white to-transparent" />
            <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center text-3xl shadow-sm group-hover:scale-110 transition-transform">{subject.iconEmoji}</div>
            <span className="font-bold text-lg text-center" style={{ color: subject.color }}>{t(subject.nameKey)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

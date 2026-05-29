import { useState, useEffect } from 'react';
import { useLocation, useParams } from 'wouter';
import { useGetLesson, useSubmitExerciseAttempt } from '@workspace/api-client-react';
import { useChild } from '@/lib/child-context';
import { useI18n } from '@/lib/i18n';
import { playAudio } from '@/lib/audio';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Volume2, X, Star } from 'lucide-react';
import { getGetLessonQueryKey } from '@workspace/api-client-react/src/generated/api';
import confetti from 'canvas-confetti';

export default function LessonPlay() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { activeChild } = useChild();
  const { t, language } = useI18n();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [startTime, setStartTime] = useState(Date.now());
  const [isFinished, setIsFinished] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);

  const { data: lesson, isLoading } = useGetLesson(Number(id), {
    query: { enabled: !!id, queryKey: getGetLessonQueryKey(Number(id)) }
  });

  const submitAttempt = useSubmitExerciseAttempt();

  useEffect(() => { setStartTime(Date.now()); }, [currentIndex]);

  if (!activeChild) return null;

  if (isLoading || !lesson) {
    return <div className="p-6 space-y-4"><Skeleton className="h-4 w-full" /><Skeleton className="h-64 w-full" /></div>;
  }

  const lessonData = lesson as any;
  const exercises = lessonData.exercises || [];

  if (!exercises.length) {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center p-6 text-center">
        <div className="text-6xl mb-4">📚</div>
        <p className="text-xl font-bold mb-6">Aucun exercice disponible pour cette leçon.</p>
        <Button onClick={() => setLocation('/home')}>Retour à l'accueil</Button>
      </div>
    );
  }

  if (isFinished) {
    return (
      <div className="min-h-[100dvh] bg-green-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="text-[120px] mb-8 animate-bounce">🎉</div>
        <h1 className="text-4xl font-extrabold text-green-700 mb-4">{t('common.good_job')} !</h1>
        <p className="text-xl font-bold text-green-600 mb-8">Leçon terminée avec succès.</p>
        <Button onClick={() => setLocation('/home')} className="h-16 px-12 text-xl font-bold rounded-2xl bg-green-500 hover:bg-green-600 shadow-[0_6px_0_0_rgb(34,197,94)] active:translate-y-1 active:shadow-none transition-all">
          {t('common.continue')}
        </Button>
      </div>
    );
  }

  const exercise = exercises[currentIndex];
  const progress = (currentIndex / exercises.length) * 100;

  const handleAnswer = (answer: string) => {
    const timeSpent = Math.floor((Date.now() - startTime) / 1000);
    const isCorrect = answer === exercise.correctAnswer;
    setFeedback(isCorrect ? 'correct' : 'incorrect');

    if (isCorrect) {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      playAudio(t('common.good_job'), language);
      submitAttempt.mutate({ exerciseId: exercise.id, data: { childId: activeChild.id, answer, timeSpentSeconds: timeSpent } });
      setTimeout(() => {
        setFeedback(null);
        if (currentIndex < exercises.length - 1) { setCurrentIndex(prev => prev + 1); } else { setIsFinished(true); }
      }, 1500);
    } else {
      playAudio(t('common.try_again'), language);
      setTimeout(() => setFeedback(null), 1000);
    }
  };

  return (
    <div className={`min-h-[100dvh] flex flex-col bg-[#f0f9ff] transition-colors duration-300 ${feedback === 'correct' ? 'bg-green-100' : feedback === 'incorrect' ? 'bg-red-100' : ''}`}>
      <header className="p-4 flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => setLocation(`/lesson/${lesson.id}`)} className="rounded-full shrink-0">
          <X className="w-8 h-8" />
        </Button>
        <div className="flex-1 bg-muted h-4 rounded-full overflow-hidden border">
          <div className="h-full bg-green-500 transition-all duration-500" style={{ width: `${progress}%` }}></div>
        </div>
      </header>

      <main className="flex-1 flex flex-col p-6 max-w-2xl mx-auto w-full">
        <div className="mb-8 text-center flex flex-col items-center">
          <Button variant="outline" size="icon" className="w-16 h-16 rounded-full mb-6 border-4 border-primary/20 hover:bg-primary/10 shadow-sm" onClick={() => playAudio(t(exercise.instructionKey), language)}>
            <Volume2 className="w-8 h-8 text-primary" />
          </Button>
          <h2 className="text-2xl md:text-3xl font-extrabold text-foreground">{t(exercise.instructionKey)}</h2>
        </div>

        <div className={`flex-1 flex flex-col justify-center transition-transform duration-300 ${feedback === 'incorrect' ? 'animate-shake' : ''}`}>
          {(exercise.type === 'multiple_choice' || exercise.type === 'listening') && (
            <div className="grid grid-cols-1 gap-4">
              {(exercise.content?.choices as string[] || []).map((choice: string) => (
                <button key={choice} onClick={() => handleAnswer(choice)} className="bg-white p-6 rounded-2xl text-xl font-bold border-4 border-muted hover:border-primary/50 active:scale-95 transition-all shadow-sm">
                  {choice}
                </button>
              ))}
            </div>
          )}

          {exercise.type === 'image_choice' && (
            <div className="grid grid-cols-2 gap-6">
              {(exercise.content?.images as string[] || []).map((img: string) => (
                <button key={img} onClick={() => handleAnswer(img)} className="bg-white aspect-square rounded-[2rem] text-6xl flex items-center justify-center border-4 border-muted hover:border-primary/50 active:scale-95 transition-all shadow-sm">
                  {img}
                </button>
              ))}
            </div>
          )}

          {exercise.type === 'count_objects' && (
            <div className="flex flex-col items-center">
              <div className="flex flex-wrap justify-center gap-4 text-6xl mb-12 max-w-md">
                {Array.from({ length: exercise.content?.targetCount as number || 3 }).map((_, i) => (
                  <span key={i} className="animate-bounce" style={{ animationDelay: `${i * 0.1}s` }}>{exercise.content?.objectEmoji as string || '🍎'}</span>
                ))}
              </div>
              <div className="grid grid-cols-5 gap-3 w-full">
                {[1,2,3,4,5,6,7,8,9,10].map(n => (
                  <button key={n} onClick={() => handleAnswer(n.toString())} className="bg-white aspect-square rounded-2xl text-2xl font-extrabold border-4 border-muted hover:border-primary active:scale-95 transition-all">
                    {n}
                  </button>
                ))}
              </div>
            </div>
          )}

          {['matching', 'sequence', 'drag_drop', 'tracing'].includes(exercise.type) && (
            <div className="text-center p-8 bg-white rounded-3xl border-4 border-dashed border-muted">
              <p className="text-lg font-bold text-muted-foreground mb-6">Type d'exercice simplifié</p>
              <button onClick={() => handleAnswer(exercise.correctAnswer || '')} className="bg-primary text-primary-foreground px-8 py-4 rounded-xl font-bold text-xl active:scale-95 transition-all shadow-md">
                Je sais la réponse !
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

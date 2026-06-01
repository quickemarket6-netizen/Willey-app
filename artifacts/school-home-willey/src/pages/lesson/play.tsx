import { useState, useEffect } from 'react';
import { useLocation, useParams } from 'wouter';
import { useGetLesson, useSubmitExerciseAttempt } from '@workspace/api-client-react';
import { useChild } from '@/lib/child-context';
import { useI18n } from '@/lib/i18n';
import { playAudio } from '@/lib/audio';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Volume2, X, Check, RefreshCcw } from 'lucide-react';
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
  const [selectedMatch, setSelectedMatch] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Set<string>>(new Set());
  const [seqOrder, setSeqOrder] = useState<string[]>([]);

  const { data: lesson, isLoading } = useGetLesson(Number(id), {
    query: { enabled: !!id, queryKey: getGetLessonQueryKey(Number(id)) },
  });
  const submitAttempt = useSubmitExerciseAttempt();

  useEffect(() => {
    setStartTime(Date.now());
    setSelectedMatch(null);
    setMatchedPairs(new Set());
    setSeqOrder([]);
  }, [currentIndex]);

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
        <div className="text-[120px] mb-6 animate-bounce">🎉</div>
        <h1 className="text-4xl font-extrabold text-green-700 mb-3">Bravo !</h1>
        <p className="text-xl font-bold text-green-600 mb-8">Leçon terminée avec succès !</p>
        <div className="flex gap-3 flex-wrap justify-center">
          <Button onClick={() => setLocation('/home')}
            className="h-14 px-10 text-lg font-bold rounded-2xl bg-green-500 hover:bg-green-600 shadow-[0_5px_0_0_#16a34a] active:translate-y-1 active:shadow-none transition-all">
            🏠 Accueil
          </Button>
          <Button variant="outline" onClick={() => setLocation('/learn')}
            className="h-14 px-10 text-lg font-bold rounded-2xl">
            📚 Autres leçons
          </Button>
        </div>
      </div>
    );
  }

  const exercise = exercises[currentIndex];
  const progress = ((currentIndex) / exercises.length) * 100;

  const advance = (correct: boolean, answer: string) => {
    const timeSpent = Math.floor((Date.now() - startTime) / 1000);
    setFeedback(correct ? 'correct' : 'incorrect');
    if (correct) {
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
      playAudio(t('common.good_job'), language);
      submitAttempt.mutate({ exerciseId: exercise.id, data: { childId: activeChild.id, answer, timeSpentSeconds: timeSpent } });
      setTimeout(() => {
        setFeedback(null);
        if (currentIndex < exercises.length - 1) setCurrentIndex(p => p + 1);
        else setIsFinished(true);
      }, 1400);
    } else {
      playAudio(t('common.try_again'), language);
      setTimeout(() => setFeedback(null), 900);
    }
  };

  const handleAnswer = (answer: string) => advance(answer === exercise.correctAnswer, answer);

  const btnClass = (choice: string) => {
    const base = 'bg-white p-5 rounded-2xl text-xl font-bold border-4 active:scale-95 transition-all shadow-sm w-full text-left';
    if (feedback === 'correct' && choice === exercise.correctAnswer) return `${base} border-green-400 bg-green-50 text-green-800`;
    if (feedback === 'incorrect' && choice === exercise.correctAnswer) return `${base} border-green-300 bg-green-50`;
    return `${base} border-muted hover:border-primary/40`;
  };

  return (
    <div className={`min-h-[100dvh] flex flex-col transition-colors duration-300
      ${feedback === 'correct' ? 'bg-green-50' : feedback === 'incorrect' ? 'bg-red-50' : 'bg-[#f0f9ff]'}`}>

      <header className="p-4 flex items-center gap-3 sticky top-0 bg-inherit z-10">
        <Button variant="ghost" size="icon" onClick={() => setLocation(`/lesson/${lesson.id}`)} className="rounded-full shrink-0">
          <X className="w-6 h-6" />
        </Button>
        <div className="flex-1 bg-muted h-3 rounded-full overflow-hidden border">
          <div className="h-full bg-green-500 transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
        <span className="text-sm font-bold text-muted-foreground shrink-0">{currentIndex + 1}/{exercises.length}</span>
      </header>

      <main className="flex-1 flex flex-col p-5 max-w-2xl mx-auto w-full">
        <div className="mb-8 text-center flex flex-col items-center">
          <button
            className="w-14 h-14 rounded-full mb-5 border-4 border-primary/20 hover:bg-primary/10 shadow-sm flex items-center justify-center bg-white"
            onClick={() => playAudio(t(exercise.instructionKey), language)}
          >
            <Volume2 className="w-7 h-7 text-primary" />
          </button>
          <h2 className="text-2xl md:text-3xl font-extrabold text-foreground">{t(exercise.instructionKey)}</h2>
        </div>

        <div className={`flex-1 flex flex-col justify-center transition-transform duration-300 ${feedback === 'incorrect' ? 'animate-pulse' : ''}`}>

          {(exercise.type === 'multiple_choice' || exercise.type === 'listening') && (
            <div className="grid grid-cols-1 gap-3">
              {(exercise.content?.choices as string[] ?? []).map((choice: string) => (
                <button key={choice} onClick={() => handleAnswer(choice)} disabled={!!feedback} className={btnClass(choice)}>
                  {choice}
                </button>
              ))}
            </div>
          )}

          {exercise.type === 'image_choice' && (
            <div className="grid grid-cols-2 gap-5">
              {(exercise.content?.images as string[] ?? []).map((img: string) => (
                <button key={img} onClick={() => handleAnswer(img)} disabled={!!feedback}
                  className={`bg-white aspect-square rounded-[2rem] text-6xl flex items-center justify-center border-4 active:scale-95 transition-all shadow-sm
                    ${feedback === 'correct' && img === exercise.correctAnswer ? 'border-green-400 bg-green-50' : 'border-muted hover:border-primary/40'}`}>
                  {img}
                </button>
              ))}
            </div>
          )}

          {exercise.type === 'count_objects' && (
            <div className="flex flex-col items-center gap-6">
              <div className="flex flex-wrap justify-center gap-3 text-5xl max-w-xs bg-white/80 p-5 rounded-3xl shadow-sm border">
                {Array.from({ length: exercise.content?.targetCount as number ?? 3 }).map((_, i) => (
                  <span key={i}>{exercise.content?.objectEmoji as string ?? '🍎'}</span>
                ))}
              </div>
              <p className="font-bold text-muted-foreground">Combien y en a-t-il ?</p>
              <div className="grid grid-cols-5 gap-2 w-full">
                {[1,2,3,4,5,6,7,8,9,10].map(n => (
                  <button key={n} onClick={() => handleAnswer(n.toString())} disabled={!!feedback}
                    className={`aspect-square rounded-2xl text-xl font-extrabold border-4 active:scale-95 transition-all
                      ${feedback === 'correct' && n.toString() === exercise.correctAnswer ? 'bg-green-100 border-green-400' : 'bg-white border-muted hover:border-primary'}`}>
                    {n}
                  </button>
                ))}
              </div>
            </div>
          )}

          {exercise.type === 'matching' && (() => {
            const pairs: { left: string; right: string }[] = exercise.content?.pairs ?? [];
            const lefts = pairs.map((p: any) => p.left);
            const rights = pairs.map((p: any) => p.right);

            const handleMatchLeft = (left: string) => {
              if (matchedPairs.has(left)) return;
              setSelectedMatch(selectedMatch === left ? null : left);
            };

            const handleMatchRight = (right: string) => {
              if (!selectedMatch) return;
              const correct = pairs.find((p: any) => p.left === selectedMatch && p.right === right);
              if (correct) {
                const next = new Set(matchedPairs);
                next.add(selectedMatch);
                setMatchedPairs(next);
                setSelectedMatch(null);
                if (next.size === pairs.length) setTimeout(() => advance(true, 'matched'), 500);
              } else {
                setSelectedMatch(null);
                setFeedback('incorrect');
                setTimeout(() => setFeedback(null), 900);
              }
            };

            return (
              <div className="space-y-3">
                <p className="text-sm font-bold text-center text-muted-foreground mb-4">Associe chaque élément à sa paire</p>
                {pairs.map((pair: any, i: number) => (
                  <div key={i} className="flex items-center gap-3">
                    <button onClick={() => handleMatchLeft(pair.left)}
                      className={`flex-1 py-4 px-4 rounded-2xl text-lg font-bold border-4 transition-all
                        ${matchedPairs.has(pair.left) ? 'bg-green-100 border-green-400 opacity-60' :
                          selectedMatch === pair.left ? 'bg-primary/10 border-primary' : 'bg-white border-muted hover:border-primary/40'}`}>
                      {pair.left}
                    </button>
                    <div className={`w-8 h-1 rounded-full transition-colors ${matchedPairs.has(pair.left) ? 'bg-green-400' : 'bg-muted'}`} />
                    <button onClick={() => handleMatchRight(pair.right)}
                      className={`flex-1 py-4 px-4 rounded-2xl text-lg font-bold border-4 transition-all
                        ${matchedPairs.has(pair.left) ? 'bg-green-100 border-green-400 opacity-60' :
                          'bg-white border-muted hover:border-primary/40'}`}>
                      {pair.right}
                    </button>
                  </div>
                ))}
              </div>
            );
          })()}

          {exercise.type === 'sequence' && (() => {
            const items: string[] = exercise.content?.items ?? [];
            const remaining = items.filter(i => !seqOrder.includes(i));
            const addToSeq = (item: string) => {
              const next = [...seqOrder, item];
              setSeqOrder(next);
              if (next.length === items.length) {
                const correct = next.join(',') === items.join(',');
                setTimeout(() => advance(correct, next.join(',')), 400);
              }
            };
            return (
              <div className="space-y-5">
                <p className="text-sm font-bold text-center text-muted-foreground">Remets dans le bon ordre :</p>
                <div className="flex gap-2 flex-wrap justify-center min-h-[60px] bg-white/70 p-3 rounded-2xl border-2 border-dashed border-muted">
                  {seqOrder.map((item, i) => (
                    <span key={i} className="bg-primary text-primary-foreground px-4 py-2 rounded-xl font-bold text-lg">{item}</span>
                  ))}
                </div>
                <div className="flex gap-2 flex-wrap justify-center">
                  {remaining.map(item => (
                    <button key={item} onClick={() => addToSeq(item)}
                      className="bg-white px-5 py-3 rounded-xl font-bold text-lg border-4 border-muted hover:border-primary/40 active:scale-95 transition-all shadow-sm">
                      {item}
                    </button>
                  ))}
                </div>
                {seqOrder.length > 0 && (
                  <button onClick={() => setSeqOrder([])}
                    className="mx-auto flex items-center gap-1 text-sm font-bold text-muted-foreground hover:text-foreground transition-colors">
                    <RefreshCcw className="w-4 h-4" /> Recommencer
                  </button>
                )}
              </div>
            );
          })()}

          {(exercise.type === 'drag_drop' || exercise.type === 'tracing') && (
            <div className="text-center p-8 bg-white rounded-3xl border-4 border-dashed border-muted space-y-4">
              <div className="text-5xl">{exercise.type === 'tracing' ? '✏️' : '🖐️'}</div>
              <p className="text-lg font-bold text-muted-foreground">
                {exercise.type === 'tracing' ? 'Trace la lettre sur ton cahier, puis valide.' : 'Glisse la bonne réponse à sa place.'}
              </p>
              <div className="bg-muted/30 rounded-2xl p-4 font-extrabold text-4xl text-primary">
                {exercise.correctAnswer}
              </div>
              <button onClick={() => advance(true, exercise.correctAnswer ?? '')}
                className="bg-primary text-primary-foreground px-8 py-4 rounded-xl font-bold text-xl active:scale-95 transition-all shadow-md flex items-center gap-2 mx-auto">
                <Check className="w-5 h-5" /> J'ai réussi !
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

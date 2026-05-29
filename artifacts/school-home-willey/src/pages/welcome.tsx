import { useState } from 'react';
import { useLocation } from 'wouter';
import { useI18n } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { ChevronRight, Check } from 'lucide-react';

const SLIDES = [
  { title: "Bienvenue dans Willey's World !", description: "Une aventure magique où chaque leçon est un jeu.", color: "bg-secondary", emoji: "🚀" },
  { title: "Apprendre en s'amusant", description: "Maths, lecture, sciences et plus encore à travers des défis interactifs.", color: "bg-[#76c442]", emoji: "🧠" },
  { title: "Gagne des récompenses", description: "Accomplis des missions, collectionne des étoiles et personnalise ton avatar !", color: "bg-accent", emoji: "🏆" },
  { title: "Pour les parents aussi", description: "Suivez les progrès de votre enfant et adaptez l'apprentissage à son rythme.", color: "bg-primary", emoji: "👨‍👩‍👧‍👦" }
];

export default function Welcome() {
  const [, setLocation] = useLocation();
  const { t } = useI18n();
  const [currentSlide, setCurrentSlide] = useState(0);

  const nextSlide = () => {
    if (currentSlide < SLIDES.length - 1) {
      setCurrentSlide(prev => prev + 1);
    } else {
      setLocation('/auth/register');
    }
  };

  const slide = SLIDES[currentSlide];

  return (
    <div className={`min-h-[100dvh] flex flex-col transition-colors duration-500 ${slide.color} text-white`}>
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <div key={currentSlide} className="animate-in slide-in-from-bottom-8 fade-in duration-500">
          <div className="text-[120px] leading-none mb-8 drop-shadow-xl">{slide.emoji}</div>
          <h1 className="text-3xl md:text-5xl font-extrabold mb-4 drop-shadow-md">{slide.title}</h1>
          <p className="text-lg md:text-2xl font-semibold opacity-90 max-w-md mx-auto">{slide.description}</p>
        </div>
      </div>

      <div className="p-8 pb-12 flex flex-col items-center gap-8 bg-black/10 backdrop-blur-sm rounded-t-3xl">
        <div className="flex gap-3">
          {SLIDES.map((_, index) => (
            <div key={index} className={`h-3 rounded-full transition-all duration-300 ${index === currentSlide ? 'w-10 bg-white' : 'w-3 bg-white/40'}`} />
          ))}
        </div>
        <div className="flex w-full max-w-md gap-4">
          <Button variant="ghost" className="flex-1 text-white hover:bg-white/20 font-bold" onClick={() => setLocation('/auth/login')}>
            {t('auth.login')}
          </Button>
          <Button className="flex-1 bg-white text-black hover:bg-gray-100 font-bold rounded-full py-6 text-lg shadow-lg" onClick={nextSlide}>
            {currentSlide === SLIDES.length - 1 ? (<>{t('common.start')} <Check className="ml-2 w-6 h-6" /></>) : (<>{t('common.next')} <ChevronRight className="ml-2 w-6 h-6" /></>)}
          </Button>
        </div>
      </div>
    </div>
  );
}

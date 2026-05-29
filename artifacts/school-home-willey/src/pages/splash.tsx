import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { useI18n } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth-context';

export default function Splash() {
  const [, setLocation] = useLocation();
  const { language, setLanguage, t } = useI18n();
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleContinue = () => {
    if (token) {
      setLocation('/profiles');
    } else {
      setLocation('/welcome');
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-primary text-primary-foreground p-6 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-64 h-64 rounded-full bg-accent opacity-20 blur-3xl"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-80 h-80 rounded-full bg-secondary opacity-20 blur-3xl"></div>

      <div className={`transition-all duration-1000 ${loading ? 'scale-100 opacity-100' : 'scale-110 opacity-100 translate-y-[-20px]'}`}>
        <div className="w-32 h-32 md:w-48 md:h-48 rounded-3xl bg-white shadow-xl flex items-center justify-center overflow-hidden border-4 border-white mb-8 mx-auto">
          <img src="/logo.jpg" alt="School Home 4 Willey" className="w-full h-full object-cover" />
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold text-center tracking-tight mb-2 drop-shadow-md">
          Willey's World
        </h1>
        <p className="text-xl text-center font-bold text-accent mb-12 drop-shadow-sm">
          Apprendre, Jouer, Réussir !
        </p>
      </div>

      {!loading && (
        <div className="flex flex-col items-center gap-6 animate-in fade-in duration-500 z-10">
          <div className="flex bg-white/20 p-1.5 rounded-full backdrop-blur-sm">
            <button onClick={() => setLanguage('fr')} className={`px-4 py-2 rounded-full font-bold transition-all ${language === 'fr' ? 'bg-white text-primary shadow-sm' : 'text-white hover:bg-white/10'}`}>
              Français
            </button>
            <button onClick={() => setLanguage('en')} className={`px-4 py-2 rounded-full font-bold transition-all ${language === 'en' ? 'bg-white text-primary shadow-sm' : 'text-white hover:bg-white/10'}`}>
              English
            </button>
            <button onClick={() => setLanguage('de-CH')} className={`px-4 py-2 rounded-full font-bold transition-all ${language === 'de-CH' ? 'bg-white text-primary shadow-sm' : 'text-white hover:bg-white/10'}`}>
              Deutsch
            </button>
          </div>
          <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 text-xl font-bold rounded-full px-12 py-8 shadow-lg hover:shadow-xl transition-all transform hover:scale-105 active:scale-95 border-b-4 border-accent-foreground/20" onClick={handleContinue}>
            {t('common.start')}
          </Button>
        </div>
      )}
    </div>
  );
}

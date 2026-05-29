import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { WifiOff, Home } from 'lucide-react';

export default function Offline() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-[#f0f9ff] p-6 text-center">
      <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center shadow-lg border-4 border-gray-100 mb-8">
        <WifiOff className="w-16 h-16 text-gray-400" />
      </div>
      <h1 className="text-3xl font-extrabold text-foreground mb-4">Mince alors !</h1>
      <p className="text-lg text-muted-foreground font-medium mb-8 max-w-sm">
        Il semblerait qu'Internet soit parti se cacher. Vérifie ta connexion et réessaie !
      </p>
      <Button onClick={() => setLocation('/')} className="h-14 px-8 text-lg font-bold rounded-2xl bg-primary hover:bg-primary/90 shadow-md">
        <Home className="mr-2 w-5 h-5" /> Retour à l'accueil
      </Button>
    </div>
  );
}

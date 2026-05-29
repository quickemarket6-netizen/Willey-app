import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

export default function ParentSettings() {
  const { language, setLanguage } = useI18n();

  return (
    <div className="min-h-[100dvh] bg-slate-50 p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => window.history.back()}><ArrowLeft className="w-5 h-5" /></Button>
          <h1 className="text-2xl font-bold">Paramètres</h1>
        </div>

        <div className="bg-white p-6 rounded-2xl border shadow-sm space-y-8">
          <div>
            <h3 className="font-bold text-lg mb-4">Langue de l'application</h3>
            <div className="flex gap-2">
              <Button variant={language === 'fr' ? 'default' : 'outline'} onClick={() => setLanguage('fr')}>Français</Button>
              <Button variant={language === 'en' ? 'default' : 'outline'} onClick={() => setLanguage('en')}>English</Button>
              <Button variant={language === 'de-CH' ? 'default' : 'outline'} onClick={() => setLanguage('de-CH')}>Deutsch</Button>
            </div>
          </div>

          <div className="border-t pt-8">
            <h3 className="font-bold text-lg mb-2">Notifications</h3>
            <p className="text-sm text-muted-foreground mb-4">Recevez un résumé hebdomadaire des progrès par email.</p>
            <Button variant="outline">Gérer les notifications</Button>
          </div>

          <div className="border-t pt-8">
            <h3 className="font-bold text-lg mb-2">Compte</h3>
            <p className="text-sm text-muted-foreground mb-4">Modifier le mot de passe ou l'email du compte parent.</p>
            <Button variant="outline">Paramètres du compte</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

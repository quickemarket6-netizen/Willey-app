import { createContext, useContext, useState, ReactNode, useCallback } from 'react';

type Language = 'fr' | 'en' | 'de-CH';

type Translations = Record<Language, Record<string, string>>;

const translations: Translations = {
  fr: {
    'subjects.math': 'Mathématiques',
    'subjects.reading': 'Lecture',
    'subjects.writing': 'Écriture',
    'subjects.french': 'Français',
    'subjects.english': 'Anglais',
    'subjects.science': 'Sciences',
    'subjects.logic': 'Logique',
    'subjects.memory': 'Mémoire',
    'subjects.creativity': 'Créativité',
    'subjects.life_skills': 'Vie Pratique',
    'levels.pre_reader': 'Pré-lecteur',
    'levels.beginner': 'Débutant',
    'levels.intermediate': 'Intermédiaire',
    'levels.advanced': 'Avancé',
    'common.continue': 'Continuer',
    'common.cancel': 'Annuler',
    'common.next': 'Suivant',
    'common.back': 'Retour',
    'common.start': 'Commencer',
    'common.complete': 'Terminer',
    'common.good_job': 'Bien joué !',
    'common.try_again': 'Réessaie',
    'common.loading': 'Chargement...',
    'common.home': 'Accueil',
    'common.learn': 'Apprendre',
    'common.games': 'Jeux',
    'common.rewards': 'Récompenses',
    'common.profile': 'Profil',
    'common.parent_mode': 'Mode Parent',
    'auth.login': 'Connexion',
    'auth.register': 'Créer un compte',
    'auth.email': 'Email',
    'auth.password': 'Mot de passe',
    'auth.welcome_back': 'Bon retour !',
    'auth.create_account': 'Créer un compte',
    'auth.logout': 'Déconnexion',
    'missions.complete_3_lessons': 'Terminer 3 leçons',
    'missions.complete_3_lessons_desc': 'Complète 3 leçons aujourd\'hui',
    'missions.earn_10_stars': 'Gagner 10 étoiles',
    'missions.earn_10_stars_desc': 'Gagne 10 étoiles en répondant correctement',
    'missions.play_game': 'Jouer un jeu',
    'missions.play_game_desc': 'Joue à un jeu éducatif',
  },
  en: {
    'subjects.math': 'Math',
    'subjects.reading': 'Reading',
    'subjects.writing': 'Writing',
    'subjects.french': 'French',
    'subjects.english': 'English',
    'subjects.science': 'Science',
    'subjects.logic': 'Logic',
    'subjects.memory': 'Memory',
    'subjects.creativity': 'Creativity',
    'subjects.life_skills': 'Life Skills',
    'levels.pre_reader': 'Pre-reader',
    'levels.beginner': 'Beginner',
    'levels.intermediate': 'Intermediate',
    'levels.advanced': 'Advanced',
    'common.continue': 'Continue',
    'common.cancel': 'Cancel',
    'common.next': 'Next',
    'common.back': 'Back',
    'common.start': 'Start',
    'common.complete': 'Complete',
    'common.good_job': 'Good job!',
    'common.try_again': 'Try again',
    'common.loading': 'Loading...',
    'common.home': 'Home',
    'common.learn': 'Learn',
    'common.games': 'Games',
    'common.rewards': 'Rewards',
    'common.profile': 'Profile',
    'common.parent_mode': 'Parent Mode',
    'auth.login': 'Login',
    'auth.register': 'Register',
    'auth.email': 'Email',
    'auth.password': 'Password',
    'auth.welcome_back': 'Welcome back!',
    'auth.create_account': 'Create Account',
    'auth.logout': 'Logout',
    'missions.complete_3_lessons': 'Complete 3 lessons',
    'missions.complete_3_lessons_desc': 'Complete 3 lessons today',
    'missions.earn_10_stars': 'Earn 10 stars',
    'missions.earn_10_stars_desc': 'Earn 10 stars by answering correctly',
    'missions.play_game': 'Play a game',
    'missions.play_game_desc': 'Play an educational game',
  },
  'de-CH': {
    'subjects.math': 'Mathematik',
    'subjects.reading': 'Lesen',
    'subjects.writing': 'Schreiben',
    'subjects.french': 'Französisch',
    'subjects.english': 'Englisch',
    'subjects.science': 'Wissenschaft',
    'subjects.logic': 'Logik',
    'subjects.memory': 'Gedächtnis',
    'subjects.creativity': 'Kreativität',
    'subjects.life_skills': 'Lebenskompetenzen',
    'levels.pre_reader': 'Vorleser',
    'levels.beginner': 'Anfänger',
    'levels.intermediate': 'Mittelstufe',
    'levels.advanced': 'Fortgeschritten',
    'common.continue': 'Weiter',
    'common.cancel': 'Abbrechen',
    'common.next': 'Nächste',
    'common.back': 'Zurück',
    'common.start': 'Start',
    'common.complete': 'Abschließen',
    'common.good_job': 'Gut gemacht!',
    'common.try_again': 'Versuch es nochmal',
    'common.loading': 'Laden...',
    'common.home': 'Startseite',
    'common.learn': 'Lernen',
    'common.games': 'Spiele',
    'common.rewards': 'Belohnungen',
    'common.profile': 'Profil',
    'common.parent_mode': 'Elternmodus',
    'auth.login': 'Anmelden',
    'auth.register': 'Registrieren',
    'auth.email': 'E-Mail',
    'auth.password': 'Passwort',
    'auth.welcome_back': 'Willkommen zurück!',
    'auth.create_account': 'Konto erstellen',
    'auth.logout': 'Abmelden',
    'missions.complete_3_lessons': '3 Lektionen abschließen',
    'missions.complete_3_lessons_desc': 'Schließe heute 3 Lektionen ab',
    'missions.earn_10_stars': '10 Sterne verdienen',
    'missions.earn_10_stars_desc': 'Verdiene 10 Sterne durch richtige Antworten',
    'missions.play_game': 'Ein Spiel spielen',
    'missions.play_game_desc': 'Spiele ein Lernspiel',
  }
};

interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, fallback?: string) => string;
}

const I18nContext = createContext<I18nContextType | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('fr');

  const t = useCallback((key: string, fallback?: string) => {
    return translations[language][key] || fallback || key;
  }, [language]);

  return (
    <I18nContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
}

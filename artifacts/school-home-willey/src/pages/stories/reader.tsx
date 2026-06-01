import { useState } from 'react';
import { useParams, useLocation } from 'wouter';
import { useGetStories } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, X, BookOpen } from 'lucide-react';

const STORY_PAGES: Record<number, { text: string; emoji: string; bg: string }[]> = {
  1: [
    { emoji: '🦁', bg: '#FFF3E0', text: 'Il était une fois un petit lion nommé Léo qui vivait dans la grande savane dorée.' },
    { emoji: '😿', bg: '#FFF8E1', text: 'Léo voulait rugir très fort comme son papa, mais son rugissement était tout petit... presque un miaulement !' },
    { emoji: '🐘', bg: '#F3E5F5', text: 'Un jour, il rencontra une grande éléphante. « Apprends à rugir depuis ton ventre ! » dit-elle gentiment.' },
    { emoji: '🎵', bg: '#E8F5E9', text: 'Léo prit une grande inspiration... et poussa un rugissement qui fit trembler les feuilles des arbres !' },
    { emoji: '🌟', bg: '#FFFDE7', text: 'Tous les animaux applaudirent. « Bravo Léo ! » criait la girafe. « Quelle voix puissante ! » rugissait le zèbre.' },
    { emoji: '👨‍👩‍👦', bg: '#E3F2FD', text: 'Le soir, papa lion serra Léo dans ses bras. « Je suis si fier de toi, mon grand. Tu as su persévérer ! »' },
    { emoji: '🌙', bg: '#EDE7F6', text: 'Léo s\'endormit sous les étoiles africaines, le cœur plein de joie et de fierté.' },
    { emoji: '💛', bg: '#FFF9C4', text: 'Fin. Rappelle-toi : avec du courage et de la persévérance, tout est possible !' },
  ],
  2: [
    { emoji: '🌲', bg: '#E8F5E9', text: 'Au cœur d\'une forêt enchantée vivaient des arbres qui savaient parler et des fleurs qui chantaient.' },
    { emoji: '🧚', bg: '#F3E5F5', text: 'Fée Émeraude gardait la forêt depuis des centaines d\'années. Sa baguette brillait comme une étoile.' },
    { emoji: '🦊', bg: '#FFF3E0', text: 'Un matin, le petit renard Roux arriva en courant. « Fée ! La rivière magique a disparu ! »' },
    { emoji: '💧', bg: '#E3F2FD', text: 'Sans l\'eau magique, les fleurs ne pouvaient plus chanter et les arbres ne pouvaient plus parler.' },
    { emoji: '🗺️', bg: '#FFFDE7', text: 'La fée et Roux partirent à l\'aventure en suivant une vieille carte aux trésors.' },
    { emoji: '🐉', bg: '#FCE4EC', text: 'Au bout du chemin, ils trouvèrent un dragon endormi sur la source de la rivière magique.' },
    { emoji: '🎶', bg: '#E8F5E9', text: 'Roux eut une idée : il chanta une berceuse douce. Le dragon se réveilla et s\'étira, libérant la rivière.' },
    { emoji: '🌊', bg: '#E3F2FD', text: 'L\'eau magique coula de nouveau ! Les fleurs chantèrent et les arbres applaudirent de leurs branches.' },
    { emoji: '🐉💚', bg: '#F1F8E9', text: 'Le dragon promit de ne plus bloquer la rivière. Il devint le nouveau gardien de la forêt.' },
    { emoji: '🌈', bg: '#EDE7F6', text: 'Un bel arc-en-ciel apparut au-dessus de la forêt. Roux et la fée dansèrent ensemble, heureux.' },
    { emoji: '🌙⭐', bg: '#E8EAF6', text: 'La nuit tomba sur la forêt magique. Chaque animal était en paix, gardé par leurs nouveaux amis.' },
    { emoji: '💚', bg: '#E8F5E9', text: 'Fin. La gentillesse et l\'intelligence peuvent résoudre tous les problèmes !' },
  ],
  3: [
    { emoji: '🚀', bg: '#E8EAF6', text: 'L\'astronaute Zara monta à bord de sa fusée Étoile-7 et compta : « 3... 2... 1... Décollage ! »' },
    { emoji: '🌍', bg: '#E3F2FD', text: 'Depuis l\'espace, la Terre ressemblait à une belle bille bleue et verte flottant dans le noir.' },
    { emoji: '🌕', bg: '#FFFDE7', text: 'Zara atterrit sur la Lune. Ses pas rebondissaient comme sur un trampoline géant !' },
    { emoji: '👽', bg: '#F3E5F5', text: 'Surprise ! Un petit extraterrestre vert apparut. Il s\'appelait Blip et cherchait sa famille.' },
    { emoji: '🌌', bg: '#1A237E', text: 'Ensemble, ils voyagèrent à travers la Voie Lactée, passant des comètes et des étoiles filantes.' },
    { emoji: '🪐', bg: '#E8EAF6', text: 'Ils visitèrent Saturne et ses magnifiques anneaux. « C\'est comme un hula-hoop géant ! » dit Zara.' },
    { emoji: '🌟', bg: '#FFFDE7', text: 'Sur Mars, ils trouvèrent des traces : la famille de Blip était passée par là récemment !' },
    { emoji: '📡', bg: '#E3F2FD', text: 'Zara utilisa son radar spatial. Un signal venait de la planète Jupiter, la plus grande de toutes.' },
    { emoji: '🎉', bg: '#FCE4EC', text: 'Sur une lune de Jupiter, la famille de Blip les attendait ! Quelles retrouvailles joyeuses !' },
    { emoji: '🤝', bg: '#E8F5E9', text: 'Les extraterrestres offrirent à Zara une carte de toutes les étoiles de la galaxie en cadeau.' },
    { emoji: '🏠', bg: '#FFF3E0', text: 'Il était temps de rentrer. Blip agita ses petites mains vertes jusqu\'à ce que la fusée disparaisse.' },
    { emoji: '🌍💙', bg: '#E3F2FD', text: 'Zara rentra sur Terre avec plein d\'histoires à raconter et un nouvel ami parmi les étoiles.' },
    { emoji: '🔭', bg: '#E8EAF6', text: 'Chaque soir, elle regardait le ciel et pensait à Blip. La galaxie était pleine d\'amis à découvrir !' },
    { emoji: '✨', bg: '#EDE7F6', text: 'Fin. Le courage de partir à l\'aventure amène toujours de belles rencontres !' },
    { emoji: '🚀💫', bg: '#1A237E', text: 'Et quelque part dans la galaxie, Blip regardait lui aussi les étoiles en pensant à son amie Zara.' },
  ],
  4: [
    { emoji: '🍳', bg: '#FFF3E0', text: 'Lucas avait 6 ans et une passion : cuisiner avec sa grand-mère Mamie Rose dans sa grande cuisine.' },
    { emoji: '🎂', bg: '#FCE4EC', text: 'Un jour, Mamie Rose tomba malade. « Qui va faire le gâteau pour l\'anniversaire de Papa ? » s\'inquiéta Lucas.' },
    { emoji: '📖', bg: '#E8F5E9', text: 'Lucas trouva le livre de recettes de Mamie Rose. « Je vais le faire moi-même ! » décida-t-il avec courage.' },
    { emoji: '🥚', bg: '#FFFDE7', text: '2 œufs, de la farine, du beurre, du sucre... Lucas compta et mesura chaque ingrédient soigneusement.' },
    { emoji: '🌀', bg: '#E3F2FD', text: 'Il mélangea très fort. La pâte éclaboussa partout, même sur le chat qui passait par là !' },
    { emoji: '🎉', bg: '#E8F5E9', text: 'Quand Papa souffla les bougies, il dit : « C\'est le meilleur gâteau que j\'ai jamais mangé ! »\nFin. Avec de la volonté, on peut tout apprendre !' },
  ],
  5: [
    { emoji: '🌈', bg: '#FFF9C4', text: 'Dans le pays Arc-en-ciel, chaque couleur avait sa propre maison et ses propres habitants.' },
    { emoji: '🔴', bg: '#FFEBEE', text: 'Rouge vivait dans une maison de tomates et adorait les fraises. Il était courageux et vif.' },
    { emoji: '💙', bg: '#E3F2FD', text: 'Bleu habitait au bord d\'un lac. Elle était calme et sage, et savait toujours trouver les bons mots.' },
    { emoji: '💛', bg: '#FFFDE7', text: 'Jaune était le plus joyeux. Il faisait pousser des tournesols gigantesques dans son jardin doré.' },
    { emoji: '💚', bg: '#E8F5E9', text: 'Vert vivait dans la forêt et parlait aux animaux. Il aimait partager ses fruits avec tout le monde.' },
    { emoji: '⛈️', bg: '#607D8B', text: 'Un jour, une grande tempête grise arriva et mélangea toutes les couleurs. Tout devint terne et triste.' },
    { emoji: '🤝', bg: '#F3E5F5', text: 'Les amis se réunirent. « Seuls, nous sommes différents. Ensemble, nous formons quelque chose de magnifique ! »' },
    { emoji: '✨', bg: '#FFF9C4', text: 'Ils joignirent leurs mains et unirent leurs pouvoirs. Une lumière éblouissante transperça les nuages gris.' },
    { emoji: '🌈', bg: '#E8F5E9', text: 'Un magnifique arc-en-ciel apparut dans le ciel, plus brillant que jamais. La tempête fut balayée !' },
    { emoji: '💝', bg: '#FCE4EC', text: 'Fin. Ensemble, les différences font notre force et notre beauté. L\'amitié est la plus grande des magies !' },
  ],
};

export default function StoryReader() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const [page, setPage] = useState(0);

  const { data: stories } = useGetStories();
  const storyId = Number(id);
  const story = stories?.find(s => s.id === storyId);
  const pages = STORY_PAGES[storyId] ?? STORY_PAGES[1];
  const total = pages.length;
  const current = pages[page];

  const handleNext = () => {
    if (page < total - 1) setPage(p => p + 1);
    else setLocation('/stories');
  };

  const handlePrev = () => {
    if (page > 0) setPage(p => p - 1);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col" style={{ backgroundColor: current?.bg ?? '#fff' }}>
      <header className="flex items-center justify-between p-4 bg-black/5 backdrop-blur-sm sticky top-0 z-10">
        <Button variant="ghost" size="icon" onClick={() => setLocation('/stories')} className="rounded-full bg-white/80">
          <X className="w-5 h-5" />
        </Button>
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-muted-foreground" />
          <span className="font-bold text-sm text-muted-foreground">Page {page + 1} / {total}</span>
        </div>
        <div className="w-10" />
      </header>

      <div className="flex gap-1 px-4 pt-2">
        {pages.map((_, i) => (
          <div key={i} className="flex-1 h-1.5 rounded-full overflow-hidden bg-black/10">
            <div className={`h-full rounded-full bg-primary transition-all duration-300 ${i <= page ? 'w-full' : 'w-0'}`} />
          </div>
        ))}
      </div>

      <main className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        {story && page === 0 && (
          <h1 className="text-2xl font-extrabold text-foreground mb-6 opacity-60">{story.iconEmoji} {story.titleKey.replace('stories.', '').replace(/_/g, ' ')}</h1>
        )}

        <div className="text-[110px] mb-8 leading-none drop-shadow-lg animate-in zoom-in-50 duration-300" key={page}>
          {current?.emoji}
        </div>

        <p className="text-xl md:text-2xl font-bold text-foreground/90 max-w-md leading-relaxed animate-in fade-in slide-in-from-bottom-4 duration-300" key={`text-${page}`}>
          {current?.text}
        </p>
      </main>

      <footer className="p-6 flex items-center justify-between gap-4">
        <Button variant="outline" size="lg" onClick={handlePrev} disabled={page === 0}
          className="h-14 px-6 rounded-2xl text-lg font-bold bg-white/80 disabled:opacity-30">
          <ArrowLeft className="w-5 h-5 mr-1" /> Précédent
        </Button>
        <Button size="lg" onClick={handleNext}
          className="h-14 flex-1 rounded-2xl text-lg font-bold shadow-md">
          {page === total - 1 ? '🎉 Terminé !' : <>Suivant <ArrowRight className="w-5 h-5 ml-1" /></>}
        </Button>
      </footer>
    </div>
  );
}

import { ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { useI18n } from '@/lib/i18n';
import { useChild } from '@/lib/child-context';
import { Home, BookOpen, Gamepad2, Award, User, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ChildLayout({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const [location] = useLocation();
  const { activeChild, setActiveChild } = useChild();

  const navItems = [
    { icon: Home, label: 'common.home', href: '/home' },
    { icon: BookOpen, label: 'common.learn', href: '/learn' },
    { icon: Gamepad2, label: 'common.games', href: '/games' },
    { icon: Award, label: 'common.rewards', href: '/rewards' },
    { icon: User, label: 'common.profile', href: '/progress' },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#f0f9ff] text-foreground">
      <header className="sticky top-0 z-10 flex h-16 items-center justify-between px-4 bg-white border-b shadow-sm shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-bold text-xl overflow-hidden">
            <img src="/logo.jpg" alt="Logo" className="w-full h-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
          </div>
          <span className="font-extrabold text-xl text-primary hidden sm:inline-block">Willey</span>
        </div>

        <div className="flex items-center gap-4">
          {activeChild && (
            <div className="flex items-center gap-2 bg-yellow-100 px-3 py-1.5 rounded-full border-2 border-yellow-400">
              <span className="text-xl">⭐</span>
              <span className="font-bold text-yellow-700">{activeChild.stars}</span>
            </div>
          )}
          <Button variant="ghost" size="icon" onClick={() => setActiveChild(null)} asChild>
            <Link href="/profiles">
              <LogOut className="h-5 w-5 text-muted-foreground" />
            </Link>
          </Button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pb-20 sm:pb-0 sm:pl-20">
        <div className="container mx-auto p-4 sm:p-6 lg:p-8 max-w-5xl">
          {children}
        </div>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t flex sm:flex-col sm:w-20 sm:h-full sm:top-16 sm:right-auto sm:border-r sm:border-t-0 shadow-[0_-4px_10px_rgba(0,0,0,0.05)] sm:shadow-none z-20">
        {navItems.map((item) => {
          const isActive = location.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} className="flex-1 sm:flex-none">
              <div
                className={`flex flex-col items-center justify-center h-full sm:h-20 gap-1 cursor-pointer transition-all duration-300 ${
                  isActive ? 'text-primary scale-110' : 'text-muted-foreground hover:text-primary hover:bg-primary/5'
                }`}
              >
                <item.icon className={`h-6 w-6 ${isActive ? 'fill-primary/20' : ''}`} strokeWidth={isActive ? 2.5 : 2} />
                <span className={`text-[10px] sm:text-xs font-bold ${isActive ? 'opacity-100' : 'opacity-70'}`}>
                  {t(item.label)}
                </span>
              </div>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

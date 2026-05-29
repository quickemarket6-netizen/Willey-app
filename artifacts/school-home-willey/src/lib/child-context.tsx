import { createContext, useContext, useState, ReactNode } from 'react';

export interface Child {
  id: number;
  parentId: number;
  name: string;
  age: number;
  language: string;
  avatarType: string;
  avatarColor?: string | null;
  learningLevel: string;
  xp: number;
  stars: number;
  streak: number;
  interests?: string[];
  createdAt: string;
}

interface ChildContextType {
  activeChild: Child | null;
  setActiveChild: (child: Child | null) => void;
}

const ChildContext = createContext<ChildContextType | null>(null);

export function ChildProvider({ children }: { children: ReactNode }) {
  const [activeChild, setActiveChildState] = useState<Child | null>(() => {
    const saved = localStorage.getItem('active_child');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const setActiveChild = (child: Child | null) => {
    if (child) {
      localStorage.setItem('active_child', JSON.stringify(child));
    } else {
      localStorage.removeItem('active_child');
    }
    setActiveChildState(child);
  };

  return (
    <ChildContext.Provider value={{ activeChild, setActiveChild }}>
      {children}
    </ChildContext.Provider>
  );
}

export function useChild() {
  const context = useContext(ChildContext);
  if (!context) {
    throw new Error('useChild must be used within a ChildProvider');
  }
  return context;
}

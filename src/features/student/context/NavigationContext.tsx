import { createContext, useContext, useMemo, useState, ReactNode } from 'react';

type ViewType = 'home' | 'leaderboard' | 'quests' | 'profile' | 'challenges' | 'practice' | 'rewards_store' | 'knowledge-arena' | 'arena' | 'planner';

interface NavigationContextType {
  view: ViewType;
  setView: (view: ViewType) => void;
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<ViewType>('home');
  const value = useMemo(() => ({ view, setView }), [view]);

  return (
    <NavigationContext.Provider value={value}>
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigationContext() {
  const context = useContext(NavigationContext);
  if (context === undefined) {
    throw new Error('useNavigationContext must be used within a NavigationProvider');
  }
  return context;
}

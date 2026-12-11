import { useState, useCallback, useEffect } from 'react';
import { syncRobotsMeta } from '../../../lib/robotsMeta';

export function useNavigation() {
  const [currentPath, setCurrentPath] = useState(() => window.location.pathname);

  const navigateTo = useCallback((path: string) => {
    window.history.pushState(null, '', path);
    setCurrentPath(path);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // robots meta follows SPA navigation (only exactly /signup is indexable)
  useEffect(() => {
    syncRobotsMeta(currentPath);
  }, [currentPath]);

  return { currentPath, navigateTo };
}

import { useEffect, useRef, useState } from 'react';

const SLOW_TYPES = ['slow-2g', '2g'];
const RECONNECTED_MS = 2500;

type NetworkInformationLike = EventTarget & { effectiveType?: string };

function getConnection(): NetworkInformationLike | undefined {
  if (typeof navigator === 'undefined') return undefined;
  return (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
}

function readIsSlow(): boolean {
  const type = getConnection()?.effectiveType;
  return !!type && SLOW_TYPES.includes(type);
}

/**
 * Tracks online/offline state, slow connections (Network Information API where
 * supported), and a short-lived "just reconnected" flag after offline -> online.
 */
export function useNetworkStatus() {
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== 'undefined' && 'onLine' in navigator ? !navigator.onLine : false
  );
  const [isSlowConnection, setIsSlowConnection] = useState(readIsSlow);
  const [justReconnected, setJustReconnected] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const offlineRef = useRef(isOffline);

  useEffect(() => {
    const clearTimer = () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    const handleOffline = () => {
      clearTimer();
      offlineRef.current = true;
      setJustReconnected(false);
      setIsOffline(true);
    };

    const handleOnline = () => {
      if (offlineRef.current) {
        clearTimer();
        setJustReconnected(true);
        timerRef.current = setTimeout(() => {
          setJustReconnected(false);
          timerRef.current = null;
        }, RECONNECTED_MS);
      }
      offlineRef.current = false;
      setIsOffline(false);
      setIsSlowConnection(readIsSlow());
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    const connection = getConnection();
    const handleConnectionChange = () => setIsSlowConnection(readIsSlow());
    if (connection && typeof connection.addEventListener === 'function') {
      connection.addEventListener('change', handleConnectionChange);
    }

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
      if (connection && typeof connection.removeEventListener === 'function') {
        connection.removeEventListener('change', handleConnectionChange);
      }
      clearTimer();
    };
  }, []);

  return { isOffline, isSlowConnection, justReconnected };
}

export default useNetworkStatus;

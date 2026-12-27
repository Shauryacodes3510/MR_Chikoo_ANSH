import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock3, House, Trophy, UserRound } from 'lucide-react';
import { BrowserRouter, Navigate, NavLink, Route, Routes, useLocation } from 'react-router';
import { AppError, errorText, type Backend } from './backend/types';
import { AppProvider, useApp } from './state';
import { Skeleton, cx } from './ui';
import { SafetyProvider } from './safety/state';
import { NearbyNotice } from './safety/Nearby';
import Help from './safety/Help';
import SosStatus from './safety/SosStatus';
import Home from './screens/Home';
import History from './screens/History';
import Ranks from './screens/Ranks';
import Profile from './screens/Profile';
import Details from './screens/Details';
import DailyTarget from './screens/DailyTarget';
import Collect from './screens/Collect';
import Qr from './screens/Qr';
import MyQr from './screens/MyQr';
import Success, { CashRecorded } from './screens/Success';
import { Login, NewPassword } from './screens/Login';

const Admin = lazy(() => import('./admin/Admin'));
const EmergencyWatch = lazy(() => import('./admin/EmergencyWatch'));

export default function App({ backend }: { backend: Backend }) {
  const [state, setState] = useState<'loading' | 'in' | 'out' | 'recovery'>('loading');
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const stop = backend.auth.onChange((s) => { setState(s); if (s === 'in') setNotice(null); });
    void backend.auth.signedIn().then((yes) => setState((s) => (s === 'loading' ? (yes ? 'in' : 'out') : s)));
    return stop;
  }, [backend]);
  const rejected = useCallback((code: string) => {
    setNotice(errorText(new AppError(code)));
    setState('out');
    void backend.auth.signOut();
  }, [backend]);

  return (
    <BrowserRouter basename="/volunteers">
      {state === 'loading' ? null
        : state === 'recovery' ? <Phone><NewPassword backend={backend} onDone={() => { window.history.replaceState(null, '', '/volunteers'); void backend.auth.signedIn().then((yes) => setState(yes ? 'in' : 'out')); }} /></Phone>
        : state === 'out' ? <Phone><Navigate to="/" replace /><Login backend={backend} notice={notice} /></Phone>
        : <AppProvider backend={backend} onRejected={rejected}><SafetyProvider><Screens /><Alarm /></SafetyProvider></AppProvider>}
    </BrowserRouter>
  );
}

/** On a computer the app stays phone-sized in the middle. */
const Phone = ({ children }: { children: React.ReactNode }) => <div className="relative mx-auto min-h-dvh max-w-[430px] overflow-x-clip bg-paper">{children}</div>;

const TABS = [['/', 'Home', House], ['/history', 'History', Clock3], ['/ranks', 'Ranks', Trophy], ['/profile', 'Profile', UserRound]] as const;

/** An SOS reaches an administrator on every screen. */
function Alarm() {
  const { data } = useApp();
  return data?.me.role === 'admin' ? <Suspense fallback={null}><EmergencyWatch /></Suspense> : null;
}

function Screens() {
  const { pathname } = useLocation();
  const { toastText, data } = useApp();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  if (pathname.startsWith('/admin')) return <Suspense fallback={<Skeleton className="m-6 h-96" />}><Admin /></Suspense>;
  // null = the database has no number for this volunteer yet
  if (data?.me.role === 'volunteer' && data.me.phone === null && pathname !== '/help' && pathname !== '/sos') return <Phone><Details /></Phone>;
  const tab = TABS.some(([to]) => to === pathname);
  return (
    <Phone>
      <Routes key={pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/history" element={<History />} />
        <Route path="/ranks" element={<Ranks />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/target" element={<DailyTarget />} />
        <Route path="/collect" element={<Collect />} />
        <Route path="/qr/:id" element={<Qr />} />
        <Route path="/my-qr" element={<MyQr />} />
        <Route path="/success/:id" element={<Success />} />
        <Route path="/cash-recorded" element={<CashRecorded />} />
        <Route path="/help" element={<Help />} />
        <Route path="/sos" element={<SosStatus />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {pathname !== '/sos' && <NearbyNotice />}
      {tab && (
        <nav aria-label="Main" className="fixed bottom-0 left-1/2 z-20 flex w-full max-w-[430px] -translate-x-1/2 rounded-t-[22px] border-t-[1.5px] border-line bg-paper px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          {TABS.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} end className={({ isActive }) => cx('flex min-h-[54px] flex-1 flex-col items-center justify-center gap-0.5 text-[14.5px] transition-colors duration-200', isActive ? 'font-bold text-brand' : 'font-medium')}>
              <Icon className="size-[27px]" strokeWidth={2} aria-hidden />{label}
            </NavLink>
          ))}
        </nav>
      )}
      <AnimatePresence>
        {toastText && <motion.p role="status" initial={{ opacity: 0, y: -16, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: -16, x: '-50%' }} transition={{ duration: 0.25 }}
          className="fixed top-[max(1rem,env(safe-area-inset-top))] left-1/2 z-50 rounded-full bg-ink px-5 py-2.5 text-[15px] font-bold whitespace-nowrap text-white">{toastText}</motion.p>}
      </AnimatePresence>
    </Phone>
  );
}

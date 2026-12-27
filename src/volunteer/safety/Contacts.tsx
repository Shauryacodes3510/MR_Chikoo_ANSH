import { useEffect, useState } from 'react';
import { Phone } from 'lucide-react';
import { useApp } from '../state';
import { Avatar, Skeleton, cx } from '../ui';
import { saveContacts, savedContacts } from './device';
import type { SupportContact } from './types';

/** The list from the last visit first, so the numbers are there without internet. */
export function useContacts(): SupportContact[] | null {
  const { backend } = useApp();
  const [list, setList] = useState(savedContacts);
  useEffect(() => {
    let on = true;
    backend.rpc<SupportContact[]>('volunteer_contacts').then((c) => { saveContacts(c); if (on) setList(c); }, () => { if (on) setList((l) => l ?? []); });
    return () => { on = false; };
  }, [backend]);
  return list;
}

const callClass = 'flex min-h-12 items-center justify-center gap-2 rounded-2xl px-4 text-[16px] font-bold transition active:scale-[0.97]';

export function ContactList({ list }: { list: SupportContact[] | null }) {
  if (!list) return <Skeleton className="h-40" />;
  if (!list.length) return <p className="rounded-[20px] border-[1.5px] border-line bg-white p-5 text-center font-medium text-soft">No contacts yet. Please ask your coordinator.</p>;
  return (
    <ul className="rounded-[20px] border-[1.5px] border-line bg-white px-4">
      {list.map((c) => (
        <li key={c.id} className="flex items-center gap-3 border-b border-line py-3 last:border-0">
          <Avatar name={c.name} url={c.avatar_url} size={48} />
          <div className="min-w-0 flex-1"><p className="truncate text-[17px] font-bold">{c.name}</p>
            <p className="text-[15px] leading-snug font-medium text-soft">{c.designation}{c.availability && <span className="block">{c.availability}</span>}</p></div>
          <a href={`tel:+91${c.phone}`} aria-label={`Call ${c.name}`} className={cx(callClass, 'bg-lav text-brand-dark')}><Phone className="size-5" strokeWidth={2.3} aria-hidden />Call</a>
        </li>
      ))}
    </ul>
  );
}

/** The people to call in an emergency, and 112, India's emergency number. */
export function EmergencyCalls({ list }: { list: SupportContact[] | null }) {
  const chosen = (list ?? []).filter((c) => c.role).sort((a, b) => (a.role === b.role ? 0 : a.role === 'primary' ? -1 : 1));
  return (
    <div className="flex flex-col gap-2.5">
      <a href="tel:112" className={cx(callClass, 'min-h-[54px] bg-warn text-[18px] text-white')}><Phone className="size-5" strokeWidth={2.3} aria-hidden />Call 112 (police, ambulance)</a>
      {(chosen.length ? chosen : list ?? []).slice(0, 4).map((c) => (
        <a key={c.id} href={`tel:+91${c.phone}`} className={cx(callClass, 'min-h-[54px] border-[1.5px] border-warn bg-white text-[17px] text-warn')}><Phone className="size-5 shrink-0" strokeWidth={2.3} aria-hidden /><span className="truncate">Call {c.name}, {c.designation}</span></a>
      ))}
    </div>
  );
}

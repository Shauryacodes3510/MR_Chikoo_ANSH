import { Siren } from 'lucide-react';
import { Link } from 'react-router';
import { Page, TopBar } from '../ui';
import { ContactList, useContacts } from './Contacts';

/** Small red button in the Home header. */
export function SosShortcut() {
  return (
    <Link to="/help" aria-label="SOS: call support" className="grid h-12 w-11 shrink-0 place-items-center">
      <span className="grid size-10 place-items-center rounded-full bg-warn text-white transition active:scale-95"><Siren className="size-[22px]" strokeWidth={2.2} aria-hidden /></span>
    </Link>
  );
}

/** The numbers to call. Nothing is sent from here. */
export default function Help() {
  const contacts = useContacts();
  return (
    <Page className="gap-5">
      <TopBar title="Help & Support" back="/" />
      <section aria-label="SOS" className="flex items-center gap-4 rounded-[22px] bg-[#fdecea] p-5">
        <span className="grid size-14 shrink-0 place-items-center rounded-full bg-warn text-white"><Siren className="size-8" strokeWidth={2} aria-hidden /></span>
        <div><h2 className="text-[21px] leading-tight font-extrabold tracking-tight">Need help now?</h2><p className="mt-1 text-[16px] leading-snug font-medium">Call any of these people.</p></div>
      </section>
      <section aria-label="Support contacts">
        <h2 className="mb-2.5 text-[20px] font-bold tracking-tight">Support Contacts</h2>
        <ContactList list={contacts} />
      </section>
    </Page>
  );
}

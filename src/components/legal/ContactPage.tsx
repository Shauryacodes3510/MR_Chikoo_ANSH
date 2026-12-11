import React from 'react';
import { Mail, Clock, LifeBuoy, ShieldCheck } from 'lucide-react';
import LegalLayout, { LegalSection } from './LegalLayout';
import ContactInfoBox from './ContactInfoBox';
import { BUSINESS_INFO } from '../../lib/businessInfo';

export default function ContactPage({ onLaunchApp }: { onLaunchApp?: () => void }) {
  return (
    <LegalLayout
      title="Contact Us"
      badge="Support"
      icon={<LifeBuoy size={14} />}
      intro={`Have a question, a payment issue or feedback about ${BUSINESS_INFO.brandName}? We are happy to help. Write to us and we will get back to you.`}
      onLaunchApp={onLaunchApp}
    >
      <LegalSection icon={<Mail size={22} />} title="Get in Touch">
        <ContactInfoBox />
        <p className="mt-4">
          Email us at <a href={`mailto:${BUSINESS_INFO.email}`} className="text-sky-400 font-bold">{BUSINESS_INFO.email}</a> or <a href={`mailto:${BUSINESS_INFO.supportEmail}`} className="text-sky-400 font-bold">{BUSINESS_INFO.supportEmail}</a>.
        </p>
      </LegalSection>

      <LegalSection icon={<Clock size={22} />} title="Response Time">
        <p>We reply to most emails within 1 to 2 working days. For payment issues, please include your registered email, the payment date, the amount and the transaction ID so we can help faster.</p>
      </LegalSection>

      <LegalSection icon={<ShieldCheck size={22} />} title="Related Policies">
        <ul className="list-disc pl-6 space-y-2">
          <li><a href="/refund-policy" className="text-sky-400 font-bold">Refund & Cancellation Policy</a></li>
          <li><a href="/terms" className="text-sky-400 font-bold">Terms & Conditions</a></li>
          <li><a href="/privacy-policy" className="text-sky-400 font-bold">Privacy Policy</a></li>
          <li><a href="/delete-account" className="text-sky-400 font-bold">Account Deletion</a></li>
        </ul>
      </LegalSection>
    </LegalLayout>
  );
}

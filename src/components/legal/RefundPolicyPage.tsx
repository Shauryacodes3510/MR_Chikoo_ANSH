import React from 'react';
import { RotateCcw, Receipt, XCircle, Clock, AlertCircle, Mail } from 'lucide-react';
import LegalLayout, { LegalSection } from './LegalLayout';
import ContactInfoBox from './ContactInfoBox';
import { BUSINESS_INFO } from '../../lib/businessInfo';

export default function RefundPolicyPage({ onLaunchApp }: { onLaunchApp?: () => void }) {
  const b = BUSINESS_INFO.brandName;
  return (
    <LegalLayout
      title="Refund & Cancellation Policy"
      badge="Refunds & Cancellations"
      icon={<RotateCcw size={14} />}
      intro={`${b} offers digital learning services. This policy explains how cancellations, refunds and failed payments are handled for purchases made on ${BUSINESS_INFO.siteUrl} and our apps.`}
      onLaunchApp={onLaunchApp}
    >
      <LegalSection icon={<XCircle size={22} />} title="1. Cancellation">
        <ul className="list-disc pl-6 space-y-2">
          <li>You can cancel a paid plan at any time by emailing us from your registered email address.</li>
          <li>After cancellation, you keep access to paid features until the end of the period you already paid for. We do not charge you again after that.</li>
        </ul>
      </LegalSection>

      <LegalSection icon={<Receipt size={22} />} title="2. Refund Eligibility">
        <p className="mb-3">Because our services are digital, we review refunds case by case. You may request a refund within <strong className="text-white">7 days of purchase</strong> if:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>You were charged more than once for the same purchase.</li>
          <li>You paid but the paid features were not activated on your account, and we could not fix it.</li>
          <li>A technical problem on our side stopped you from using the paid features, and we could not resolve it.</li>
          <li>You bought a plan by mistake and have not meaningfully used the paid features.</li>
        </ul>
      </LegalSection>

      <LegalSection icon={<AlertCircle size={22} />} title="3. Non-Refundable Items">
        <ul className="list-disc pl-6 space-y-2">
          <li>Requests made more than 7 days after purchase, or after the paid features have been substantially used.</li>
          <li>Virtual items such as XP, cookies, gems, streak freezes and badges that have already been credited or spent.</li>
          <li>Accounts suspended or terminated for violating our <a href="/terms" className="text-sky-400 font-bold">Terms & Conditions</a>.</li>
        </ul>
      </LegalSection>

      <LegalSection icon={<Clock size={22} />} title="4. Failed Payments & Refund Timeline">
        <ul className="list-disc pl-6 space-y-2">
          <li>If money was deducted but the payment failed, the amount is normally returned automatically to your original payment method within 5 to 7 working days.</li>
          <li>Approved refunds are sent to the original payment method. After approval, they usually reach your account within 5 to 10 working days, depending on your bank or card issuer.</li>
          <li>We aim to review every refund request within 3 working days.</li>
        </ul>
      </LegalSection>

      <LegalSection icon={<Mail size={22} />} title="5. How to Request a Refund">
        <p className="mb-4">Email us from your registered email address with your username, payment date, amount and payment reference or transaction ID:</p>
        <ContactInfoBox />
      </LegalSection>
    </LegalLayout>
  );
}

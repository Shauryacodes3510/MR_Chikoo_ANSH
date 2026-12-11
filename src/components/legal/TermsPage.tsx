import React from 'react';
import { FileText, Users, CreditCard, Sparkles, Ban, Scale, Gavel, Mail } from 'lucide-react';
import LegalLayout, { LegalSection } from './LegalLayout';
import ContactInfoBox from './ContactInfoBox';
import { BUSINESS_INFO } from '../../lib/businessInfo';

export default function TermsPage({ onLaunchApp }: { onLaunchApp?: () => void }) {
  const b = BUSINESS_INFO.brandName;
  return (
    <LegalLayout
      title="Terms & Conditions"
      badge="Terms of Service"
      icon={<FileText size={14} />}
      intro={`These Terms & Conditions govern your use of ${b} (${BUSINESS_INFO.siteUrl}), our AI learning platform and related mobile and web apps. By creating an account or using the service, you agree to these terms.`}
      onLaunchApp={onLaunchApp}
    >
      <LegalSection icon={<Users size={22} />} title="1. Eligibility & Accounts">
        <ul className="list-disc pl-6 space-y-2">
          <li>{b} is designed for learners aged 10 to 18. Users under 18 must use the service with the knowledge and consent of a parent, guardian or school.</li>
          <li>You are responsible for the accuracy of your account details and for keeping your login credentials secure.</li>
          <li>You are responsible for all activity under your account. Tell us immediately if you suspect unauthorized use.</li>
        </ul>
      </LegalSection>

      <LegalSection icon={<Sparkles size={22} />} title="2. The Service">
        <p className="mb-3">{b} provides gamified AI micro-lessons, practice challenges, quests, leaderboards and an AI mascot tutor. We may add, change or remove features at any time to improve the service.</p>
        <p>Lessons and explanations are generated with the help of AI and are meant for education. They may occasionally contain mistakes and should not be treated as professional advice.</p>
      </LegalSection>

      <LegalSection icon={<CreditCard size={22} />} title="3. Paid Plans & Payments">
        <ul className="list-disc pl-6 space-y-2">
          <li>Some features may be offered through paid plans. The price, billing period and features are shown before you pay. All prices are in Indian Rupees (INR) unless stated otherwise.</li>
          <li>Online payments are processed securely by our payment partner, Razorpay. We do not store your card, UPI or bank details.</li>
          <li>Refunds and cancellations are handled as described in our <a href="/refund-policy" className="text-sky-400 font-bold">Refund & Cancellation Policy</a>.</li>
          <li>In-app items such as XP, cookies, gems, streaks and badges are virtual, have no cash value and cannot be transferred or exchanged for money.</li>
        </ul>
      </LegalSection>

      <LegalSection icon={<Ban size={22} />} title="4. Acceptable Use">
        <p className="mb-3">You agree not to:</p>
        <ul className="list-disc pl-6 space-y-2">
          <li>Cheat, exploit bugs, or use bots or scripts to gain XP, cookies or leaderboard positions.</li>
          <li>Attempt to access other users' data, break security, or disrupt the service.</li>
          <li>Copy, scrape, resell or redistribute our lessons, content or software without written permission.</li>
          <li>Post or share abusive, unlawful or inappropriate content.</li>
        </ul>
        <p className="mt-3">We may suspend or terminate accounts that violate these rules.</p>
      </LegalSection>

      <LegalSection icon={<Scale size={22} />} title="5. Intellectual Property">
        <p>All content on {b}, including lessons, mascot artwork, logos, text, code and design, belongs to {b} or its licensors and is protected by applicable law. You receive a limited, non-exclusive, non-transferable right to use the service for personal learning.</p>
      </LegalSection>

      <LegalSection icon={<Gavel size={22} />} title="6. Disclaimer, Liability & Governing Law">
        <ul className="list-disc pl-6 space-y-2">
          <li>The service is provided on an "as is" and "as available" basis. We do not guarantee uninterrupted or error-free operation.</li>
          <li>To the maximum extent permitted by law, our total liability for any claim related to the service is limited to the amount you paid us in the 3 months before the claim arose.</li>
          <li>You can stop using the service at any time and may delete your account from <a href="/delete-account" className="text-sky-400 font-bold">/delete-account</a>.</li>
          <li>These terms are governed by the laws of India, and disputes are subject to the jurisdiction of the competent courts in India.</li>
          <li>We may update these terms from time to time. Continued use after an update means you accept the revised terms.</li>
        </ul>
      </LegalSection>

      <LegalSection icon={<Mail size={22} />} title="7. Contact">
        <p className="mb-4">Questions about these terms? Reach us at:</p>
        <ContactInfoBox />
      </LegalSection>
    </LegalLayout>
  );
}

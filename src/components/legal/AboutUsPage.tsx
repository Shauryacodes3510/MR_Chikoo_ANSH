import React from 'react';
import { Info, Target, GraduationCap, Sparkles, Mail } from 'lucide-react';
import LegalLayout, { LegalSection } from './LegalLayout';
import ContactInfoBox from './ContactInfoBox';
import { BUSINESS_INFO } from '../../lib/businessInfo';

export default function AboutUsPage({ onLaunchApp }: { onLaunchApp?: () => void }) {
  const b = BUSINESS_INFO.brandName;
  return (
    <LegalLayout
      title={`About ${b}`}
      badge="About Us"
      icon={<Info size={14} />}
      intro={`${b} is a gamified AI learning platform that helps students aged 10 to 18 understand Artificial Intelligence through short, fun lessons.`}
      onLaunchApp={onLaunchApp}
    >
      <LegalSection icon={<Target size={22} />} title="Who We Are">
        <p>{b} (earlier operated under the name Leap Startup) is an education technology business that builds AI literacy tools for school students. We have rebranded to {b} and now operate at {BUSINESS_INFO.siteUrl}.</p>
      </LegalSection>

      <LegalSection icon={<GraduationCap size={22} />} title="What We Offer">
        <ul className="list-disc pl-6 space-y-2">
          <li>Interactive micro-lessons on AI, machine learning, generative AI, prompt engineering and AI ethics.</li>
          <li>Practice challenges, quests, streaks, rewards and leaderboards that keep learning fun.</li>
          <li>A friendly AI otter mascot that explains concepts in simple Hinglish and Marathi.</li>
          <li>School accounts so teachers and administrators can follow their students' progress.</li>
        </ul>
      </LegalSection>

      <LegalSection icon={<Sparkles size={22} />} title="Our Mission">
        <p>We want every student to understand the technology that is shaping their future, and to enjoy learning it. We keep the platform safe for young learners: no third-party ads and no selling of student data. Read more in our <a href="/privacy-policy" className="text-sky-400 font-bold">Privacy Policy</a>.</p>
      </LegalSection>

      <LegalSection icon={<Mail size={22} />} title="Business Details">
        <ContactInfoBox />
      </LegalSection>
    </LegalLayout>
  );
}

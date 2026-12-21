/**
 * "Why Take the AI Test with Chikoo?": four pastel reason cards.
 */
import { BadgeCheck, Gift, GraduationCap, Students, type HomeIcon } from "./icons";
import { ui, SectionHeading } from "./ui";

interface Reason {
  title: string;
  text: string;
  Icon: HomeIcon;
  card: string;
  icon: string;
}

const REASONS: Reason[] = [
  {
    title: "Build Real AI Skills",
    text: "Learn how AI works and use it in everyday life.",
    Icon: GraduationCap,
    card: "bg-[#E8F1FF] border-[#D3E3FF]",
    icon: "from-[#60A5FA] to-[#2563EB]",
  },
  {
    title: "Get Officially Certified",
    text: "Clear the test and get your Chikoo AI certificate for just ₹9.",
    Icon: BadgeCheck,
    card: "bg-[#FFF7DE] border-[#FDEBB0]",
    icon: "from-[#FCD34D] to-[#F59E0B]",
  },
  {
    title: "Win Exciting Rewards",
    text: "Stand a chance to win a MacBook, iPad, boAt headphones and more.",
    Icon: Gift,
    card: "bg-[#F3EDFF] border-[#E2D6FF]",
    icon: "from-[#C084FC] to-[#7C3AED]",
  },
  {
    title: "Made for Students",
    text: "Simple, fun and safe learning for kids and teens.",
    Icon: Students,
    card: "bg-[#E6F8EE] border-[#C9EFD8]",
    icon: "from-[#4ADE80] to-[#16A34A]",
  },
];

function Heart() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="ml-1 inline-block h-6 w-6 align-[-3px] text-[#F43F5E]">
      <path
        fill="currentColor"
        d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.1 4.3 2.4.7-1.3 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"
      />
    </svg>
  );
}

export default function WhyTestSection() {
  return (
    <section id="why" aria-labelledby="why-title" className="relative py-12 sm:py-16">
      <div className={ui.wrap}>
        <SectionHeading
          id="why-title"
          title={
            <>
              Why Take the AI Test with Chikoo?
              <Heart />
            </>
          }
          subtitle="Learn, test your skills, get certified and unlock exciting rewards!"
        />

        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {REASONS.map(({ title, text, Icon, card, icon }) => (
            <li
              key={title}
              className={`flex flex-col items-center gap-2 rounded-3xl border p-3.5 text-center shadow-[0_10px_30px_-16px_rgba(30,64,175,0.3)] sm:flex-row sm:items-start sm:gap-3 sm:p-5 sm:text-left ${card}`}
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${icon} text-white shadow-md sm:h-12 sm:w-12`}
              >
                <Icon aria-hidden="true" className="h-6 w-6" strokeWidth={2.2} />
              </span>
              <div className="min-w-0">
                <h3 className={`font-heading text-[14px] font-extrabold leading-tight sm:text-base ${ui.ink}`}>{title}</h3>
                <p className="mt-1 text-[11.5px] font-medium leading-snug text-slate-600 sm:text-[13px]">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

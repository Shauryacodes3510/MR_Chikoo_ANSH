/**
 * "Free AI Learning for Curious Minds": the seven topics a student learns,
 * each card a link into signup.
 */
import { Bot, Boxes, ImageIcon, Lightbulb, MessageSquareText, Mic, Tools, type HomeIcon } from "./icons";
import { signupUrl } from "@/lib/cta";
import { ui, SectionHeading, Bush } from "./ui";

interface Topic {
  title: string;
  text: string;
  Icon: HomeIcon;
  tile: string;
}

const TOPICS: Topic[] = [
  { title: "AI Basics", text: "What is AI? How does it work?", Icon: Bot, tile: "from-[#60A5FA] to-[#2563EB]" },
  { title: "Prompt Writing", text: "Learn to talk to AI the right way.", Icon: MessageSquareText, tile: "from-[#C084FC] to-[#7C3AED]" },
  { title: "AI Tools", text: "Explore useful AI tools for study, creativity and more.", Icon: Tools, tile: "from-[#38BDF8] to-[#0284C7]" },
  { title: "AI Images", text: "Create amazing images with AI.", Icon: ImageIcon, tile: "from-[#34D399] to-[#059669]" },
  { title: "AI Voice", text: "Turn text into realistic speech with AI.", Icon: Mic, tile: "from-[#F472B6] to-[#DB2777]" },
  { title: "Data & Logic", text: "Learn how AI uses data and finds patterns.", Icon: Boxes, tile: "from-[#FB923C] to-[#EA580C]" },
  { title: "Real-Life AI", text: "See how AI helps in school, home and the real world.", Icon: Lightbulb, tile: "from-[#FCD34D] to-[#F59E0B]" },
];

export default function FreeLearningSection() {
  const href = signupUrl({ medium: "home", campaign: "topics" });

  return (
    <section id="learn" aria-labelledby="learn-title" className="relative overflow-hidden bg-gradient-to-b from-[#E2EEFF] to-[#EEF5FF] py-12 sm:py-16">
      <Bush className="-bottom-1 -left-6 h-16 w-32 sm:h-24 sm:w-44" />
      <Bush flip className="-bottom-1 -right-6 h-16 w-32 sm:h-24 sm:w-44" />

      <div className={`relative ${ui.wrap}`}>
        <SectionHeading
          id="learn-title"
          eyebrow="Learn for free"
          title={
            <>
              Free AI Learning for <span className="text-[#2563EB]">Curious Minds</span>
            </>
          }
          subtitle="Fun, simple and age-appropriate lessons to help you understand and use AI in real life."
        />

        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4 lg:grid-cols-7">
          {TOPICS.map(({ title, text, Icon, tile }, i) => (
            <li key={title} className={i === TOPICS.length - 1 ? "col-span-2 sm:col-span-1" : undefined}>
              <a
                href={href}
                className={`group flex h-full items-center gap-3 p-3 transition hover:-translate-y-1 sm:flex-col sm:items-center sm:gap-2 sm:p-4 sm:text-center ${ui.card}`}
              >
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${tile} text-white shadow-md ring-1 ring-inset ring-white/30 transition group-hover:scale-105 sm:h-14 sm:w-14`}
                >
                  <Icon aria-hidden="true" className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={2.2} />
                </span>
                <span className="min-w-0">
                  <span className={`block font-heading text-[14px] font-extrabold leading-tight sm:text-[15px] ${ui.ink}`}>{title}</span>
                  <span className="mt-0.5 block text-[11.5px] font-medium leading-snug text-slate-600 sm:mt-1 sm:text-[12px]">{text}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

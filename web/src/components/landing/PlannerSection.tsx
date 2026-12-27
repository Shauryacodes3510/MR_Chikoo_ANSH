import { HOLIDAY_THEME } from "@/lib/holiday";
import CtaButton from "./CtaButton";
import HeadingAccent from "./HeadingAccent";
import { SnowEdge, winterArt } from "./winter/Decor";

const STEPS = [
  { title: "Pick your goal", text: "Studies, startup, travel, your dream job, or any dream of your own." },
  { title: "Do today's small tasks", text: "Chikoo turns the big goal into clear steps." },
  { title: "Watch your board fill up", text: "Finish a part and more of it turns to colour." },
];

/** Mr.Chikoo Planner: what it does. Free for everyone. */
export default function PlannerSection() {
  return (
    <section id="planner" aria-labelledby="planner-heading" className="relative scroll-mt-14 bg-[#F5F0FF] font-rounded text-[#0B153D] md:scroll-mt-20">
      <SnowEdge color="#F5F0FF" className="bottom-[calc(100%-1px)] !h-[clamp(14px,3vw,34px)]" />
      <div className="mx-auto max-w-[480px] px-5 py-8 md:max-w-[1040px] md:px-6 md:py-14 lg:px-8">
        <div className="flex items-end justify-between gap-3 md:justify-center md:gap-6">
          <div className="min-w-0 pb-2 md:text-center">
            <h2 id="planner-heading" className="text-[24px] font-extrabold leading-[1.2] tracking-[-0.03em] [-webkit-text-stroke:0.02em_currentColor] md:text-[28px] lg:text-[34px]">
              Track your year with{" "}
              <span className="relative inline-block whitespace-nowrap">
                Mr.Chikoo
                <HeadingAccent />
              </span>
            </h2>
            <p className="mt-1.5 text-[14px] font-medium leading-snug text-[#475569] md:text-[17px]">One goal. Small daily tasks. A board that shows how far you have come.</p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- small, already optimised WebP */}
          <img src={HOLIDAY_THEME ? winterArt("chikoo-journal") : "/landing/practice/chikoo-thumbs-up.webp"} alt="" width={HOLIDAY_THEME ? 430 : 340} height={HOLIDAY_THEME ? 480 : 452} loading="lazy" className={`h-auto shrink-0 ${HOLIDAY_THEME ? "w-[112px] md:w-[150px]" : "w-[84px] md:w-[104px]"}`} />
        </div>

        <ol className="grid gap-3 md:grid-cols-3 md:gap-4">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex items-center gap-3 rounded-[18px] border border-[#D8B4FE] bg-white p-3.5 md:p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#7C3AED] text-[18px] font-extrabold text-white" aria-hidden="true">
                {i + 1}
              </span>
              <div className="min-w-0">
                <h3 className="text-[16px] font-extrabold leading-tight tracking-[-0.02em] lg:text-[18px]">{step.title}</h3>
                <p className="mt-0.5 text-[13px] font-medium leading-snug text-[#475569] lg:text-[15px]">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <p className="mt-3 rounded-[18px] bg-[#E8E0FD] px-4 py-3.5 text-[14px] font-medium leading-snug md:mt-4 md:text-center md:text-[16px]">
          <strong className="font-extrabold text-[#6D28D9]">Free.</strong> Up to 3 goals, a full roadmap and new tasks every week.
        </p>

        <CtaButton label="Make my board free" className="mt-5 h-[50px] bg-[#7C3AED] text-[18px] hover:bg-[#6D28D9] md:mx-auto md:mt-7 md:h-[56px] md:w-[360px] md:text-[20px]" />
      </div>
    </section>
  );
}

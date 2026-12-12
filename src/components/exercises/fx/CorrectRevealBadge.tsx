import { memo } from 'react';
import { Check } from 'lucide-react';

interface CorrectRevealBadgeProps {
  className?: string;
}

/** Small green ✓ chip that pops in on the revealed right answer. Parent must be `relative`. */
function CorrectRevealBadge({ className = 'top-2 right-2' }: CorrectRevealBadgeProps) {
  return (
    <span
      aria-label="Correct answer"
      className={`opt-fx-badge-in absolute z-10 w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-md ring-2 ring-white dark:ring-[#242424] ${className}`}
    >
      <Check className="w-4 h-4" strokeWidth={3.5} />
    </span>
  );
}

export default memo(CorrectRevealBadge);

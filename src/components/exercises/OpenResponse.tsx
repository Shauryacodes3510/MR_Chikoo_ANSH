import { useState } from 'react';

interface OpenResponseProps {
  question: string;
  onSelect: (answer: string | null) => void;
  isChecked: boolean;
  value: string;
}

export default function OpenResponse({
  question,
  onSelect,
  isChecked,
  value
}: OpenResponseProps) {
  const [text, setText] = useState(value || '');

  const handleChange = (newText: string) => {
    setText(newText);
    onSelect(newText.trim() ? newText : null);
  };

  return (
    <div className="space-y-6">
      {/* `question` is already shown in Chikoo's bubble above, so it is not repeated here. */}
      <div className="relative">
        <textarea
          value={text}
          onChange={(e) => handleChange(e.target.value)}
          disabled={isChecked}
          placeholder="Type your reflection here..."
          aria-label={question}
          className={`w-full min-h-[150px] p-6 rounded-3xl border-2 transition-all text-lg font-medium resize-none focus:outline-none focus:ring-4 focus:ring-aibo-blue-100 ${
            isChecked 
              ? 'bg-slate-50 border-slate-200 text-slate-500' 
              : 'bg-white border-slate-200 hover:border-aibo-blue-300'
          }`}
        />
      </div>

      {isChecked && (
        <div className="bg-emerald-50 text-emerald-700 p-4 rounded-2xl border-2 border-emerald-100 font-bold text-center">
          Insight captured! Moving on...
        </div>
      )}
    </div>
  );
}

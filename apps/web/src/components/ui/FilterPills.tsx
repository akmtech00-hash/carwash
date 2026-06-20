'use client';

interface FilterPillsProps {
  options: { value: string; label: string; count?: number }[];
  selected: string;
  onChange: (value: string) => void;
}

export default function FilterPills({ options, selected, onChange }: FilterPillsProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`shrink-0 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
            selected === opt.value
              ? 'bg-navy dark:bg-cyan dark:text-navy text-white'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          {opt.label}
          {opt.count !== undefined && (
            <span className="ml-1.5 text-xs opacity-70">({opt.count})</span>
          )}
        </button>
      ))}
    </div>
  );
}

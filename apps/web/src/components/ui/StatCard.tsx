import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color?: string;
  trend?: { value: number; isPositive: boolean };
}

export default function StatCard({ label, value, icon: Icon, color = 'bg-cyan/10 text-cyan', trend }: StatCardProps) {
  return (
    <div className="card-hover group">
      <div className="flex items-center gap-3.5">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color} group-hover:scale-105 transition-transform`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xl font-bold text-navy dark:text-white truncate font-display">{value}</p>
          <p className="text-xs text-gray-400 truncate">{label}</p>
        </div>
        {trend && (
          <div className={`ml-auto flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg ${trend.isPositive ? 'text-success bg-success/10' : 'text-error bg-error/10'}`}>
            <svg className={`w-3 h-3 ${trend.isPositive ? '' : 'rotate-180'}`} viewBox="0 0 12 12" fill="none">
              <path d="M6 2v8M3 5l3-3 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            {Math.abs(trend.value)}%
          </div>
        )}
      </div>
    </div>
  );
}

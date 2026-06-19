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
    <div className="card group">
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-110 ${color}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="min-w-0">
          <p className="text-2xl font-bold text-navy dark:text-white truncate">{value}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{label}</p>
        </div>
        {trend && (
          <div className={`ml-auto text-sm font-medium ${trend.isPositive ? 'text-success' : 'text-error'}`}>
            {trend.isPositive ? '+' : ''}{trend.value}%
          </div>
        )}
      </div>
    </div>
  );
}

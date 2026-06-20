import { LucideIcon } from 'lucide-react';
import Link from 'next/link';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: { label: string; href: string } | { label: string; onClick: () => void };
}

export default function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="text-center py-16">
      <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
        <Icon className="w-7 h-7 text-gray-300 dark:text-gray-600" />
      </div>
      <h3 className="font-semibold text-navy dark:text-white mb-1.5 text-sm">{title}</h3>
      {description && <p className="text-gray-500 dark:text-gray-400 text-sm max-w-xs mx-auto mb-4">{description}</p>}
      {action && (
        'href' in action ? (
          <Link href={action.href} className="btn-primary btn-sm inline-flex items-center text-sm">{action.label}</Link>
        ) : (
          <button onClick={action.onClick} className="btn-primary btn-sm text-sm">{action.label}</button>
        )
      )}
    </div>
  );
}

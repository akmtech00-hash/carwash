import { LucideIcon } from 'lucide-react';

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
        <Icon className="w-8 h-8 text-gray-300 dark:text-gray-600" />
      </div>
      <h3 className="text-lg font-semibold text-navy dark:text-white mb-1">{title}</h3>
      {description && <p className="text-gray-500 dark:text-gray-400 text-sm max-w-sm mx-auto">{description}</p>}
      {action && (
        'href' in action ? (
          <a href={action.href} className="btn-primary btn-sm mt-4 inline-block">{action.label}</a>
        ) : (
          <button onClick={action.onClick} className="btn-primary btn-sm mt-4">{action.label}</button>
        )
      )}
    </div>
  );
}

import { BookingStatus } from '@/types';

const STATUS_STYLES: Record<string, string> = {
  PENDING: 'status-pending',
  CONFIRMED: 'status-confirmed',
  WORKER_ASSIGNED: 'status-assigned',
  WORKER_EN_ROUTE: 'status-en-route',
  WORKER_ARRIVED: 'status-arrived',
  IN_PROGRESS: 'status-in-progress',
  COMPLETED: 'status-completed',
  CANCELLED: 'status-cancelled',
  REFUNDED: 'status-refunded',
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  WORKER_ASSIGNED: 'Assigned',
  WORKER_EN_ROUTE: 'En Route',
  WORKER_ARRIVED: 'Arrived',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  REFUNDED: 'Refunded',
};

const ACTIVE_STATUSES = ['PENDING', 'CONFIRMED', 'WORKER_ASSIGNED', 'WORKER_EN_ROUTE', 'WORKER_ARRIVED', 'IN_PROGRESS'];

export default function StatusBadge({ status }: { status: string }) {
  const styleClass = STATUS_STYLES[status] || 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300';
  const label = STATUS_LABELS[status] || status.replace(/_/g, ' ');
  const isActive = ACTIVE_STATUSES.includes(status);

  return (
    <span className={`badge ${styleClass} gap-1.5`}>
      {isActive && (
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-40" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-current" />
        </span>
      )}
      {label}
    </span>
  );
}

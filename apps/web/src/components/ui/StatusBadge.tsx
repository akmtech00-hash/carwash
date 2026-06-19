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

export default function StatusBadge({ status }: { status: string }) {
  const styleClass = STATUS_STYLES[status] || 'bg-gray-100 text-gray-800';
  const label = STATUS_LABELS[status] || status.replace(/_/g, ' ');

  return (
    <span className={`badge ${styleClass}`}>
      {label}
    </span>
  );
}

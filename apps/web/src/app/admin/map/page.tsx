'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import api from '@/lib/api';
import dynamic from 'next/dynamic';
import { Star } from 'lucide-react';
import Link from 'next/link';

const WorkerMap = dynamic(() => import('@/components/WorkerMap'), { ssr: false });

interface WorkerLocation {
  id: string; name: string; lat: number; lng: number;
  isAvailable: boolean; rating: number; totalJobs: number; lastLocationAt: string;
}

export default function AdminMapPage() {
  const [workers, setWorkers] = useState<WorkerLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    api.get('/admin/workers/map').then(({ data }) => { setWorkers(data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const handleWorkerUpdate = useCallback((workerId: string, lat: number, lng: number) => {
    setWorkers((prev) => prev.map((w) => w.id === workerId ? { ...w, lat, lng, lastLocationAt: new Date().toISOString() } : w));
  }, []);

  useEffect(() => {
    const socket = io(process.env.NEXT_PUBLIC_WS_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001', { withCredentials: true });
    socket.on('connect', () => { socket.emit('join:admin'); });
    socket.on('admin:worker:location', (data: { workerId: string; lat: number; lng: number }) => {
      handleWorkerUpdate(data.workerId, data.lat, data.lng);
    });
    socketRef.current = socket;
    return () => { socket.disconnect(); };
  }, [handleWorkerUpdate]);

  const availableCount = workers.filter((w) => w.isAvailable).length;
  const busyCount = workers.filter((w) => !w.isAvailable).length;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy dark:text-white">Live Worker Map</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">Real-time worker locations</p>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="flex items-center gap-1.5 text-green-600 dark:text-green-400">
            <span className="w-2.5 h-2.5 rounded-full bg-green-500" /> {availableCount} available
          </span>
          <span className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> {busyCount} busy
          </span>
          <span className="flex items-center gap-1.5 text-gray-400">
            <span className="w-2.5 h-2.5 rounded-full bg-gray-400" /> {workers.length} total
          </span>
        </div>
      </div>

      {loading ? (
        <div className="card h-[500px] flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-cyan border-t-transparent rounded-full" />
        </div>
      ) : (
        <div className="card p-0 overflow-hidden h-[500px] sm:h-[600px]">
          <WorkerMap workers={workers} />
        </div>
      )}

      {workers.length > 0 && (
        <div className="mt-6 card">
          <h3 className="font-semibold text-navy dark:text-white text-sm mb-4">All Workers ({workers.length})</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {workers.map((w) => (
              <Link key={w.id} href={`/admin/workers/${w.id}`} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800/40 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0" style={{ backgroundColor: w.isAvailable ? '#22C55E' : '#3B82F6' }}>
                  {w.name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-navy dark:text-white text-sm truncate">{w.name}</p>
                  <p className="text-xs text-gray-400 flex items-center gap-1">
                    <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                    {w.rating?.toFixed(1) || '5.0'} · {w.totalJobs} jobs
                  </p>
                </div>
                <span className={`ml-auto text-xs px-2 py-0.5 rounded-full ${w.isAvailable ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'}`}>
                  {w.isAvailable ? 'Online' : 'Busy'}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

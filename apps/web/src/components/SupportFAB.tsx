'use client';

import { useState } from 'react';
import { Phone, MessageCircle, X } from 'lucide-react';

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP || '1234567890';
const SUPPORT_PHONE = process.env.NEXT_PUBLIC_SUPPORT_PHONE || '1234567890';

export default function SupportFAB() {
  const [expanded, setExpanded] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="fixed bottom-6 right-6 z-90 flex flex-col items-end gap-3" style={{ animationDelay: '1s' }}>
      {/* Expanded panel */}
      <div className={`transition-all duration-300 ease-out-expo ${expanded ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-2 scale-95 pointer-events-none'}`}>
        <div className="glass-strong rounded-2xl shadow-glass-lg p-4 mb-2 min-w-[220px]">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-navy dark:text-white">Need help?</p>
            <button onClick={() => setExpanded(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-2">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hi, I need help with my booking`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl glass-subtle hover:bg-white/60 dark:hover:bg-gray-700/50 transition-colors"
            >
              <div className="w-9 h-9 bg-green-500 rounded-lg flex items-center justify-center shrink-0">
                <MessageCircle className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-navy dark:text-white">WhatsApp</p>
                <p className="text-xs text-gray-400">Chat with us</p>
              </div>
            </a>
            <a
              href={`tel:${SUPPORT_PHONE}`}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl glass-subtle hover:bg-white/60 dark:hover:bg-gray-700/50 transition-colors"
            >
              <div className="w-9 h-9 bg-cyan rounded-lg flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4 text-navy" />
              </div>
              <div>
                <p className="text-sm font-medium text-navy dark:text-white">Phone</p>
                <p className="text-xs text-gray-400">Call support</p>
              </div>
            </a>
          </div>
        </div>
      </div>

      {/* FAB buttons */}
      <div className="flex items-center gap-2" style={{ animation: 'slide-up 0.5s ease-out 0.8s both' }}>
        <button
          onClick={() => setDismissed(true)}
          className="w-10 h-10 glass rounded-full flex items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-600 transition-all shadow-sm"
          title="Dismiss"
        >
          <X className="w-4 h-4" />
        </button>
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-12 h-12 bg-cyan rounded-full flex items-center justify-center shadow-cyan-md hover:shadow-cyan-lg transition-all hover:scale-105 active:scale-95"
          title="Contact support"
        >
          <MessageCircle className="w-5 h-5 text-navy" />
        </button>
      </div>
    </div>
  );
}

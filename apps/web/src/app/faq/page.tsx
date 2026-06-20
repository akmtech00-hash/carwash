'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { cmsApi, FAQItem } from '@/lib/cms';
import { ChevronDown, ChevronUp } from 'lucide-react';

export default function FaqPage() {
  const [items, setItems] = useState<FAQItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    cmsApi.getFaq().then(setItems).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const categories = Array.from(new Set(items.map(i => i.category)));
  const grouped = categories.map(cat => ({
    category: cat,
    items: items.filter(i => i.category === cat),
  }));

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <span className="text-cyan font-medium text-xs uppercase tracking-wider">FAQ</span>
        <h1 className="text-3xl sm:text-4xl font-bold text-navy dark:text-white mt-2 mb-8">
          Frequently Asked Questions
        </h1>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="animate-pulse h-16 bg-gray-200 dark:bg-gray-700 rounded-lg" />
            ))}
          </div>
        ) : grouped.length === 0 ? (
          <p className="text-gray-500">No FAQ items found.</p>
        ) : (
          <div className="space-y-8">
            {grouped.map(group => (
              <div key={group.category}>
                <h2 className="text-lg font-semibold text-navy dark:text-white mb-3 capitalize">{group.category}</h2>
                <div className="space-y-2">
                  {group.items.map(item => (
                    <div key={item.id} className="border border-gray-200 dark:border-gray-700 rounded-lg">
                      <button
                        onClick={() => setOpenId(openId === item.id ? null : item.id)}
                        className="w-full flex items-center justify-between px-4 py-3 text-left"
                      >
                        <span className="font-medium text-navy dark:text-white text-sm">{item.question}</span>
                        {openId === item.id ? (
                          <ChevronUp className="w-4 h-4 text-gray-400 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />
                        )}
                      </button>
                      {openId === item.id && (
                        <div className="px-4 pb-4 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                          {item.answer}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

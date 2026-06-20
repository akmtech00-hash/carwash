'use client';

import { useEffect, useState } from 'react';
import { cmsAdminApi, LandingHero } from '@/lib/cms';
import toast from 'react-hot-toast';
import { Save, Loader2 } from 'lucide-react';

export default function HeroEditorPage() {
  const [hero, setHero] = useState<Partial<LandingHero>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    cmsAdminApi.getHero()
      .then(setHero)
      .catch(() => toast.error('Failed to load hero'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await cmsAdminApi.updateHero(hero);
      toast.success('Hero updated');
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Failed to save');
    }
    setSaving(false);
  };

  const update = (key: string, value: string) => setHero(prev => ({ ...prev, [key]: value }));

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy dark:text-white">Hero Section</h1>
          <p className="text-gray-500 dark:text-gray-400">Edit the landing page hero</p>
        </div>
        <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save
        </button>
      </div>

      <div className="card space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Headline</label>
          <input
            className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm"
            value={hero.headline || ''}
            onChange={e => update('headline', e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subtitle</label>
          <textarea
            className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm"
            rows={3}
            value={hero.subtitle || ''}
            onChange={e => update('subtitle', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Primary CTA Label</label>
            <input
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm"
              value={hero.ctaPrimaryLabel || ''}
              onChange={e => update('ctaPrimaryLabel', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Primary CTA Href</label>
            <input
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm"
              value={hero.ctaPrimaryHref || ''}
              onChange={e => update('ctaPrimaryHref', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Secondary CTA Label</label>
            <input
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm"
              value={hero.ctaSecondaryLabel || ''}
              onChange={e => update('ctaSecondaryLabel', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Secondary CTA Href</label>
            <input
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm"
              value={hero.ctaSecondaryHref || ''}
              onChange={e => update('ctaSecondaryHref', e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Trust Items (JSON array)</label>
          <textarea
            className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm font-mono"
            rows={3}
            value={hero.trustItems || ''}
            onChange={e => update('trustItems', e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Stats (JSON array)</label>
          <textarea
            className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm font-mono"
            rows={3}
            value={hero.stats || ''}
            onChange={e => update('stats', e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}

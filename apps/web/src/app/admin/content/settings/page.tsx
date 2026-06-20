'use client';

import { useEffect, useState } from 'react';
import { cmsAdminApi, SiteSetting } from '@/lib/cms';
import toast from 'react-hot-toast';
import { Save, Loader2 } from 'lucide-react';

export default function SettingsPage() {
  const [settings, setSettings] = useState<SiteSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [edits, setEdits] = useState<Record<string, string>>({});

  useEffect(() => {
    cmsAdminApi.getSettings()
      .then(data => {
        setSettings(data);
        const map: Record<string, string> = {};
        data.forEach(s => { map[s.key] = s.value; });
        setEdits(map);
      })
      .catch(() => toast.error('Failed to load settings'))
      .finally(() => setLoading(false));
  }, []);

  const grouped = settings.reduce<Record<string, SiteSetting[]>>((acc, s) => {
    (acc[s.group] = acc[s.group] || []).push(s);
    return acc;
  }, {});

  const handleSave = async () => {
    setSaving(true);
    try {
      const data = settings.map(s => ({
        key: s.key,
        value: edits[s.key] ?? s.value,
        group: s.group,
      }));
      await cmsAdminApi.updateSettings(data);
      toast.success('Settings saved');
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Failed to save');
    }
    setSaving(false);
  };

  const updateEdit = (key: string, value: string) => setEdits(prev => ({ ...prev, [key]: value }));

  if (loading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy dark:text-white">Site Settings</h1>
          <p className="text-gray-500 dark:text-gray-400">{settings.length} settings</p>
        </div>
        <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save All
        </button>
      </div>

      <div className="space-y-6">
        {Object.entries(grouped).map(([group, items]) => (
          <div key={group} className="card">
            <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
              <h2 className="font-semibold text-navy dark:text-white capitalize">{group}</h2>
            </div>
            <div className="p-4 space-y-4">
              {items.map(s => (
                <div key={s.key}>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{s.key}</label>
                  {s.value.length > 80 ? (
                    <textarea
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm font-mono"
                      rows={3}
                      value={edits[s.key] ?? s.value}
                      onChange={e => updateEdit(s.key, e.target.value)}
                    />
                  ) : (
                    <input
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm"
                      value={edits[s.key] ?? s.value}
                      onChange={e => updateEdit(s.key, e.target.value)}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {settings.length === 0 && <p className="text-center text-gray-400 py-8">No settings found.</p>}
    </div>
  );
}

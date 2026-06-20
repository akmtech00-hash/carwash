'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { cmsAdminApi, cmsApi, StaticPage } from '@/lib/cms';
import toast from 'react-hot-toast';
import { Save, ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function PageEditorPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const [page, setPage] = useState<Partial<StaticPage>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    cmsApi.getPage(slug)
      .then(setPage)
      .catch(() => toast.error('Failed to load page'))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleSave = async () => {
    if (!page.title) { toast.error('Title is required'); return; }
    setSaving(true);
    try {
      await cmsAdminApi.updatePage(slug, page);
      toast.success('Page saved');
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Failed to save');
    }
    setSaving(false);
  };

  const update = (key: string, value: any) => setPage(prev => ({ ...prev, [key]: value }));

  if (loading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>;
  }

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link href="/admin/content/pages" className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-navy dark:hover:text-white">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-navy dark:text-white">Edit Page</h1>
            <p className="text-gray-500 dark:text-gray-400 font-mono text-sm">/{slug}</p>
          </div>
        </div>
        <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save
        </button>
      </div>

      <div className="card space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
          <input
            className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm"
            value={page.title || ''}
            onChange={e => update('title', e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Content</label>
          <textarea
            className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm font-mono"
            rows={16}
            value={page.content || ''}
            onChange={e => update('content', e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Meta Description</label>
          <textarea
            className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm"
            rows={2}
            value={page.metaDescription || ''}
            onChange={e => update('metaDescription', e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
          <select
            className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm"
            value={page.isPublished ? 'true' : 'false'}
            onChange={e => update('isPublished', e.target.value === 'true')}
          >
            <option value="true">Published</option>
            <option value="false">Draft</option>
          </select>
        </div>
      </div>
    </div>
  );
}

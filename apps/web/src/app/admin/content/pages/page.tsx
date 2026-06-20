'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { cmsAdminApi, StaticPage } from '@/lib/cms';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, ExternalLink, Loader2 } from 'lucide-react';

export default function PagesListPage() {
  const router = useRouter();
  const [pages, setPages] = useState<StaticPage[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setPages(await cmsAdminApi.getPages());
    } catch {
      toast.error('Failed to load pages');
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleDelete = async (slug: string) => {
    if (!confirm(`Delete page "${slug}"?`)) return;
    try {
      await cmsAdminApi.deletePage(slug);
      toast.success('Page deleted');
      fetchData();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Failed');
    }
  };

  const handleCreate = async () => {
    const slug = prompt('Enter page slug (e.g. "about"):');
    if (!slug) return;
    const title = prompt('Enter page title:');
    if (!title) return;
    try {
      await cmsAdminApi.createPage({ slug, title, content: '', isPublished: false });
      toast.success('Page created');
      router.push(`/admin/content/pages/${slug}`);
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Failed');
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-gray-400" /></div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy dark:text-white">Pages</h1>
          <p className="text-gray-500 dark:text-gray-400">{pages.length} static pages</p>
        </div>
        <button onClick={handleCreate} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> New Page
        </button>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700">
              <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Slug</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Title</th>
              <th className="text-center px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Published</th>
              <th className="text-right px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pages.map(p => (
              <tr key={p.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                <td className="px-4 py-3 font-mono text-xs text-gray-500 dark:text-gray-400">{p.slug}</td>
                <td className="px-4 py-3 font-medium text-navy dark:text-white">{p.title}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${p.isPublished ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'}`}>
                    {p.isPublished ? 'Published' : 'Draft'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/admin/content/pages/${p.slug}`} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-cyan inline-flex"><Edit2 className="w-4 h-4" /></Link>
                  <button onClick={() => handleDelete(p.slug)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {pages.length === 0 && <p className="text-center text-gray-400 py-8">No pages yet.</p>}
      </div>
    </div>
  );
}

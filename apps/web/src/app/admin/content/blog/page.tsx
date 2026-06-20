'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { cmsAdminApi, BlogPost, BlogCategory } from '@/lib/cms';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, X, Loader2, Tag } from 'lucide-react';

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [catName, setCatName] = useState('');
  const [catSlug, setCatSlug] = useState('');

  const fetchData = async () => {
    try {
      const [p, c] = await Promise.all([cmsAdminApi.getBlogPosts(), cmsAdminApi.getBlogCategories()]);
      setPosts(p);
      setCategories(c);
    } catch {
      toast.error('Failed to load blog data');
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreatePost = async () => {
    const title = prompt('Post title:');
    if (!title) return;
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    try {
      const post = await cmsAdminApi.createBlogPost({ title, slug, content: '', isPublished: false });
      toast.success('Post created');
      // Navigate handled by Link
      window.location.href = `/admin/content/blog/${post.id}`;
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Failed');
    }
  };

  const handleCreateCategory = async () => {
    if (!catName || !catSlug) { toast.error('Name and slug are required'); return; }
    try {
      await cmsAdminApi.createBlogCategory({ name: catName, slug: catSlug });
      toast.success('Category created');
      setShowCategoryModal(false);
      setCatName('');
      setCatSlug('');
      fetchData();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Failed');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('Delete this category?')) return;
    try {
      await cmsAdminApi.deleteBlogCategory(id);
      toast.success('Category deleted');
      fetchData();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Failed');
    }
  };

  const handleDeletePost = async (id: string) => {
    if (!confirm('Delete this post?')) return;
    try {
      await cmsAdminApi.deleteBlogPost(id);
      toast.success('Post deleted');
      fetchData();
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
          <h1 className="text-2xl font-bold text-navy dark:text-white">Blog</h1>
          <p className="text-gray-500 dark:text-gray-400">{posts.length} posts, {categories.length} categories</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowCategoryModal(true)} className="btn-outline flex items-center gap-2">
            <Tag className="w-4 h-4" /> Categories
          </button>
          <button onClick={handleCreatePost} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> New Post
          </button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700">
              <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Title</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Category</th>
              <th className="text-center px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Status</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Published</th>
              <th className="text-right px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Actions</th>
            </tr>
          </thead>
          <tbody>
            {posts.map(p => (
              <tr key={p.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                <td className="px-4 py-3">
                  <div className="font-medium text-navy dark:text-white">{p.title}</div>
                  <div className="text-xs text-gray-400 font-mono">/{p.slug}</div>
                </td>
                <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{p.category?.name || '—'}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${p.isPublished ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'}`}>
                    {p.isPublished ? 'Published' : 'Draft'}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                  {p.publishedAt ? new Date(p.publishedAt).toLocaleDateString() : '—'}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/admin/content/blog/${p.id}`} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-cyan inline-flex"><Edit2 className="w-4 h-4" /></Link>
                  <button onClick={() => handleDeletePost(p.id)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {posts.length === 0 && <p className="text-center text-gray-400 py-8">No blog posts yet.</p>}
      </div>

      {showCategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowCategoryModal(false)} />
          <div className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-xl w-full max-w-md">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
              <h3 className="font-bold text-navy dark:text-white">Manage Categories</h3>
              <button onClick={() => setShowCategoryModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex gap-2">
                <input className="flex-1 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm" placeholder="Category name" value={catName} onChange={e => { setCatName(e.target.value); setCatSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-')); }} />
                <button onClick={handleCreateCategory} className="btn-primary px-3">Add</button>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {categories.map(c => (
                  <div key={c.id} className="flex items-center justify-between px-3 py-2 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                    <div>
                      <span className="text-sm font-medium text-navy dark:text-white">{c.name}</span>
                      <span className="text-xs text-gray-400 ml-2 font-mono">{c.slug}</span>
                    </div>
                    <button onClick={() => handleDeleteCategory(c.id)} className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-400 hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                ))}
                {categories.length === 0 && <p className="text-sm text-gray-400 text-center py-2">No categories yet.</p>}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

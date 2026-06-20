'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { cmsApi, BlogPost, BlogCategory } from '@/lib/cms';
import { formatDate } from '@/lib/utils';
import { Calendar, ArrowRight } from 'lucide-react';

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cmsApi.getBlogCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    cmsApi.getBlogPosts(1, 20, selectedCategory)
      .then(data => setPosts(data.posts))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedCategory]);

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <span className="text-cyan font-medium text-xs uppercase tracking-wider">Blog</span>
        <h1 className="text-3xl sm:text-4xl font-bold text-navy dark:text-white mt-2 mb-8">
          Car Care Tips & Updates
        </h1>

        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            <button
              onClick={() => setSelectedCategory(undefined)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                !selectedCategory ? 'bg-cyan text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              All
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  selectedCategory === cat.id ? 'bg-cyan text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-40 bg-gray-200 dark:bg-gray-700 rounded-lg mb-3" />
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2" />
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-full" />
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <p className="text-gray-500">No blog posts yet. Check back soon.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {posts.map(post => (
              <Link key={post.id} href={`/blog/${post.slug}`} className="card-hover group">
                <div className="flex items-center gap-2 text-xs text-gray-400 mb-2">
                  <Calendar className="w-3 h-3" />
                  {post.publishedAt ? formatDate(post.publishedAt) : formatDate(post.createdAt)}
                  {post.category && (
                    <span className="bg-cyan/10 text-cyan px-2 py-0.5 rounded-full">{post.category.name}</span>
                  )}
                </div>
                <h2 className="font-semibold text-navy dark:text-white mb-1.5 group-hover:text-cyan transition-colors">{post.title}</h2>
                {post.excerpt && <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-2">{post.excerpt}</p>}
                <span className="inline-flex items-center gap-1 text-cyan text-sm font-medium mt-3 group-hover:gap-2 transition-all">
                  Read more <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

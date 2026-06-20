'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { cmsApi, BlogPost } from '@/lib/cms';
import { formatDate } from '@/lib/utils';
import { Calendar, ArrowLeft } from 'lucide-react';

export default function BlogPostPage() {
  const params = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (!params?.slug) return;
    cmsApi.getBlogPost(params.slug)
      .then(setPost)
      .catch(() => router.push('/blog'))
      .finally(() => setLoading(false));
  }, [params?.slug, router]);

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="max-w-3xl mx-auto px-4 py-20">
          <div className="animate-pulse space-y-4">
            <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
            <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded w-2/3" />
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full" />
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-5/6" />
          </div>
        </div>
      </div>
    );
  }

  if (!post) return null;

  return (
    <div className="min-h-screen">
      <Navbar />
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm text-cyan hover:text-cyan/80 mb-6">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to blog
        </Link>

        <div className="flex items-center gap-3 text-sm text-gray-400 mb-4">
          <Calendar className="w-4 h-4" />
          {post.publishedAt ? formatDate(post.publishedAt) : formatDate(post.createdAt)}
          {post.category && (
            <span className="bg-cyan/10 text-cyan px-2.5 py-0.5 rounded-full text-xs">{post.category.name}</span>
          )}
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold text-navy dark:text-white mb-6">{post.title}</h1>

        {post.excerpt && (
          <p className="text-lg text-gray-500 dark:text-gray-400 mb-8 leading-relaxed">{post.excerpt}</p>
        )}

        <div
          className="prose prose-gray dark:prose-invert max-w-none prose-headings:text-navy dark:prose-headings:text-white prose-p:text-gray-600 dark:prose-p:text-gray-400 prose-a:text-cyan hover:prose-a:text-cyan/80"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
      </article>
      <Footer />
    </div>
  );
}

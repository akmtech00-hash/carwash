import api from './api';

export interface SiteSetting {
  id: string;
  key: string;
  value: string;
  group: string;
}

export interface LandingHero {
  id: string;
  headline: string;
  subtitle: string;
  ctaPrimaryLabel: string;
  ctaPrimaryHref: string;
  ctaSecondaryLabel: string;
  ctaSecondaryHref: string;
  trustItems: string;
  stats: string;
}

export interface LandingFeature {
  id: string;
  icon: string;
  title: string;
  desc: string;
  sortOrder: number;
  isActive: boolean;
}

export interface LandingStep {
  id: string;
  num: string;
  title: string;
  desc: string;
  sortOrder: number;
  isActive: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  text: string;
  rating: number;
  avatar: string;
  sortOrder: number;
  isActive: boolean;
}

export interface LandingCta {
  id: string;
  headline: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface FooterLink {
  id: string;
  label: string;
  href: string;
  sortOrder: number;
}

export interface FooterSection {
  id: string;
  title: string;
  sortOrder: number;
  links: FooterLink[];
}

export interface StaticPage {
  id: string;
  slug: string;
  title: string;
  content: string;
  metaDescription?: string;
  isPublished: boolean;
}

export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  categoryId?: string;
  category?: BlogCategory;
  coverImageUrl?: string;
  isPublished: boolean;
  publishedAt?: string;
  createdAt: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  sortOrder: number;
  isActive: boolean;
}

// ─── Public API ──────────────────────────────────────────────

export const cmsApi = {
  getHero: () => api.get<LandingHero>('/cms/hero').then(r => r.data),
  getFeatures: () => api.get<LandingFeature[]>('/cms/features').then(r => r.data),
  getSteps: () => api.get<LandingStep[]>('/cms/steps').then(r => r.data),
  getTestimonials: () => api.get<Testimonial[]>('/cms/testimonials').then(r => r.data),
  getCta: () => api.get<LandingCta>('/cms/cta').then(r => r.data),
  getFooter: () => api.get<FooterSection[]>('/cms/footer').then(r => r.data),
  getPage: (slug: string) => api.get<StaticPage>(`/cms/pages/${slug}`).then(r => r.data),
  getBlogPosts: (page = 1, limit = 10, categoryId?: string) =>
    api.get<{ posts: BlogPost[]; total: number; page: number; totalPages: number }>('/cms/blog', { params: { page, limit, categoryId } }).then(r => r.data),
  getBlogCategories: () => api.get<BlogCategory[]>('/cms/blog/categories').then(r => r.data),
  getBlogPost: (slug: string) => api.get<BlogPost>(`/cms/blog/${slug}`).then(r => r.data),
  getFaq: (category?: string) => api.get<FAQItem[]>('/cms/faq', { params: { category } }).then(r => r.data),
  getSettings: (group?: string) => api.get<SiteSetting[]>('/cms/settings', { params: { group } }).then(r => r.data),
};

// ─── Admin API ───────────────────────────────────────────────

export const cmsAdminApi = {
  // Settings
  getSettings: (group?: string) => api.get<SiteSetting[]>('/cms/admin/settings', { params: { group } }).then(r => r.data),
  updateSettings: (data: { key: string; value: string; group?: string }[]) => api.patch('/cms/admin/settings', data).then(r => r.data),

  // Hero
  getHero: () => api.get<LandingHero>('/cms/admin/hero').then(r => r.data),
  updateHero: (data: Partial<LandingHero>) => api.patch('/cms/admin/hero', data).then(r => r.data),

  // Features
  getFeatures: () => api.get<LandingFeature[]>('/cms/admin/features').then(r => r.data),
  createFeature: (data: { title: string; desc: string; icon?: string; sortOrder?: number }) => api.post('/cms/admin/features', data).then(r => r.data),
  updateFeature: (id: string, data: Partial<LandingFeature>) => api.patch(`/cms/admin/features/${id}`, data).then(r => r.data),
  deleteFeature: (id: string) => api.delete(`/cms/admin/features/${id}`).then(r => r.data),

  // Steps
  getSteps: () => api.get<LandingStep[]>('/cms/admin/steps').then(r => r.data),
  createStep: (data: { num: string; title: string; desc: string; sortOrder?: number }) => api.post('/cms/admin/steps', data).then(r => r.data),
  updateStep: (id: string, data: Partial<LandingStep>) => api.patch(`/cms/admin/steps/${id}`, data).then(r => r.data),
  deleteStep: (id: string) => api.delete(`/cms/admin/steps/${id}`).then(r => r.data),

  // Testimonials
  getTestimonials: () => api.get<Testimonial[]>('/cms/admin/testimonials').then(r => r.data),
  createTestimonial: (data: { name: string; role: string; text: string; rating?: number; avatar?: string; sortOrder?: number }) => api.post('/cms/admin/testimonials', data).then(r => r.data),
  updateTestimonial: (id: string, data: Partial<Testimonial>) => api.patch(`/cms/admin/testimonials/${id}`, data).then(r => r.data),
  deleteTestimonial: (id: string) => api.delete(`/cms/admin/testimonials/${id}`).then(r => r.data),

  // CTA
  getCta: () => api.get<LandingCta>('/cms/admin/cta').then(r => r.data),
  updateCta: (data: Partial<LandingCta>) => api.patch('/cms/admin/cta', data).then(r => r.data),

  // Footer
  getFooter: () => api.get<FooterSection[]>('/cms/admin/footer').then(r => r.data),
  createFooterSection: (data: { title: string; sortOrder?: number }) => api.post('/cms/admin/footer/sections', data).then(r => r.data),
  updateFooterSection: (id: string, data: { title?: string; sortOrder?: number }) => api.patch(`/cms/admin/footer/sections/${id}`, data).then(r => r.data),
  deleteFooterSection: (id: string) => api.delete(`/cms/admin/footer/sections/${id}`).then(r => r.data),
  addFooterLink: (sectionId: string, data: { label: string; href: string; sortOrder?: number }) => api.post(`/cms/admin/footer/sections/${sectionId}/links`, data).then(r => r.data),
  updateFooterLink: (id: string, data: { label?: string; href?: string }) => api.patch(`/cms/admin/footer/links/${id}`, data).then(r => r.data),
  deleteFooterLink: (id: string) => api.delete(`/cms/admin/footer/links/${id}`).then(r => r.data),

  // Pages
  getPages: () => api.get<StaticPage[]>('/cms/admin/pages').then(r => r.data),
  createPage: (data: { slug: string; title: string; content: string; metaDescription?: string; isPublished?: boolean }) => api.post('/cms/admin/pages', data).then(r => r.data),
  updatePage: (slug: string, data: Partial<StaticPage>) => api.patch(`/cms/admin/pages/${slug}`, data).then(r => r.data),
  deletePage: (slug: string) => api.delete(`/cms/admin/pages/${slug}`).then(r => r.data),

  // Blog
  getBlogPosts: () => api.get<BlogPost[]>('/cms/admin/blog').then(r => r.data),
  getBlogCategories: () => api.get<BlogCategory[]>('/cms/admin/blog/categories').then(r => r.data),
  createBlogCategory: (data: { name: string; slug: string }) => api.post('/cms/admin/blog/categories', data).then(r => r.data),
  deleteBlogCategory: (id: string) => api.delete(`/cms/admin/blog/categories/${id}`).then(r => r.data),
  createBlogPost: (data: { title: string; slug: string; excerpt?: string; content: string; categoryId?: string; coverImageUrl?: string; isPublished?: boolean }) => api.post('/cms/admin/blog', data).then(r => r.data),
  updateBlogPost: (id: string, data: Partial<BlogPost>) => api.patch(`/cms/admin/blog/${id}`, data).then(r => r.data),
  deleteBlogPost: (id: string) => api.delete(`/cms/admin/blog/${id}`).then(r => r.data),

  // FAQ
  getFaq: () => api.get<FAQItem[]>('/cms/admin/faq').then(r => r.data),
  createFaq: (data: { question: string; answer: string; category?: string; sortOrder?: number }) => api.post('/cms/admin/faq', data).then(r => r.data),
  updateFaq: (id: string, data: Partial<FAQItem>) => api.patch(`/cms/admin/faq/${id}`, data).then(r => r.data),
  deleteFaq: (id: string) => api.delete(`/cms/admin/faq/${id}`).then(r => r.data),
};

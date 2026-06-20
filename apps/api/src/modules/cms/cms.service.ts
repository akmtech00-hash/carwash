import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { RedisService } from '../../common/redis/redis.service';

const CACHE_TTL = 300; // 5 minutes

@Injectable()
export class CmsService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  private async cacheGet<T>(key: string): Promise<T | null> {
    const raw = await this.redis.get(`cms:${key}`);
    return raw ? JSON.parse(raw) : null;
  }

  private async cacheSet(key: string, value: any): Promise<void> {
    await this.redis.set(`cms:${key}`, JSON.stringify(value), CACHE_TTL);
  }

  private async cacheInvalidate(...patterns: string[]): Promise<void> {
    for (const p of patterns) {
      const keys = await this.redis.keys(`cms:${p}*`);
      if (keys.length) await Promise.all(keys.map(k => this.redis.del(k)));
    }
  }

  // ─── Settings ──────────────────────────────────────────────

  async getSettings(group?: string) {
    const cacheKey = group ? `settings:${group}` : 'settings:all';
    const cached = await this.cacheGet<any[]>(cacheKey);
    if (cached) return cached;

    const where = group ? { group } : {};
    const settings = await this.prisma.siteSetting.findMany({ where });
    await this.cacheSet(cacheKey, settings);
    return settings;
  }

  async getSetting(key: string) {
    const cached = await this.cacheGet<any>(`setting:${key}`);
    if (cached) return cached;

    const setting = await this.prisma.siteSetting.findUnique({ where: { key } });
    if (setting) await this.cacheSet(`setting:${key}`, setting);
    return setting;
  }

  async updateSetting(key: string, value: string, group?: string) {
    const setting = await this.prisma.siteSetting.upsert({
      where: { key },
      update: { value, group: group || undefined },
      create: { key, value, group: group || 'general' },
    });
    await this.cacheInvalidate('settings', `setting:${key}`);
    return setting;
  }

  async updateSettings(data: { key: string; value: string; group?: string }[]) {
    for (const item of data) {
      await this.updateSetting(item.key, item.value, item.group);
    }
    await this.cacheInvalidate('settings');
    return { success: true };
  }

  // ─── Hero ──────────────────────────────────────────────────

  async getHero() {
    const cached = await this.cacheGet<any>('hero');
    if (cached) return cached;

    const hero = await this.prisma.landingHero.findFirst();
    await this.cacheSet('hero', hero);
    return hero;
  }

  async updateHero(data: any) {
    const existing = await this.prisma.landingHero.findFirst();
    const hero = existing
      ? await this.prisma.landingHero.update({ where: { id: existing.id }, data })
      : await this.prisma.landingHero.create({ data });
    await this.cacheInvalidate('hero');
    return hero;
  }

  // ─── Features ──────────────────────────────────────────────

  async getFeatures() {
    const cached = await this.cacheGet<any[]>('features');
    if (cached) return cached;

    const features = await this.prisma.landingFeature.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } });
    await this.cacheSet('features', features);
    return features;
  }

  async getAllFeatures() {
    return this.prisma.landingFeature.findMany({ orderBy: { sortOrder: 'asc' } });
  }

  async createFeature(data: { title: string; desc: string; icon?: string; sortOrder?: number }) {
    const feature = await this.prisma.landingFeature.create({ data });
    await this.cacheInvalidate('features');
    return feature;
  }

  async updateFeature(id: string, data: any) {
    const feature = await this.prisma.landingFeature.update({ where: { id }, data });
    await this.cacheInvalidate('features');
    return feature;
  }

  async deleteFeature(id: string) {
    await this.prisma.landingFeature.delete({ where: { id } });
    await this.cacheInvalidate('features');
    return { success: true };
  }

  // ─── Steps ─────────────────────────────────────────────────

  async getSteps() {
    const cached = await this.cacheGet<any[]>('steps');
    if (cached) return cached;

    const steps = await this.prisma.landingStep.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } });
    await this.cacheSet('steps', steps);
    return steps;
  }

  async getAllSteps() {
    return this.prisma.landingStep.findMany({ orderBy: { sortOrder: 'asc' } });
  }

  async createStep(data: { num: string; title: string; desc: string; sortOrder?: number }) {
    const step = await this.prisma.landingStep.create({ data });
    await this.cacheInvalidate('steps');
    return step;
  }

  async updateStep(id: string, data: any) {
    const step = await this.prisma.landingStep.update({ where: { id }, data });
    await this.cacheInvalidate('steps');
    return step;
  }

  async deleteStep(id: string) {
    await this.prisma.landingStep.delete({ where: { id } });
    await this.cacheInvalidate('steps');
    return { success: true };
  }

  // ─── Testimonials ──────────────────────────────────────────

  async getTestimonials() {
    const cached = await this.cacheGet<any[]>('testimonials');
    if (cached) return cached;

    const testimonials = await this.prisma.testimonial.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } });
    await this.cacheSet('testimonials', testimonials);
    return testimonials;
  }

  async getAllTestimonials() {
    return this.prisma.testimonial.findMany({ orderBy: { sortOrder: 'asc' } });
  }

  async createTestimonial(data: { name: string; role: string; text: string; rating?: number; avatar?: string; sortOrder?: number }) {
    const testimonial = await this.prisma.testimonial.create({ data: { ...data, avatar: data.avatar || '' } });
    await this.cacheInvalidate('testimonials');
    return testimonial;
  }

  async updateTestimonial(id: string, data: any) {
    const testimonial = await this.prisma.testimonial.update({ where: { id }, data });
    await this.cacheInvalidate('testimonials');
    return testimonial;
  }

  async deleteTestimonial(id: string) {
    await this.prisma.testimonial.delete({ where: { id } });
    await this.cacheInvalidate('testimonials');
    return { success: true };
  }

  // ─── CTA ───────────────────────────────────────────────────

  async getCta() {
    const cached = await this.cacheGet<any>('cta');
    if (cached) return cached;

    const cta = await this.prisma.landingCta.findFirst();
    await this.cacheSet('cta', cta);
    return cta;
  }

  async updateCta(data: any) {
    const existing = await this.prisma.landingCta.findFirst();
    const cta = existing
      ? await this.prisma.landingCta.update({ where: { id: existing.id }, data })
      : await this.prisma.landingCta.create({ data });
    await this.cacheInvalidate('cta');
    return cta;
  }

  // ─── Footer ────────────────────────────────────────────────

  async getFooter() {
    const cached = await this.cacheGet<any[]>('footer');
    if (cached) return cached;

    const sections = await this.prisma.footerSection.findMany({
      orderBy: { sortOrder: 'asc' },
      include: { links: { orderBy: { sortOrder: 'asc' } } },
    });
    await this.cacheSet('footer', sections);
    return sections;
  }

  async createFooterSection(data: { title: string; sortOrder?: number; links?: { label: string; href: string; sortOrder?: number }[] }) {
    const section = await this.prisma.footerSection.create({
      data: {
        title: data.title,
        sortOrder: data.sortOrder || 0,
        links: data.links ? { create: data.links } : undefined,
      },
      include: { links: true },
    });
    await this.cacheInvalidate('footer');
    return section;
  }

  async updateFooterSection(id: string, data: { title?: string; sortOrder?: number }) {
    const section = await this.prisma.footerSection.update({ where: { id }, data });
    await this.cacheInvalidate('footer');
    return section;
  }

  async deleteFooterSection(id: string) {
    await this.prisma.footerSection.delete({ where: { id } });
    await this.cacheInvalidate('footer');
    return { success: true };
  }

  async addFooterLink(sectionId: string, data: { label: string; href: string; sortOrder?: number }) {
    const link = await this.prisma.footerLink.create({
      data: { ...data, sectionId },
    });
    await this.cacheInvalidate('footer');
    return link;
  }

  async updateFooterLink(id: string, data: { label?: string; href?: string; sortOrder?: number }) {
    const link = await this.prisma.footerLink.update({ where: { id }, data });
    await this.cacheInvalidate('footer');
    return link;
  }

  async deleteFooterLink(id: string) {
    await this.prisma.footerLink.delete({ where: { id } });
    await this.cacheInvalidate('footer');
    return { success: true };
  }

  // ─── Static Pages ──────────────────────────────────────────

  async getPage(slug: string) {
    const cached = await this.cacheGet<any>(`page:${slug}`);
    if (cached) return cached;

    const page = await this.prisma.staticPage.findUnique({ where: { slug } });
    if (page && page.isPublished) await this.cacheSet(`page:${slug}`, page);
    return page;
  }

  async getAllPages() {
    return this.prisma.staticPage.findMany({ orderBy: { updatedAt: 'desc' } });
  }

  async createPage(data: { slug: string; title: string; content: string; metaDescription?: string; isPublished?: boolean }) {
    const page = await this.prisma.staticPage.create({ data });
    await this.cacheInvalidate('page:');
    return page;
  }

  async updatePage(slug: string, data: any) {
    const page = await this.prisma.staticPage.update({ where: { slug }, data });
    await this.cacheInvalidate('page:', `page:${slug}`);
    return page;
  }

  async deletePage(slug: string) {
    await this.prisma.staticPage.delete({ where: { slug } });
    await this.cacheInvalidate('page:', `page:${slug}`);
    return { success: true };
  }

  // ─── Blog ──────────────────────────────────────────────────

  async getBlogCategories() {
    const cached = await this.cacheGet<any[]>('blog:categories');
    if (cached) return cached;

    const categories = await this.prisma.blogCategory.findMany({ orderBy: { name: 'asc' } });
    await this.cacheSet('blog:categories', categories);
    return categories;
  }

  async createBlogCategory(data: { name: string; slug: string }) {
    const category = await this.prisma.blogCategory.create({ data });
    await this.cacheInvalidate('blog:categories');
    return category;
  }

  async deleteBlogCategory(id: string) {
    await this.prisma.blogCategory.delete({ where: { id } });
    await this.cacheInvalidate('blog:categories');
    return { success: true };
  }

  async getBlogPosts(page = 1, limit = 10, categoryId?: string) {
    const where: any = { isPublished: true };
    if (categoryId) where.categoryId = categoryId;

    const [posts, total] = await Promise.all([
      this.prisma.blogPost.findMany({
        where,
        include: { category: true },
        orderBy: { publishedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.blogPost.count({ where }),
    ]);
    return { posts, total, page, totalPages: Math.ceil(total / limit) };
  }

  async getAllBlogPosts() {
    return this.prisma.blogPost.findMany({ include: { category: true }, orderBy: { createdAt: 'desc' } });
  }

  async getBlogPost(slug: string) {
    const cached = await this.cacheGet<any>(`blog:${slug}`);
    if (cached) return cached;

    const post = await this.prisma.blogPost.findUnique({ where: { slug }, include: { category: true } });
    if (post && post.isPublished) await this.cacheSet(`blog:${slug}`, post);
    return post;
  }

  async createBlogPost(data: { title: string; slug: string; excerpt?: string; content: string; categoryId?: string; coverImageUrl?: string; isPublished?: boolean }) {
    const post = await this.prisma.blogPost.create({
      data: {
        ...data,
        publishedAt: data.isPublished ? new Date() : null,
      },
      include: { category: true },
    });
    await this.cacheInvalidate('blog:');
    return post;
  }

  async updateBlogPost(id: string, data: any) {
    if (data.isPublished !== undefined) {
      data.publishedAt = data.isPublished ? new Date() : null;
    }
    const post = await this.prisma.blogPost.update({ where: { id }, data, include: { category: true } });
    await this.cacheInvalidate('blog:');
    return post;
  }

  async deleteBlogPost(id: string) {
    await this.prisma.blogPost.delete({ where: { id } });
    await this.cacheInvalidate('blog:');
    return { success: true };
  }

  // ─── FAQ ───────────────────────────────────────────────────

  async getFaq(category?: string) {
    const cacheKey = category ? `faq:${category}` : 'faq:all';
    const cached = await this.cacheGet<any[]>(cacheKey);
    if (cached) return cached;

    const where: any = { isActive: true };
    if (category) where.category = category;

    const items = await this.prisma.fAQItem.findMany({ where, orderBy: { sortOrder: 'asc' } });
    await this.cacheSet(cacheKey, items);
    return items;
  }

  async getAllFaq() {
    return this.prisma.fAQItem.findMany({ orderBy: { sortOrder: 'asc' } });
  }

  async createFaq(data: { question: string; answer: string; category?: string; sortOrder?: number }) {
    const item = await this.prisma.fAQItem.create({ data });
    await this.cacheInvalidate('faq:');
    return item;
  }

  async updateFaq(id: string, data: any) {
    const item = await this.prisma.fAQItem.update({ where: { id }, data });
    await this.cacheInvalidate('faq:');
    return item;
  }

  async deleteFaq(id: string) {
    await this.prisma.fAQItem.delete({ where: { id } });
    await this.cacheInvalidate('faq:');
    return { success: true };
  }
}

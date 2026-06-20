import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { CmsService } from './cms.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import {
  UpdateSiteSettingDto, UpdateHeroDto, CreateFeatureDto, UpdateFeatureDto,
  CreateStepDto, UpdateStepDto, CreateTestimonialDto, UpdateTestimonialDto,
  UpdateCtaDto, CreateFooterSectionDto, UpdateFooterSectionDto,
  CreateFooterLinkDto, UpdateFooterLinkDto,
  CreateStaticPageDto, UpdateStaticPageDto,
  CreateBlogCategoryDto, CreateBlogPostDto, UpdateBlogPostDto,
  CreateFaqDto, UpdateFaqDto,
} from './dto/cms.dto';

@ApiTags('CMS Admin')
@Controller('cms/admin')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('ADMIN', 'SUPER_ADMIN')
@ApiBearerAuth()
export class CmsAdminController {
  constructor(private cms: CmsService) {}

  // ─── Settings ──────────────────────────────────────────────

  @Get('settings') @ApiOperation({ summary: 'Get all settings (admin)' })
  async getSettings(@Query('group') group?: string) { return this.cms.getSettings(group); }

  @Patch('settings') @ApiOperation({ summary: 'Update settings' })
  async updateSettings(@Body() body: UpdateSiteSettingDto[]) { return this.cms.updateSettings(body); }

  // ─── Hero ──────────────────────────────────────────────────

  @Get('hero') @ApiOperation({ summary: 'Get hero (admin)' })
  async getHero() { return this.cms.getHero(); }

  @Patch('hero') @ApiOperation({ summary: 'Update hero' })
  async updateHero(@Body() body: UpdateHeroDto) { return this.cms.updateHero(body); }

  // ─── Features ──────────────────────────────────────────────

  @Get('features') @ApiOperation({ summary: 'Get all features (admin)' })
  async getFeatures() { return this.cms.getAllFeatures(); }

  @Post('features') @ApiOperation({ summary: 'Create feature' })
  async createFeature(@Body() body: CreateFeatureDto) { return this.cms.createFeature(body); }

  @Patch('features/:id') @ApiOperation({ summary: 'Update feature' })
  async updateFeature(@Param('id') id: string, @Body() body: UpdateFeatureDto) { return this.cms.updateFeature(id, body); }

  @Delete('features/:id') @ApiOperation({ summary: 'Delete feature' })
  async deleteFeature(@Param('id') id: string) { return this.cms.deleteFeature(id); }

  // ─── Steps ─────────────────────────────────────────────────

  @Get('steps') @ApiOperation({ summary: 'Get all steps (admin)' })
  async getSteps() { return this.cms.getAllSteps(); }

  @Post('steps') @ApiOperation({ summary: 'Create step' })
  async createStep(@Body() body: CreateStepDto) { return this.cms.createStep(body); }

  @Patch('steps/:id') @ApiOperation({ summary: 'Update step' })
  async updateStep(@Param('id') id: string, @Body() body: UpdateStepDto) { return this.cms.updateStep(id, body); }

  @Delete('steps/:id') @ApiOperation({ summary: 'Delete step' })
  async deleteStep(@Param('id') id: string) { return this.cms.deleteStep(id); }

  // ─── Testimonials ──────────────────────────────────────────

  @Get('testimonials') @ApiOperation({ summary: 'Get all testimonials (admin)' })
  async getTestimonials() { return this.cms.getAllTestimonials(); }

  @Post('testimonials') @ApiOperation({ summary: 'Create testimonial' })
  async createTestimonial(@Body() body: CreateTestimonialDto) { return this.cms.createTestimonial(body); }

  @Patch('testimonials/:id') @ApiOperation({ summary: 'Update testimonial' })
  async updateTestimonial(@Param('id') id: string, @Body() body: UpdateTestimonialDto) { return this.cms.updateTestimonial(id, body); }

  @Delete('testimonials/:id') @ApiOperation({ summary: 'Delete testimonial' })
  async deleteTestimonial(@Param('id') id: string) { return this.cms.deleteTestimonial(id); }

  // ─── CTA ───────────────────────────────────────────────────

  @Get('cta') @ApiOperation({ summary: 'Get CTA (admin)' })
  async getCta() { return this.cms.getCta(); }

  @Patch('cta') @ApiOperation({ summary: 'Update CTA' })
  async updateCta(@Body() body: UpdateCtaDto) { return this.cms.updateCta(body); }

  // ─── Footer ────────────────────────────────────────────────

  @Get('footer') @ApiOperation({ summary: 'Get footer sections (admin)' })
  async getFooter() { return this.cms.getFooter(); }

  @Post('footer/sections') @ApiOperation({ summary: 'Create footer section' })
  async createFooterSection(@Body() body: CreateFooterSectionDto) { return this.cms.createFooterSection(body); }

  @Patch('footer/sections/:id') @ApiOperation({ summary: 'Update footer section' })
  async updateFooterSection(@Param('id') id: string, @Body() body: UpdateFooterSectionDto) { return this.cms.updateFooterSection(id, body); }

  @Delete('footer/sections/:id') @ApiOperation({ summary: 'Delete footer section' })
  async deleteFooterSection(@Param('id') id: string) { return this.cms.deleteFooterSection(id); }

  @Post('footer/sections/:id/links') @ApiOperation({ summary: 'Add footer link' })
  async addFooterLink(@Param('id') id: string, @Body() body: CreateFooterLinkDto) { return this.cms.addFooterLink(id, body); }

  @Patch('footer/links/:id') @ApiOperation({ summary: 'Update footer link' })
  async updateFooterLink(@Param('id') id: string, @Body() body: UpdateFooterLinkDto) { return this.cms.updateFooterLink(id, body); }

  @Delete('footer/links/:id') @ApiOperation({ summary: 'Delete footer link' })
  async deleteFooterLink(@Param('id') id: string) { return this.cms.deleteFooterLink(id); }

  // ─── Static Pages ──────────────────────────────────────────

  @Get('pages') @ApiOperation({ summary: 'Get all pages (admin)' })
  async getPages() { return this.cms.getAllPages(); }

  @Post('pages') @ApiOperation({ summary: 'Create page' })
  async createPage(@Body() body: CreateStaticPageDto) { return this.cms.createPage(body); }

  @Patch('pages/:slug') @ApiOperation({ summary: 'Update page' })
  async updatePage(@Param('slug') slug: string, @Body() body: UpdateStaticPageDto) { return this.cms.updatePage(slug, body); }

  @Delete('pages/:slug') @ApiOperation({ summary: 'Delete page' })
  async deletePage(@Param('slug') slug: string) { return this.cms.deletePage(slug); }

  // ─── Blog ──────────────────────────────────────────────────

  @Get('blog') @ApiOperation({ summary: 'Get all blog posts (admin)' })
  async getBlogPosts() { return this.cms.getAllBlogPosts(); }

  @Get('blog/categories') @ApiOperation({ summary: 'Get blog categories (admin)' })
  async getBlogCategories() { return this.cms.getBlogCategories(); }

  @Post('blog/categories') @ApiOperation({ summary: 'Create blog category' })
  async createBlogCategory(@Body() body: CreateBlogCategoryDto) { return this.cms.createBlogCategory(body); }

  @Delete('blog/categories/:id') @ApiOperation({ summary: 'Delete blog category' })
  async deleteBlogCategory(@Param('id') id: string) { return this.cms.deleteBlogCategory(id); }

  @Post('blog') @ApiOperation({ summary: 'Create blog post' })
  async createBlogPost(@Body() body: CreateBlogPostDto) { return this.cms.createBlogPost(body); }

  @Patch('blog/:id') @ApiOperation({ summary: 'Update blog post' })
  async updateBlogPost(@Param('id') id: string, @Body() body: UpdateBlogPostDto) { return this.cms.updateBlogPost(id, body); }

  @Delete('blog/:id') @ApiOperation({ summary: 'Delete blog post' })
  async deleteBlogPost(@Param('id') id: string) { return this.cms.deleteBlogPost(id); }

  // ─── FAQ ───────────────────────────────────────────────────

  @Get('faq') @ApiOperation({ summary: 'Get all FAQ items (admin)' })
  async getFaq() { return this.cms.getAllFaq(); }

  @Post('faq') @ApiOperation({ summary: 'Create FAQ item' })
  async createFaq(@Body() body: CreateFaqDto) { return this.cms.createFaq(body); }

  @Patch('faq/:id') @ApiOperation({ summary: 'Update FAQ item' })
  async updateFaq(@Param('id') id: string, @Body() body: UpdateFaqDto) { return this.cms.updateFaq(id, body); }

  @Delete('faq/:id') @ApiOperation({ summary: 'Delete FAQ item' })
  async deleteFaq(@Param('id') id: string) { return this.cms.deleteFaq(id); }
}

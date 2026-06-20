import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { CmsService } from './cms.service';

@ApiTags('CMS')
@Controller('cms')
export class CmsController {
  constructor(private cms: CmsService) {}

  @Get('settings') @ApiOperation({ summary: 'Get all site settings' })
  async getSettings(@Query('group') group?: string) { return this.cms.getSettings(group); }

  @Get('settings/:key') @ApiOperation({ summary: 'Get a setting by key' })
  async getSetting(@Param('key') key: string) { return this.cms.getSetting(key); }

  @Get('hero') @ApiOperation({ summary: 'Get landing hero' })
  async getHero() { return this.cms.getHero(); }

  @Get('features') @ApiOperation({ summary: 'Get landing features' })
  async getFeatures() { return this.cms.getFeatures(); }

  @Get('steps') @ApiOperation({ summary: 'Get landing steps' })
  async getSteps() { return this.cms.getSteps(); }

  @Get('testimonials') @ApiOperation({ summary: 'Get testimonials' })
  async getTestimonials() { return this.cms.getTestimonials(); }

  @Get('cta') @ApiOperation({ summary: 'Get landing CTA' })
  async getCta() { return this.cms.getCta(); }

  @Get('footer') @ApiOperation({ summary: 'Get footer sections' })
  async getFooter() { return this.cms.getFooter(); }

  @Get('pages/:slug') @ApiOperation({ summary: 'Get static page by slug' })
  async getPage(@Param('slug') slug: string) { return this.cms.getPage(slug); }

  @Get('blog') @ApiOperation({ summary: 'Get blog posts' })
  async getBlogPosts(@Query('page') page?: number, @Query('limit') limit?: number, @Query('categoryId') categoryId?: string) {
    return this.cms.getBlogPosts(page || 1, limit || 10, categoryId);
  }

  @Get('blog/categories') @ApiOperation({ summary: 'Get blog categories' })
  async getBlogCategories() { return this.cms.getBlogCategories(); }

  @Get('blog/:slug') @ApiOperation({ summary: 'Get blog post by slug' })
  async getBlogPost(@Param('slug') slug: string) { return this.cms.getBlogPost(slug); }

  @Get('faq') @ApiOperation({ summary: 'Get FAQ items' })
  async getFaq(@Query('category') category?: string) { return this.cms.getFaq(category); }
}

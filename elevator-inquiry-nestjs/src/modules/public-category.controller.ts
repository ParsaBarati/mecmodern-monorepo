import { Controller, Get, Param, Query } from '@nestjs/common';
import { DynamicCategoryService } from './dynamic-category/dynamic-category.service';

@Controller('api/categories')
export class PublicCategoryController {
  constructor(private readonly categoryService: DynamicCategoryService) {}

  @Get()
  async getAllCategories() {
    return this.categoryService.findAllCategories();
  }

  @Get('by-section/:section')
  async getCategoryBySection(@Param('section') section: string) {
    return this.categoryService.findCategoryByDisplaySection(section);
  }

  @Get('by-section/:section/rows')
  async getCategoryRowsBySection(@Param('section') section: string) {
    const category = await this.categoryService.findCategoryByDisplaySection(section);
    if (!category) {
      return { error: 'Category not found for this section' };
    }
    return this.categoryService.findRowsByCategory(category.id);
  }

  @Get(':id')
  async getCategoryById(@Param('id') id: string) {
    return this.categoryService.findCategoryById(parseInt(id));
  }

  @Get('name/:name')
  async getCategoryByName(@Param('name') name: string) {
    return this.categoryService.findCategoryByName(name);
  }

  @Get(':id/rows')
  async getCategoryRows(@Param('id') id: string) {
    return this.categoryService.findRowsByCategory(parseInt(id));
  }

  @Get('name/:name/rows')
  async getCategoryRowsByName(@Param('name') name: string) {
    const category = await this.categoryService.findCategoryByName(name);
    if (!category) {
      return { error: 'Category not found' };
    }
    return this.categoryService.findRowsByCategory(category.id);
  }
}


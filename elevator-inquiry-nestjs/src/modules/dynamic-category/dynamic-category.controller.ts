import { Controller, Get, Post, Put, Delete, Param, Body, Res, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { DynamicCategoryService } from './dynamic-category.service';
import { Category } from '../../entities/category.entity';
import { CleanupCategoriesService } from '../cleanup-categories.service';
import { DataSyncService } from '../data-sync.service';

@Controller('admin/categories')
export class DynamicCategoryController {
  constructor(
    private readonly categoryService: DynamicCategoryService,
    private readonly cleanupService: CleanupCategoriesService,
    private readonly dataSyncService: DataSyncService,
  ) {}

  @Get()
  async findAll(): Promise<Category[]> {
    return this.categoryService.findAllCategories();
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Category> {
    return this.categoryService.findCategoryById(parseInt(id));
  }

  @Post()
  async create(@Body() categoryData: Partial<Category>): Promise<Category> {
    return this.categoryService.createCategory(categoryData);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() categoryData: Partial<Category>): Promise<Category> {
    return this.categoryService.updateCategory(parseInt(id), categoryData);
  }

  @Delete(':id')
  async delete(@Param('id') id: string): Promise<void> {
    return this.categoryService.deleteCategory(parseInt(id));
  }

  @Get(':id/rows')
  async findRows(@Param('id') id: string) {
    return this.categoryService.findRowsByCategory(parseInt(id));
  }

  @Post(':id/rows')
  async createRow(@Param('id') id: string, @Body() rowData: Record<string, any>) {
    return this.categoryService.createRow(parseInt(id), rowData);
  }

  @Get(':id/export')
  async exportExcel(@Param('id') id: string, @Res() res: Response) {
    const workbook = await this.categoryService.exportToExcel(parseInt(id));
    
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="category-${id}.xlsx"`);
    
    await workbook.xlsx.write(res);
    res.end();
  }

  @Post(':id/import')
  @UseInterceptors(FileInterceptor('file'))
  async importExcel(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const importedCount = await this.categoryService.importFromExcel(parseInt(id), file.buffer);
    return { message: `Successfully imported ${importedCount} rows` };
  }

  @Post('cleanup-duplicates')
  async cleanupDuplicates() {
    await this.cleanupService.cleanupDuplicates();
    return { message: 'Duplicate categories removed successfully' };
  }

  @Get('by-name/:name/export')
  async exportByName(@Param('name') name: string, @Res() res: Response) {
    const category = await this.categoryService.findCategoryByName(name);
    if (!category) {
      res.status(404).json({ message: 'Category not found' });
      return;
    }

    const workbook = await this.categoryService.exportToExcel(category.id);
    
    // Use category ID instead of name to avoid Persian characters in header
    const filename = `category-${category.id}-${new Date().toISOString().split('T')[0]}.xlsx`;
    
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    await workbook.xlsx.write(res);
    res.end();
  }

  @Post('by-name/:name/import')
  @UseInterceptors(FileInterceptor('file'))
  async importByName(
    @Param('name') name: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const category = await this.categoryService.findCategoryByName(name);
    if (!category) {
      return { error: 'Category not found' };
    }

    const importedCount = await this.categoryService.importFromExcel(category.id, file.buffer);
    return { message: `Successfully imported ${importedCount} rows` };
  }

  @Post('sync-data')
  async syncData() {
    await this.dataSyncService.syncAllData();
    return { message: 'Data synchronized successfully' };
  }

  @Put(':categoryId/rows/:rowId')
  async updateRow(
    @Param('categoryId') categoryId: number,
    @Param('rowId') rowId: number,
    @Body() body: { 
      data: Record<string, any>;
      defaultPriority?: number | null;
      defaultModel?: string | null;
    },
  ) {
    return this.categoryService.updateRow(
      rowId, 
      body.data,
      body.defaultPriority,
      body.defaultModel
    );
  }

  @Delete(':categoryId/rows/:rowId')
  async deleteRow(
    @Param('categoryId') categoryId: number,
    @Param('rowId') rowId: number,
  ) {
    await this.categoryService.deleteRow(rowId);
    return { message: 'Row deleted successfully' };
  }

  @Delete(':categoryId/rows')
  async deleteAllRows(
    @Param('categoryId') categoryId: number,
  ) {
    await this.categoryService.deleteAllRowsByCategory(categoryId);
    return { message: 'All rows deleted successfully' };
  }
}

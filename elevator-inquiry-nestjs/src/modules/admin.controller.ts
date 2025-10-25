import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, UseInterceptors, UploadedFile, Res } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { Inquiry } from '../entities/inquiry.entity';
import { Category } from '../entities/category.entity';
import { DynamicCategoryService } from './dynamic-category/dynamic-category.service';

@Controller('api/admin')
@UseGuards(JwtAuthGuard)
export class AdminController {
  constructor(
    private adminService: AdminService,
    private categoryService: DynamicCategoryService,
  ) {}

  @Get('dashboard')
  async getDashboardStats() {
    return this.adminService.getDashboardStats();
  }

  // Inquiry endpoints
  @Get('inquiries')
  async getAllInquiries() {
    const inquiries = await this.adminService.findAllInquiries();
    return {
      success: true,
      data: { inquiries, pagination: {} }
    };
  }

  @Get('inquiries/:id')
  async getInquiry(@Param('id') id: number) {
    return this.adminService.findInquiryById(id);
  }

  @Put('inquiries/:id')
  async updateInquiry(@Param('id') id: number, @Body() inquiryData: Partial<Inquiry>) {
    return this.adminService.updateInquiry(id, inquiryData);
  }

  @Delete('inquiries/:id')
  async deleteInquiry(@Param('id') id: number) {
    await this.adminService.deleteInquiry(id);
    return { message: 'Inquiry deleted successfully' };
  }

  // User endpoints
  @Get('users')
  async getAllUsers() {
    const users = await this.adminService.findAllUsers();
    return {
      success: true,
      data: users
    };
  }

  @Get('users/:id')
  async getUser(@Param('id') id: number) {
    const user = await this.adminService.findUserById(id);
    return {
      success: true,
      data: user
    };
  }

  @Post('users')
  async createUser(@Body() userData: any) {
    const user = await this.adminService.createUser(userData);
    return {
      success: true,
      data: user,
      message: 'User created successfully'
    };
  }

  @Put('users/:id')
  async updateUser(@Param('id') id: number, @Body() userData: any) {
    const user = await this.adminService.updateUser(id, userData);
    return {
      success: true,
      data: user,
      message: 'User updated successfully'
    };
  }

  @Put('users/:id/toggle-status')
  async toggleUserStatus(@Param('id') id: number) {
    const user = await this.adminService.toggleUserStatus(id);
    return {
      success: true,
      data: user,
      message: 'User status updated successfully'
    };
  }

  // Dynamic Categories endpoints
  @Get('categories')
  async getAllCategories() {
    return this.categoryService.findAllCategories();
  }

  @Post('categories')
  async createCategory(@Body() categoryData: Partial<Category>) {
    return this.categoryService.createCategory(categoryData);
  }

  @Get('categories/:id')
  async getCategory(@Param('id') id: number) {
    return this.categoryService.findCategoryById(id);
  }

  @Put('categories/:id')
  async updateCategory(@Param('id') id: number, @Body() categoryData: Partial<Category>) {
    return this.categoryService.updateCategory(id, categoryData);
  }

  @Delete('categories/:id')
  async deleteCategory(@Param('id') id: number) {
    await this.categoryService.deleteCategory(id);
    return { message: 'Category deleted successfully' };
  }

  @Get('categories/:id/rows')
  async getCategoryRows(@Param('id') id: number) {
    return this.categoryService.findRowsByCategory(id);
  }

  @Post('categories/:id/rows')
  async createCategoryRow(@Param('id') id: number, @Body() rowData: Record<string, any>) {
    return this.categoryService.createRow(id, rowData);
  }

  @Get('categories/:id/export')
  async exportCategoryExcel(@Param('id') id: number, @Res() res: Response) {
    const workbook = await this.categoryService.exportToExcel(id);
    
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="category-${id}.xlsx"`);
    
    await workbook.xlsx.write(res);
    res.end();
  }

  @Post('categories/:id/import')
  @UseInterceptors(FileInterceptor('file'))
  async importCategoryExcel(
    @Param('id') id: number,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const importedCount = await this.categoryService.importFromExcel(id, file.buffer);
    return { message: `Successfully imported ${importedCount} rows` };
  }
}

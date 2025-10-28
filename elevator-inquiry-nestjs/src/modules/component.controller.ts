import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Query } from '@nestjs/common';
import { ComponentService } from './component.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { Component } from '../entities/component.entity';

@Controller('api/admin/components')
@UseGuards(JwtAuthGuard)
export class ComponentController {
  constructor(private componentService: ComponentService) {}

  @Get()
  async getAll(@Query('sourceType') sourceType?: string, @Query('usageType') usageType?: string) {
    if (sourceType) {
      return {
        success: true,
        data: await this.componentService.findBySourceType(sourceType)
      };
    }
    
    if (usageType) {
      return {
        success: true,
        data: await this.componentService.findByUsageType(usageType)
      };
    }

    return {
      success: true,
      data: await this.componentService.findAll()
    };
  }

  @Get('display')
  async getDisplayComponents() {
    return {
      success: true,
      data: await this.componentService.findDisplayComponents()
    };
  }

  @Get('formula')
  async getFormulaComponents() {
    return {
      success: true,
      data: await this.componentService.findFormulaComponents()
    };
  }

  @Get(':id')
  async getById(@Param('id') id: number) {
    const component = await this.componentService.findById(id);
    return {
      success: true,
      data: component
    };
  }

  @Post()
  async create(@Body() componentData: Partial<Component>) {
    const component = await this.componentService.create(componentData);
    return {
      success: true,
      data: component,
      message: 'مولفه با موفقیت ایجاد شد'
    };
  }

  @Put(':id')
  async update(@Param('id') id: number, @Body() componentData: Partial<Component>) {
    const component = await this.componentService.update(id, componentData);
    return {
      success: true,
      data: component,
      message: 'مولفه با موفقیت به‌روزرسانی شد'
    };
  }

  @Delete(':id')
  async delete(@Param('id') id: number) {
    await this.componentService.delete(id);
    return {
      success: true,
      message: 'مولفه با موفقیت حذف شد'
    };
  }
}


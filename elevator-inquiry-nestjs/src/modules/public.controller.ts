import { Controller, Get, Post, Body } from '@nestjs/common';
import { PublicService } from './public.service';

@Controller('api')
export class PublicController {
  constructor(private publicService: PublicService) {}

  @Get('health')
  getHealth() {
    return {
      status: 'OK',
      message: 'Elevator Inquiry API is running',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
    };
  }

  @Get('catalog')
  async getCatalog() {
    return {
      success: true,
      data: await this.publicService.getCatalog(),
      timestamp: new Date().toISOString(),
    };
  }

  @Post('inquiry')
  async submitInquiry(@Body() inquiryData: any) {
    try {
      const inquiry = await this.publicService.submitInquiry(inquiryData);
      
      return {
        success: true,
        inquiry_id: inquiry.id,
        message: 'استعلام شما با موفقیت ثبت شد',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      return {
        success: false,
        error: 'Failed to process inquiry',
        message: error.message,
      };
    }
  }
}

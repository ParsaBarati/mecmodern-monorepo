import { Controller, Get, Post, Put, Body, Param, Headers, UnauthorizedException, HttpException, HttpStatus } from '@nestjs/common';
import { InquiryService } from './inquiry.service';
import { AuthService } from '../auth/auth.service';

@Controller('api/inquiries')
export class InquiryController {
  constructor(
    private inquiryService: InquiryService,
    private authService: AuthService,
  ) {}

  private async getUserFromToken(authorization: string) {
    if (!authorization) {
      throw new UnauthorizedException('No token provided');
    }

    const token = authorization.replace('Bearer ', '');
    const user = await this.authService.verifyToken(token);

    if (!user) {
      throw new UnauthorizedException('Invalid token');
    }

    return user;
  }

  @Post('create')
  async create(@Headers('authorization') authorization: string, @Body() body: any) {
    try {
      const user = await this.getUserFromToken(authorization);
      const inquiry = await this.inquiryService.create(user.id, body);
      return { success: true, inquiry };
    } catch (error) {
      throw new HttpException(
        { success: false, message: error.message },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Get('my-inquiries')
  async myInquiries(@Headers('authorization') authorization: string) {
    try {
      const user = await this.getUserFromToken(authorization);
      const inquiries = await this.inquiryService.findByUser(user.id);
      return { success: true, inquiries };
    } catch (error) {
      throw new HttpException(
        { success: false, message: error.message },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Get('all')
  async all() {
    try {
      // TODO: Add admin authentication
      const inquiries = await this.inquiryService.findAll();
      console.log(`✅ Found ${inquiries.length} inquiries for admin`);
      return { 
        success: true, 
        data: { 
          inquiries,
          pagination: {
            total: inquiries.length,
            page: 1,
            limit: 100
          }
        } 
      };
    } catch (error) {
      console.error('❌ Error fetching all inquiries:', error);
      throw new HttpException(
        { success: false, message: error.message },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Get(':id')
  async getOne(@Param('id') id: number) {
    try {
      // TODO: Add admin authentication or user ownership check
      const inquiry = await this.inquiryService.findOne(id);
      if (!inquiry) {
        throw new Error('Inquiry not found');
      }
      return { success: true, inquiry };
    } catch (error) {
      throw new HttpException(
        { success: false, message: error.message },
        HttpStatus.NOT_FOUND,
      );
    }
  }

  @Put(':id/status')
  async updateStatus(
    @Param('id') id: number,
    @Body() body: { status: string; adminNote?: string },
  ) {
    try {
      // TODO: Add admin authentication
      const inquiry = await this.inquiryService.updateStatus(id, body.status, body.adminNote);
      return { success: true, inquiry };
    } catch (error) {
      throw new HttpException(
        { success: false, message: error.message },
        HttpStatus.BAD_REQUEST,
      );
    }
  }
}


import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { Motor } from '../entities/motor.entity';
import { Sheave } from '../entities/sheave.entity';
import { Rope } from '../entities/rope.entity';
import { Liner } from '../entities/liner.entity';
import { Switch } from '../entities/switch.entity';
import { Drive } from '../entities/drive.entity';
import { Inquiry } from '../entities/inquiry.entity';

@Controller('admin')
@UseGuards(JwtAuthGuard)
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('dashboard')
  async getDashboardStats() {
    return this.adminService.getDashboardStats();
  }

  // Motor endpoints
  @Get('motors')
  async getAllMotors() {
    return this.adminService.findAllMotors();
  }

  @Post('motors')
  async createMotor(@Body() motorData: Partial<Motor>) {
    return this.adminService.createMotor(motorData);
  }

  @Get('motors/:id')
  async getMotor(@Param('id') id: number) {
    return this.adminService.findMotorById(id);
  }

  @Put('motors/:id')
  async updateMotor(@Param('id') id: number, @Body() motorData: Partial<Motor>) {
    return this.adminService.updateMotor(id, motorData);
  }

  @Delete('motors/:id')
  async deleteMotor(@Param('id') id: number) {
    await this.adminService.deleteMotor(id);
    return { message: 'Motor deleted successfully' };
  }

  // Sheave endpoints
  @Get('sheaves')
  async getAllSheaves() {
    return this.adminService.findAllSheaves();
  }

  @Post('sheaves')
  async createSheave(@Body() sheaveData: Partial<Sheave>) {
    return this.adminService.createSheave(sheaveData);
  }

  @Get('sheaves/:id')
  async getSheave(@Param('id') id: number) {
    return this.adminService.findSheaveById(id);
  }

  @Put('sheaves/:id')
  async updateSheave(@Param('id') id: number, @Body() sheaveData: Partial<Sheave>) {
    return this.adminService.updateSheave(id, sheaveData);
  }

  @Delete('sheaves/:id')
  async deleteSheave(@Param('id') id: number) {
    await this.adminService.deleteSheave(id);
    return { message: 'Sheave deleted successfully' };
  }

  // Rope endpoints
  @Get('ropes')
  async getAllRopes() {
    return this.adminService.findAllRopes();
  }

  @Post('ropes')
  async createRope(@Body() ropeData: Partial<Rope>) {
    return this.adminService.createRope(ropeData);
  }

  @Get('ropes/:id')
  async getRope(@Param('id') id: number) {
    return this.adminService.findRopeById(id);
  }

  @Put('ropes/:id')
  async updateRope(@Param('id') id: number, @Body() ropeData: Partial<Rope>) {
    return this.adminService.updateRope(id, ropeData);
  }

  @Delete('ropes/:id')
  async deleteRope(@Param('id') id: number) {
    await this.adminService.deleteRope(id);
    return { message: 'Rope deleted successfully' };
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

  // Liner endpoints
  @Get('liners')
  async getAllLiners() {
    return this.adminService.findAllLiners();
  }

  @Post('liners')
  async createLiner(@Body() linerData: Partial<Liner>) {
    return this.adminService.createLiner(linerData);
  }

  @Get('liners/:id')
  async getLiner(@Param('id') id: number) {
    return this.adminService.findLinerById(id);
  }

  @Put('liners/:id')
  async updateLiner(@Param('id') id: number, @Body() linerData: Partial<Liner>) {
    return this.adminService.updateLiner(id, linerData);
  }

  @Delete('liners/:id')
  async deleteLiner(@Param('id') id: number) {
    await this.adminService.deleteLiner(id);
    return { message: 'Liner deleted successfully' };
  }

  // Switch endpoints
  @Get('switches')
  async getAllSwitches() {
    return this.adminService.findAllSwitches();
  }

  @Post('switches')
  async createSwitch(@Body() switchData: Partial<Switch>) {
    return this.adminService.createSwitch(switchData);
  }

  @Get('switches/:id')
  async getSwitch(@Param('id') id: number) {
    return this.adminService.findSwitchById(id);
  }

  @Put('switches/:id')
  async updateSwitch(@Param('id') id: number, @Body() switchData: Partial<Switch>) {
    return this.adminService.updateSwitch(id, switchData);
  }

  @Delete('switches/:id')
  async deleteSwitch(@Param('id') id: number) {
    await this.adminService.deleteSwitch(id);
    return { message: 'Switch deleted successfully' };
  }

  // Drive endpoints
  @Get('drives')
  async getAllDrives() {
    return this.adminService.findAllDrives();
  }

  @Post('drives')
  async createDrive(@Body() driveData: Partial<Drive>) {
    return this.adminService.createDrive(driveData);
  }

  @Get('drives/:id')
  async getDrive(@Param('id') id: number) {
    return this.adminService.findDriveById(id);
  }

  @Put('drives/:id')
  async updateDrive(@Param('id') id: number, @Body() driveData: Partial<Drive>) {
    return this.adminService.updateDrive(id, driveData);
  }

  @Delete('drives/:id')
  async deleteDrive(@Param('id') id: number) {
    await this.adminService.deleteDrive(id);
    return { message: 'Drive deleted successfully' };
  }
}

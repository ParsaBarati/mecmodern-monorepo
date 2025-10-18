import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Motor } from '../entities/motor.entity';
import { Sheave } from '../entities/sheave.entity';
import { Rope } from '../entities/rope.entity';
import { Liner } from '../entities/liner.entity';
import { Switch } from '../entities/switch.entity';
import { Drive } from '../entities/drive.entity';

@Injectable()
export class SeedService {
  constructor(
    @InjectRepository(Motor)
    private motorRepository: Repository<Motor>,
    @InjectRepository(Sheave)
    private sheaveRepository: Repository<Sheave>,
    @InjectRepository(Rope)
    private ropeRepository: Repository<Rope>,
    @InjectRepository(Liner)
    private linerRepository: Repository<Liner>,
    @InjectRepository(Switch)
    private switchRepository: Repository<Switch>,
    @InjectRepository(Drive)
    private driveRepository: Repository<Drive>,
  ) {}

  async seedDatabase() {
    console.log('🌱 Starting database seeding...');

    try {
      // Check if data already exists
      const motorCount = await this.motorRepository.count();
      if (motorCount > 0) {
        console.log('✅ Database already seeded, skipping...');
        return;
      }

      // Seed Motors
      const motors = [
        {
          brand: 'ThyssenKrupp',
          model: 'TK-1000',
          system: 'geared',
          country: 'Germany',
          ratioAllowed: '1:1',
          speedMin: 0.5,
          speedMax: 1.0,
          ratedLoadMin: 630,
          ratedLoadMax: 1000,
          totalRiseMin: 10,
          totalRiseMax: 30,
          sheaveDiaMinMm: 400,
          sheaveDiaMaxMm: 600,
          ropeCountMin: 4,
          ropeCountMax: 6,
          driveCompat: '3VF',
          powerKw: 7.5,
          price: 15000000,
          currency: 'IRT',
          stock: 10,
          isActive: true,
        },
        {
          brand: 'Mitsubishi',
          model: 'MEL-2000',
          system: 'gearless',
          country: 'Japan',
          ratioAllowed: '1:1',
          speedMin: 1.0,
          speedMax: 2.5,
          ratedLoadMin: 1000,
          ratedLoadMax: 1600,
          totalRiseMin: 20,
          totalRiseMax: 50,
          sheaveDiaMinMm: 600,
          sheaveDiaMaxMm: 800,
          ropeCountMin: 6,
          ropeCountMax: 8,
          driveCompat: 'AC2',
          powerKw: 15.0,
          price: 25000000,
          currency: 'IRT',
          stock: 8,
          isActive: true,
        },
        {
          brand: 'Fujitec',
          model: 'FJ-3000',
          system: 'gearless',
          country: 'Japan',
          ratioAllowed: '1:1',
          speedMin: 1.5,
          speedMax: 3.0,
          ratedLoadMin: 1600,
          ratedLoadMax: 2000,
          totalRiseMin: 30,
          totalRiseMax: 80,
          sheaveDiaMinMm: 800,
          sheaveDiaMaxMm: 1000,
          ropeCountMin: 8,
          ropeCountMax: 10,
          driveCompat: 'VFD',
          powerKw: 22.0,
          price: 35000000,
          currency: 'IRT',
          stock: 5,
          isActive: true,
        },
      ];

      // Seed Sheaves
      const sheaves = [
        {
          model: 'SH-400',
          diameterMm: 400,
          grooveCount: 4,
          grooveWidthMm: 10,
          price: 2000000,
          currency: 'IRT',
          stock: 20,
          isActive: true,
        },
        {
          model: 'SH-600',
          diameterMm: 600,
          grooveCount: 6,
          grooveWidthMm: 12,
          price: 3000000,
          currency: 'IRT',
          stock: 15,
          isActive: true,
        },
        {
          model: 'SH-800',
          diameterMm: 800,
          grooveCount: 8,
          grooveWidthMm: 14,
          price: 4000000,
          currency: 'IRT',
          stock: 10,
          isActive: true,
        },
      ];

      // Seed Ropes
      const ropes = [
        {
          brand: 'Bridon',
          ropeDiaMm: 8,
          pricePerMeter: 50000,
          currency: 'IRT',
          stock: 1000,
          isActive: true,
        },
        {
          brand: 'Bridon',
          ropeDiaMm: 10,
          pricePerMeter: 70000,
          currency: 'IRT',
          stock: 800,
          isActive: true,
        },
        {
          brand: 'WireCo',
          ropeDiaMm: 12,
          pricePerMeter: 90000,
          currency: 'IRT',
          stock: 600,
          isActive: true,
        },
        {
          brand: 'WireCo',
          ropeDiaMm: 14,
          pricePerMeter: 120000,
          currency: 'IRT',
          stock: 400,
          isActive: true,
        },
      ];

      // Seed Liners
      const liners = [
        {
          type: 'LIN-8',
          material: 'Polyurethane',
          price: 80000,
          currency: 'IRT',
          stock: 60,
          isActive: true,
        },
        {
          type: 'LIN-10',
          material: 'Polyurethane',
          price: 90000,
          currency: 'IRT',
          stock: 55,
          isActive: true,
        },
        {
          type: 'LIN-12',
          material: 'Nylon',
          price: 120000,
          currency: 'IRT',
          stock: 30,
          isActive: true,
        },
        {
          type: 'LIN-14',
          material: 'Steel',
          price: 150000,
          currency: 'IRT',
          stock: 25,
          isActive: true,
        },
      ];

      // Seed Switches
      const switches = [
        {
          brand: 'Schneider',
          type: 'Limit Switch',
          model: 'LS-100',
          price: 200000,
          currency: 'IRT',
          stock: 20,
          isActive: true,
        },
        {
          brand: 'Schneider',
          type: 'Proximity Switch',
          model: 'PS-200',
          price: 350000,
          currency: 'IRT',
          stock: 15,
          isActive: true,
        },
        {
          brand: 'Siemens',
          type: 'Emergency Switch',
          model: 'ES-300',
          price: 500000,
          currency: 'IRT',
          stock: 10,
          isActive: true,
        },
        {
          brand: 'Siemens',
          type: 'Door Switch',
          model: 'DS-400',
          price: 180000,
          currency: 'IRT',
          stock: 25,
          isActive: true,
        },
      ];

      // Seed Drives
      const drives = [
        {
          model: '3VF-7.5',
          driveType: '3VF',
          powerKw: 7.5,
          price: 8000000,
          currency: 'IRT',
          stock: 12,
          isActive: true,
        },
        {
          model: 'AC2-15',
          driveType: 'AC2',
          powerKw: 15.0,
          price: 12000000,
          currency: 'IRT',
          stock: 8,
          isActive: true,
        },
        {
          model: 'VFD-22',
          driveType: 'VFD',
          powerKw: 22.0,
          price: 15000000,
          currency: 'IRT',
          stock: 6,
          isActive: true,
        },
        {
          model: 'Servo-30',
          driveType: 'Servo',
          powerKw: 30.0,
          price: 20000000,
          currency: 'IRT',
          stock: 4,
          isActive: true,
        },
      ];

      // Insert all data
      await this.motorRepository.save(motors);
      await this.sheaveRepository.save(sheaves);
      await this.ropeRepository.save(ropes);
      await this.linerRepository.save(liners);
      await this.switchRepository.save(switches);
      await this.driveRepository.save(drives);

      console.log('✅ Database seeded successfully!');
      console.log(`   📊 Motors: ${motors.length} items`);
      console.log(`   🔘 Sheaves: ${sheaves.length} items`);
      console.log(`   🪢 Ropes: ${ropes.length} items`);
      console.log(`   📦 Liners: ${liners.length} items`);
      console.log(`   🔌 Switches: ${switches.length} items`);
      console.log(`   ⚡ Drives: ${drives.length} items`);

    } catch (error) {
      console.error('❌ Error seeding database:', error);
      throw error;
    }
  }
}

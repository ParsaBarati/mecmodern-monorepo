import { Injectable } from '@nestjs/common';

@Injectable()
export class SeedService {
  constructor() {}

  async seedDatabase() {
    console.log('🌱 Database seeding - No longer needed');
    console.log('ℹ️  All catalog data (motors, etc.) is now managed through dynamic categories.');
    console.log('ℹ️  Use the admin panel to add motors via the "موتور" category.');
    console.log('✅ Seeding skipped successfully!');
  }
}

#!/usr/bin/env node

// NestJS Backend Test Script
const axios = require('axios');

const API_BASE = 'http://localhost:5522/api';

async function testNestJS() {
  console.log('🧪 Testing NestJS Elevator Inquiry Backend...\n');

  try {
    // Test health endpoint
    console.log('1. Testing health endpoint...');
    const healthResponse = await axios.get(`${API_BASE}/health`);
    console.log('✅ NestJS Backend is running:', healthResponse.data.message);
    console.log('   Version:', healthResponse.data.version);
    console.log('   Timestamp:', healthResponse.data.timestamp);
    console.log('');

    // Test catalog endpoint
    console.log('2. Testing catalog endpoint...');
    const catalogResponse = await axios.get(`${API_BASE}/catalog`);
    const catalog = catalogResponse.data.data;
    console.log('✅ Catalog loaded successfully');
    console.log(`   📊 Motors: ${catalog.motors?.length || 0} items`);
    console.log(`   🔘 Sheaves: ${catalog.sheaves?.length || 0} items`);
    console.log(`   🪢 Ropes: ${catalog.ropes?.length || 0} items`);
    console.log('');

    // Test inquiry submission
    console.log('3. Testing inquiry submission...');
    const testInquiry = {
      buildingName: 'Test Building',
      contactName: 'Test User',
      contactPhone: '09123456789',
      contactEmail: 'test@example.com',
      invoiceTypes: ['door_rail', 'mechanical'],
      formData: {
        floors: 5,
        capacity: 1000,
        speed: 1.0
      },
      totalCost: 50000000
    };

    const inquiryResponse = await axios.post(`${API_BASE}/inquiry`, testInquiry);
    console.log('✅ Inquiry submitted successfully');
    console.log('   Inquiry ID:', inquiryResponse.data.inquiry_id);
    console.log('   Message:', inquiryResponse.data.message);
    console.log('');

    // Test admin authentication
    console.log('4. Testing admin authentication...');
    const loginResponse = await axios.post('http://localhost:5522/auth/login', {
      username: 'admin',
      password: 'admin123'
    });
    console.log('✅ Admin login successful');
    console.log('   User:', loginResponse.data.user?.username);
    console.log('   Token received:', !!loginResponse.data.access_token);
    console.log('');

    console.log('🎉 All NestJS tests passed!');
    console.log('\n📊 System Summary:');
    console.log(`   - NestJS Backend: ✅ Running on port 5522`);
    console.log(`   - Database: ✅ Connected and working`);
    console.log(`   - Authentication: ✅ Admin system working`);
    console.log(`   - Inquiry System: ✅ Submission working`);
    console.log('\n🔗 Ready for frontend connections:');
    console.log('   - React Frontend: http://localhost:3000');
    console.log('   - Admin Panel: http://localhost:3001');
    console.log('   - NestJS Backend: http://localhost:5522');

  } catch (error) {
    console.error('❌ NestJS test failed:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);
    }
    console.log('\n🔧 Troubleshooting:');
    console.log('   1. Make sure NestJS backend is running: cd elevator-inquiry-nestjs && npm run start:dev');
    console.log('   2. Check if port 5522 is available');
    console.log('   3. Verify database is connected properly');
    process.exit(1);
  }
}

// Run tests
testNestJS();

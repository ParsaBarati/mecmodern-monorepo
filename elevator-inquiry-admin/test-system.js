#!/usr/bin/env node

// System Test Script for Elevator Inquiry System
const axios = require('axios');
const { spawn } = require('child_process');

const API_BASE = 'http://localhost:5522/api';

async function testSystem() {
  console.log('🧪 Testing Complete Elevator Inquiry System...\n');

  try {
    // Test health endpoint
    console.log('1. Testing backend health...');
    const healthResponse = await axios.get(`${API_BASE}/health`);
    console.log('✅ Backend is running:', healthResponse.data.message);
    console.log('   Version:', healthResponse.data.version);
    console.log('');

    // Test catalog endpoint
    console.log('2. Testing catalog data...');
    const catalogResponse = await axios.get(`${API_BASE}/catalog`);
    const catalog = catalogResponse.data.data;
    console.log('✅ Catalog loaded successfully');
    console.log(`   📊 Motors: ${catalog.motors.length} items`);
    console.log(`   🔘 Sheaves: ${catalog.sheaves.length} items`);
    console.log(`   🪢 Ropes: ${catalog.ropes.length} items`);
    console.log(`   📏 Liners: ${catalog.liners.length} items`);
    console.log(`   🔌 Switches: ${catalog.switches.length} items`);
    console.log(`   💾 Drives: ${catalog.drives.length} items`);
    console.log('');

    // Test admin authentication
    console.log('3. Testing admin authentication...');
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'admin@elevator.com',
      password: 'admin123'
    });
    console.log('✅ Admin login successful');
    console.log('   User:', loginResponse.data.data.user.name);
    console.log('   Role:', loginResponse.data.data.user.role);
    console.log('');

    // Test inquiry submission
    console.log('4. Testing inquiry submission...');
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

    console.log('🎉 All system tests passed!');
    console.log('\n📊 System Summary:');
    console.log(`   - Backend API: ✅ Running on port 5522`);
    console.log(`   - Database: ✅ Seeded with ${catalog.motors.length + catalog.sheaves.length + catalog.ropes.length + catalog.liners.length + catalog.switches.length + catalog.drives.length} components`);
    console.log(`   - Authentication: ✅ Admin system working`);
    console.log(`   - Inquiry System: ✅ Submission working`);
    console.log('\n🔗 Ready for frontend connections:');
    console.log('   - React Frontend: http://localhost:3000');
    console.log('   - Admin Panel: http://localhost:3001');
    console.log('   - Backend API: http://localhost:5522');

  } catch (error) {
    console.error('❌ System test failed:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);
    }
    console.log('\n🔧 Troubleshooting:');
    console.log('   1. Make sure backend is running: cd elevator-inquiry-backend && npm start');
    console.log('   2. Check if port 5522 is available');
    console.log('   3. Verify database is seeded properly');
    process.exit(1);
  }
}

// Run tests
testSystem();

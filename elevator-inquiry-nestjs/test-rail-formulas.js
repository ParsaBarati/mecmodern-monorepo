/**
 * Test script for rail formulas
 * Run with: node test-rail-formulas.js
 */

const axios = require('axios');

const API_BASE_URL = 'http://localhost:5522';

async function testRailFormulas() {
  console.log('🧪 Testing Rail Formulas\n');
  console.log('═══════════════════════════════════════════════════════════\n');

  try {
    // Test data
    const testData = {
      capacity: 630,
      floors: 5,
      buildingType: 'مسکونی',
      speed: 1.0,
      selectedRailUnitPrice: 1500000, // 1,500,000 ریال per meter
      railUnit: 'متر',
    };

    console.log('📊 Input Data:');
    console.log(JSON.stringify(testData, null, 2));
    console.log('\n');

    // Call the API
    console.log('🚀 Calling API: POST /api/public/formulas/calculate-parts\n');
    
    const response = await axios.post(
      `${API_BASE_URL}/api/public/formulas/calculate-parts`,
      testData
    );

    console.log('✅ API Response:\n');
    console.log(JSON.stringify(response.data, null, 2));
    console.log('\n');

    // Extract rail-related results
    if (response.data.success && response.data.data) {
      const { building_info, parts } = response.data.data;

      console.log('═══════════════════════════════════════════════════════════');
      console.log('📋 CALCULATED RESULTS:\n');

      // Building info
      if (building_info) {
        console.log('🏢 Building Info:');
        if (building_info.floorHeight) {
          console.log(`   - Floor Height: ${building_info.floorHeight} متر`);
        }
        if (building_info.pitDepth) {
          console.log(`   - Pit Depth: ${building_info.pitDepth} متر`);
        }
        console.log('');
      }

      // Rail calculations
      if (parts && parts.summary) {
        console.log('🔧 Rail Calculations:');
        if (parts.summary.railQuantity !== undefined) {
          console.log(`   - Rail Quantity: ${parts.summary.railQuantity} ${testData.railUnit}`);
        }
        if (parts.summary.railTotalPrice !== undefined) {
          console.log(`   - Rail Total Price: ${parts.summary.railTotalPrice.toLocaleString('fa-IR')} ریال`);
        }
        console.log('');
      }

      // Verification
      console.log('═══════════════════════════════════════════════════════════');
      console.log('✔️  VERIFICATION:\n');

      const floorHeight = building_info?.floorHeight || 0;
      const pitDepth = building_info?.pitDepth || 0;
      const railQuantity = parts?.summary?.railQuantity || 0;
      const railTotalPrice = parts?.summary?.railTotalPrice || 0;

      console.log('Expected Calculations:');
      console.log(`   1. floorHeight = LOOKUP("${testData.buildingType}") = ${floorHeight} متر`);
      console.log(`   2. pitDepth (calculated based on speed) = ${pitDepth} متر`);
      console.log(`   3. railQuantity = ROUNDUP((${pitDepth} × 2), 0.1) = ${railQuantity}`);
      console.log(`   4. railTotalPrice = ${railQuantity} × ${testData.selectedRailUnitPrice.toLocaleString('fa-IR')} = ${railTotalPrice.toLocaleString('fa-IR')} ریال`);
      console.log('');

      // Manual verification
      const expectedRailQuantity = Math.ceil((pitDepth * 2) * 10) / 10; // ROUNDUP to 0.1
      const expectedTotalPrice = expectedRailQuantity * testData.selectedRailUnitPrice;

      console.log('Manual Check:');
      console.log(`   - Expected railQuantity: ${expectedRailQuantity}`);
      console.log(`   - Actual railQuantity: ${railQuantity}`);
      console.log(`   - Match: ${Math.abs(expectedRailQuantity - railQuantity) < 0.01 ? '✅' : '❌'}`);
      console.log('');
      console.log(`   - Expected railTotalPrice: ${expectedTotalPrice.toLocaleString('fa-IR')}`);
      console.log(`   - Actual railTotalPrice: ${railTotalPrice.toLocaleString('fa-IR')}`);
      console.log(`   - Match: ${Math.abs(expectedTotalPrice - railTotalPrice) < 1 ? '✅' : '❌'}`);
      console.log('');
    } else {
      console.log('❌ API returned an error or no data');
      if (response.data.errors) {
        console.log('Errors:', response.data.errors);
      }
    }

    console.log('═══════════════════════════════════════════════════════════');
    console.log('🎉 Test completed!\n');

  } catch (error) {
    console.error('❌ Error during test:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

// Run the test
testRailFormulas();


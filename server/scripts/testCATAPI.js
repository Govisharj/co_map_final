const axios = require('axios');

async function testCATAPI() {
  try {
    console.log("🧪 Testing CAT CO Mapping API...");
    
    // First, let's test if the server is responding
    const healthCheck = await axios.get('http://localhost:5000/api/staff-subjects');
    console.log("✅ Server is responding");
    
    // Test the CAT CO mapping endpoint (this should fail with 401 since we don't have auth)
    try {
      const catTest = await axios.get('http://localhost:5000/api/cat-co-mapping/test123');
    } catch (error) {
      if (error.response && error.response.status === 401) {
        console.log("✅ CAT CO mapping endpoint exists (401 Unauthorized as expected)");
      } else if (error.response && error.response.status === 404) {
        console.log("❌ CAT CO mapping endpoint not found (404)");
      } else {
        console.log(`❓ Unexpected error: ${error.response?.status} - ${error.message}`);
      }
    }
    
  } catch (error) {
    console.error("❌ Server connection failed:", error.message);
  }
}

testCATAPI();
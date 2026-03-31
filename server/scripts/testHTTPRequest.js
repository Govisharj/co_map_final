const http = require('http');

function makeRequest(url) {
  return new Promise((resolve, reject) => {
    const req = http.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve({ status: res.statusCode, data: jsonData });
        } catch (e) {
          resolve({ status: res.statusCode, data: data });
        }
      });
    });
    
    req.on('error', (error) => {
      reject(error);
    });
    
    req.setTimeout(5000, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
  });
}

async function testHTTPRequest() {
  try {
    console.log("🧪 Testing HTTP requests to CAT routes...");
    
    // Test the basic CAT test route first
    console.log("\n1. Testing CAT test route...");
    try {
      const testResponse = await makeRequest('http://localhost:5000/api/cat-test');
      console.log("✅ CAT test route response:", testResponse);
    } catch (error) {
      console.log("❌ CAT test route failed:", error.message);
    }
    
    // Test the debug templates route
    console.log("\n2. Testing debug templates route...");
    try {
      const debugResponse = await makeRequest('http://localhost:5000/api/debug-templates');
      console.log("✅ Debug templates response:", debugResponse);
    } catch (error) {
      console.log("❌ Debug templates route failed:", error.message);
    }
    
    // Test a CAT CO mapping GET request (this is what staff would call)
    console.log("\n3. Testing CAT CO mapping GET (without auth)...");
    try {
      // Use the first staff subject ID from our previous test
      const subjectId = "69af07ac5f5ac0bd1ada5870"; // CS101 - SQL
      const response = await makeRequest(`http://localhost:5000/api/cat-co-mapping/${subjectId}?catNumber=1`);
      console.log("✅ CAT CO mapping response:", response);
    } catch (error) {
      console.log("❌ CAT CO mapping failed:", error.message);
    }
    
  } catch (error) {
    console.error("❌ General error:", error.message);
  }
}

testHTTPRequest();
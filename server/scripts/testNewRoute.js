const http = require('http');

function makeAuthenticatedRequest(url, token = null) {
  return new Promise((resolve, reject) => {
    const options = {
      method: 'GET',
      headers: {}
    };
    
    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }
    
    const req = http.request(url, options, (res) => {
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
    
    req.setTimeout(10000, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
    
    req.end();
  });
}

async function testNewRoute() {
  try {
    console.log("🧪 Testing the new regulation template route...");
    
    // First get a token
    console.log("\n1. Getting auth token...");
    const loginData = JSON.stringify({
      email: "test.staff@ssn.edu.in",
      password: "test123"
    });
    
    const loginResponse = await new Promise((resolve, reject) => {
      const options = {
        hostname: 'localhost',
        port: 5000,
        path: '/api/login',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(loginData)
        }
      };
      
      const req = http.request(options, (res) => {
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
      
      req.write(loginData);
      req.end();
    });
    
    if (loginResponse.status !== 200 || !loginResponse.data.token) {
      console.log("❌ Failed to get token:", loginResponse);
      return;
    }
    
    const token = loginResponse.data.token;
    console.log("✅ Got token");
    
    // Test the new route
    console.log("\n2. Testing new template route with auth...");
    try {
      const templateResponse = await makeAuthenticatedRequest(
        `http://localhost:5000/api/regulation-question-templates/R2023/CAT`, 
        token
      );
      console.log("✅ Template route response:", templateResponse);
    } catch (error) {
      console.log("❌ Template route failed:", error.message);
    }
    
    // Test getting all templates
    console.log("\n3. Testing get all templates route...");
    try {
      const allTemplatesResponse = await makeAuthenticatedRequest(
        `http://localhost:5000/api/regulation-question-templates`, 
        token
      );
      console.log("✅ All templates response:", allTemplatesResponse);
    } catch (error) {
      console.log("❌ All templates route failed:", error.message);
    }
    
  } catch (error) {
    console.error("❌ General error:", error.message);
  }
}

testNewRoute();
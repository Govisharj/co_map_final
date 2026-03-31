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

async function simulateFrontendCalls() {
  try {
    console.log("🎭 Simulating frontend calls for CAT CO Mapping...");
    
    const subjectId = "69af07ac5f5ac0bd1ada5870"; // CS101 - SQL (R2023)
    
    // We need a valid token for authenticated requests
    // Let's try without token first to see the auth error
    console.log("\n1. Testing staff subject fetch (without token)...");
    try {
      const subjectResponse = await makeAuthenticatedRequest(`http://localhost:5000/api/staff-subjects/${subjectId}`);
      console.log("✅ Staff subject response:", subjectResponse);
    } catch (error) {
      console.log("❌ Staff subject failed:", error.message);
    }
    
    console.log("\n2. Testing regulation question template fetch (without token)...");
    try {
      const templateResponse = await makeAuthenticatedRequest(`http://localhost:5000/api/regulation-question-templates/R2023/CAT`);
      console.log("✅ Template response:", templateResponse);
    } catch (error) {
      console.log("❌ Template fetch failed:", error.message);
    }
    
    console.log("\n3. Testing CAT CO mapping fetch (without token)...");
    try {
      const mappingResponse = await makeAuthenticatedRequest(`http://localhost:5000/api/cat-co-mapping/${subjectId}?catNumber=1`);
      console.log("✅ CAT CO mapping response:", mappingResponse);
    } catch (error) {
      console.log("❌ CAT CO mapping failed:", error.message);
    }
    
    // Now let's try to get a token by logging in
    console.log("\n4. Attempting to get auth token...");
    try {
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
      
      console.log("Login response:", loginResponse);
      
      if (loginResponse.status === 200 && loginResponse.data.token) {
        const token = loginResponse.data.token;
        console.log("✅ Got auth token!");
        
        console.log("\n5. Testing authenticated CAT CO mapping fetch...");
        try {
          const authMappingResponse = await makeAuthenticatedRequest(`http://localhost:5000/api/cat-co-mapping/${subjectId}?catNumber=1`, token);
          console.log("✅ Authenticated CAT CO mapping response:", authMappingResponse);
        } catch (error) {
          console.log("❌ Authenticated CAT CO mapping failed:", error.message);
        }
        
        console.log("\n6. Testing authenticated template fetch...");
        try {
          const authTemplateResponse = await makeAuthenticatedRequest(`http://localhost:5000/api/regulation-question-templates/R2023/CAT`, token);
          console.log("✅ Authenticated template response:", authTemplateResponse);
        } catch (error) {
          console.log("❌ Authenticated template fetch failed:", error.message);
        }
      } else {
        console.log("❌ Failed to get auth token");
      }
      
    } catch (error) {
      console.log("❌ Login failed:", error.message);
    }
    
  } catch (error) {
    console.error("❌ General error:", error.message);
  }
}

simulateFrontendCalls();
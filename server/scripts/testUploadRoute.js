const http = require('http');
const fs = require('fs');
const path = require('path');

// Create a simple test Excel-like data
const testData = `Part,Number of Questions,Max Marks,Type
Part A,5,2,direct
Part B,5,6,direct
Part C,4,12,either_or`;

// Create a temporary CSV file
const tempFile = path.join(__dirname, 'test_template.csv');
fs.writeFileSync(tempFile, testData);

function makeMultipartRequest(url, token, formData) {
  return new Promise((resolve, reject) => {
    const boundary = '----formdata-boundary-' + Math.random().toString(36);
    
    let body = '';
    
    // Add text fields
    Object.keys(formData).forEach(key => {
      if (key !== 'file') {
        body += `--${boundary}\r\n`;
        body += `Content-Disposition: form-data; name="${key}"\r\n\r\n`;
        body += `${formData[key]}\r\n`;
      }
    });
    
    // Add file field
    if (formData.file) {
      const fileContent = fs.readFileSync(formData.file);
      const fileName = path.basename(formData.file);
      
      body += `--${boundary}\r\n`;
      body += `Content-Disposition: form-data; name="file"; filename="${fileName}"\r\n`;
      body += `Content-Type: text/csv\r\n\r\n`;
      body += fileContent.toString();
      body += `\r\n`;
    }
    
    body += `--${boundary}--\r\n`;
    
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/regulation-question-templates/upload',
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
        'Content-Length': Buffer.byteLength(body)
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
    
    req.setTimeout(10000, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
    
    req.write(body);
    req.end();
  });
}

async function testUploadRoute() {
  try {
    console.log("🧪 Testing regulation question template upload route...");
    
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
    
    // Test the upload route
    console.log("\n2. Testing upload route...");
    try {
      const uploadResponse = await makeMultipartRequest(
        'http://localhost:5000/api/regulation-question-templates/upload',
        token,
        {
          regulation: 'R2022',
          examType: 'ENDSEM',
          file: tempFile
        }
      );
      
      console.log("✅ Upload response:", uploadResponse);
      
      if (uploadResponse.status === 201) {
        console.log("🎉 Upload successful!");
      } else {
        console.log("❌ Upload failed with status:", uploadResponse.status);
      }
      
    } catch (error) {
      console.log("❌ Upload request failed:", error.message);
    }
    
    // Clean up temp file
    fs.unlinkSync(tempFile);
    console.log("🧹 Cleaned up temp file");
    
  } catch (error) {
    console.error("❌ General error:", error.message);
  }
}

testUploadRoute();
const http = require('http');

const requestData = {
  data: ["A->B", "A->C", "B->D", "X->Y", "Y->Z", "Z->X", "hello"]
};

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/bfhl',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(JSON.stringify(requestData))
  }
};

console.log("Sending E2E test request to http://localhost:5000/bfhl...");

const req = http.request(options, (res) => {
  let body = '';
  res.setEncoding('utf8');
  res.on('data', (chunk) => {
    body += chunk;
  });
  res.on('end', () => {
    console.log(`Response Status: ${res.statusCode}`);
    console.log(`Content-Type: ${res.headers['content-type']}`);
    
    try {
      const parsed = JSON.parse(body);
      console.log("Response JSON:\n", JSON.stringify(parsed, null, 2));
      
      // Basic assertions
      if (res.statusCode === 200 && 
          parsed.user_id && 
          parsed.email_id && 
          parsed.college_roll_number &&
          Array.isArray(parsed.hierarchies) &&
          Array.isArray(parsed.invalid_entries) &&
          Array.isArray(parsed.duplicate_edges) &&
          parsed.summary) {
        console.log("✅ E2E API Test Passed!");
        process.exit(0);
      } else {
        console.error("❌ E2E API Test Failed: Missing required response fields or incorrect status.");
        process.exit(1);
      }
    } catch (e) {
      console.error("❌ E2E API Test Failed: Response was not valid JSON.", e);
      process.exit(1);
    }
  });
});

req.on('error', (e) => {
  console.error(`❌ Problem with request: ${e.message}`);
  process.exit(1);
});

req.write(JSON.stringify(requestData));
req.end();

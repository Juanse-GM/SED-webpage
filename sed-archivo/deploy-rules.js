const https = require('https');
const fs = require('fs');
const path = require('path');

const rules = JSON.parse(fs.readFileSync(path.join(__dirname, 'database.rules.json'), 'utf8'));
const data = JSON.stringify(rules);

const req = https.request({
  hostname: 'social-ecological-design-m-default-rtdb.firebaseio.com',
  path: '/.rules.json?access_token=' + (process.env.FIREBASE_TOKEN || ''),
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(data)
  }
}, (res) => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => {
    console.log('Status:', res.statusCode);
    console.log('Response:', body);
    if (res.statusCode === 200) console.log('Rules deployed successfully!');
  });
});

req.on('error', (e) => console.error('Error:', e.message));
req.write(data);
req.end();

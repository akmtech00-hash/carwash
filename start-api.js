const path = require('path');
const fs = require('fs');

process.env.NODE_ENV = 'production';

function loadEnvFile(filePath) {
  try {
    if (!fs.existsSync(filePath)) return;
    const content = fs.readFileSync(filePath, 'utf8');
    let count = 0;
    content.split('\n').forEach(function (line) {
      line = line.trim();
      if (!line || line.startsWith('#')) return;
      var idx = line.indexOf('=');
      if (idx === -1) return;
      var key = line.substring(0, idx).trim();
      var val = line.substring(idx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) {
        process.env[key] = val;
        count++;
      }
    });
    console.log('[ENV] Loaded', count, 'vars from', filePath);
  } catch (e) {
    console.error('[ENV] Failed to load', filePath, e.message);
  }
}

loadEnvFile(path.join(__dirname, 'apps', 'api', '.env'));

process.env.API_PORT = process.env.API_PORT || '3001';

var apiDir = path.join(__dirname, 'apps', 'api');
process.chdir(apiDir);

console.log('[API] Starting NestJS on port', process.env.API_PORT);
require(path.join(apiDir, 'dist', 'src', 'main.js'));

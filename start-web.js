const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const path = require('path');
const fs = require('fs');

process.env.NODE_ENV = 'production';

function loadEnvFile(filePath) {
  try {
    if (!fs.existsSync(filePath)) return;
    const content = fs.readFileSync(filePath, 'utf8');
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
      if (!process.env[key]) process.env[key] = val;
    });
  } catch (e) {}
}

loadEnvFile(path.join(__dirname, 'apps', 'web', '.env'));
loadEnvFile(path.join(__dirname, 'apps', 'web', '.env.local'));

var hostname = '0.0.0.0';
var port = parseInt(process.env.WEB_PORT || process.env.PORT || '3000', 10);

var app = next({ dev: false, dir: path.join(__dirname, 'apps', 'web') });
var handle = app.getRequestHandler();

app.prepare().then(function () {
  var server = createServer(async function (req, res) {
    try {
      var parsedUrl = parse(req.url, true);
      handle(req, res, parsedUrl);
    } catch (err) {
      console.error('[WEB] Error:', err);
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
      }
      res.end('Internal Server Error');
    }
  });

  server.listen(port, hostname, function () {
    console.log('> [WEB] Frontend ready on http://' + hostname + ':' + port);
  });
}).catch(function (err) {
  console.error('Fatal:', err);
  process.exit(1);
});

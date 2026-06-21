const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { fork } = require('child_process');
const path = require('path');
const httpProxy = require('http-proxy');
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
  } catch (e) {
    console.error('[ENV] Failed to load', filePath, e.message);
  }
}

var apiEnvPath = path.join(__dirname, 'apps', 'api', '.env');
loadEnvFile(apiEnvPath);
console.log('[ENV] Loaded env from', apiEnvPath);

const hostname = '0.0.0.0';
const port = parseInt(process.env.PORT || '3000', 10);
const apiPort = parseInt(process.env.API_INTERNAL_PORT || '3002', 10);

const app = next({ dev: false, dir: path.join(__dirname, 'apps', 'web') });
const handle = app.getRequestHandler();

let apiProcess = null;
let proxy = null;
let apiReady = false;

function startApiServer() {
  return new Promise((resolve, reject) => {
    const apiPath = path.join(__dirname, 'apps', 'api', 'dist', 'src', 'main.js');
    const apiDir = path.join(__dirname, 'apps', 'api');

    console.log('[API] Starting NestJS...');
    console.log('[API] path:', apiPath);
    console.log('[API] cwd:', apiDir);
    console.log('[API] port:', apiPort);

    apiProcess = fork(apiPath, [], {
      cwd: apiDir,
      env: {
        ...process.env,
        API_PORT: String(apiPort),
        NODE_ENV: 'production',
      },
      silent: true,
    });

    apiProcess.stdout.on('data', (data) => {
      const msg = data.toString().trim();
      if (msg) console.log('[API]', msg);
      if (msg.includes('running on') || msg.includes('listening')) {
        apiReady = true;
        resolve();
      }
    });

    apiProcess.stderr.on('data', (data) => {
      const msg = data.toString().trim();
      if (msg) console.error('[API ERR]', msg);
    });

    apiProcess.on('error', (err) => {
      console.error('[API] Fork error:', err.message);
      reject(err);
    });

    apiProcess.on('exit', (code, signal) => {
      console.error('[API] Exited code=' + code + ' signal=' + signal);
      apiProcess = null;
      apiReady = false;
      if (code !== 0 && code !== null) {
        console.log('[API] Restarting in 5s...');
        setTimeout(function retry() {
          startApiServer().catch(function () {});
        }, 5000);
      }
    });

    setTimeout(function () {
      apiReady = true;
      resolve();
    }, 8000);
  });
}

function createProxy() {
  return httpProxy.createProxyServer({
    target: 'http://127.0.0.1:' + apiPort,
    changeOrigin: true,
    ws: true,
    timeout: 30000,
    proxyTimeout: 30000,
  });
}

app.prepare().then(async function () {
  console.log('[WEB] Next.js ready');

  try {
    console.log('[API] Starting...');
    await startApiServer();
    console.log('[API] Ready on port ' + apiPort);
  } catch (err) {
    console.error('[API] Failed to start:', err.message);
  }

  proxy = createProxy();

  proxy.on('error', function (err, req, res) {
    console.error('[PROXY]', req.method, req.url, err.message);
    if (!res.headersSent) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
    }
    res.end(JSON.stringify({ error: 'Service temporarily unavailable' }));
  });

  var server = createServer(async function (req, res) {
    try {
      var parsedUrl = parse(req.url, true);
      var pathname = parsedUrl.pathname;

      var isApiRoute = pathname.startsWith('/api/v1');
      var isSwagger = pathname.startsWith('/api/docs');
      var isWebhook = pathname.startsWith('/api/webhook');

      if (isApiRoute || isSwagger || isWebhook) {
        if (!apiReady || !apiProcess) {
          if (!res.headersSent) {
            res.writeHead(503, { 'Content-Type': 'application/json' });
          }
          res.end(JSON.stringify({ error: 'API is starting up, please retry' }));
          return;
        }
        return proxy.web(req, res);
      }

      handle(req, res, parsedUrl);
    } catch (err) {
      console.error('[SERVER] Error:', err);
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
      }
      res.end('Internal Server Error');
    }
  });

  server.on('upgrade', function (req, socket, head) {
    var pathname = parse(req.url).pathname;
    if (pathname.startsWith('/socket.io') && proxy) {
      proxy.upgrade(req, socket, head);
    }
  });

  server.listen(port, hostname, function () {
    console.log('> Ready on http://' + hostname + ':' + port);
    console.log('> Frontend: Next.js (production)');
    console.log('> API proxy: /api/* -> http://127.0.0.1:' + apiPort);
  });

  var shutdown = function () {
    console.log('Shutting down...');
    server.close();
    if (apiProcess) {
      apiProcess.kill('SIGTERM');
    }
    setTimeout(function () { process.exit(0); }, 2000);
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}).catch(function (err) {
  console.error('Fatal:', err);
  process.exit(1);
});

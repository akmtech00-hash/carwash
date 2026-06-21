const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { fork } = require('child_process');
const path = require('path');
const httpProxy = require('http-proxy');

process.env.NODE_ENV = 'production';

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

    console.log(`[API] Starting from ${apiPath}`);
    console.log(`[API] cwd: ${apiDir}`);
    console.log(`[API] PORT: ${apiPort}`);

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
      if (msg) console.log(`[API] ${msg}`);
      if (msg.includes('running on') || msg.includes('listening')) {
        apiReady = true;
        resolve();
      }
    });

    apiProcess.stderr.on('data', (data) => {
      const msg = data.toString().trim();
      if (msg) console.error(`[API ERROR] ${msg}`);
    });

    apiProcess.on('error', (err) => {
      console.error('[API] Failed to fork process:', err);
      reject(err);
    });

    apiProcess.on('exit', (code, signal) => {
      console.error(`[API] Process exited with code ${code}, signal ${signal}`);
      apiProcess = null;
      apiReady = false;

      if (code !== 0 && code !== null) {
        console.error('[API] Restarting in 5 seconds...');
        setTimeout(() => {
          startApiServer().catch(() => {});
        }, 5000);
      }
    });

    setTimeout(() => {
      apiReady = true;
      resolve();
    }, 8000);
  });
}

function createProxy() {
  return httpProxy.createProxyServer({
    target: `http://127.0.0.1:${apiPort}`,
    changeOrigin: true,
    ws: true,
    timeout: 30000,
    proxyTimeout: 30000,
  });
}

app.prepare().then(async () => {
  console.log('[WEB] Next.js ready');

  try {
    console.log('[API] Starting NestJS API...');
    await startApiServer();
    console.log(`[API] Ready on port ${apiPort}`);
  } catch (err) {
    console.error('[API] Failed to start:', err.message);
  }

  proxy = createProxy();

  proxy.on('error', (err, req, res) => {
    console.error(`[PROXY] ${req.method} ${req.url} -> ${err.message}`);
    if (!res.headersSent) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
    }
    res.end(JSON.stringify({ error: 'Service temporarily unavailable', detail: err.message }));
  });

  const server = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      const pathname = parsedUrl.pathname;

      const isApiRoute = pathname.startsWith('/api/v1');
      const isSwagger = pathname.startsWith('/api/docs');
      const isWebhook = pathname.startsWith('/api/webhook');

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

  server.on('upgrade', (req, socket, head) => {
    const pathname = parse(req.url).pathname;
    if (pathname.startsWith('/socket.io') && proxy) {
      proxy.upgrade(req, socket, head);
    }
  });

  server.listen(port, hostname, () => {
    console.log(`> Ready on http://${hostname}:${port}`);
    console.log(`> Frontend: Next.js (production)`);
    console.log(`> API proxy: /api/* -> http://127.0.0.1:${apiPort}`);
  });

  const shutdown = () => {
    console.log('Shutting down...');
    server.close();
    if (apiProcess) {
      apiProcess.kill('SIGTERM');
    }
    setTimeout(() => process.exit(0), 2000);
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}).catch((err) => {
  console.error('Fatal: Failed to start server:', err);
  process.exit(1);
});

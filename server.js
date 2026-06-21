const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { fork } = require('child_process');
const path = require('path');
const httpProxy = require('http-proxy');

<<<<<<< HEAD
process.env.NODE_ENV = 'production';

=======
const dev = process.env.NODE_ENV !== 'production';
>>>>>>> 74ad2f20dd75e39ee2925916389137eda749f60c
const hostname = '0.0.0.0';
const port = parseInt(process.env.PORT || '3000', 10);
const apiPort = parseInt(process.env.API_INTERNAL_PORT || '3002', 10);

<<<<<<< HEAD
const app = next({ dev: false, dir: path.join(__dirname, 'apps', 'web') });
=======
const app = next({ dev, dir: path.join(__dirname, 'apps', 'web') });
>>>>>>> 74ad2f20dd75e39ee2925916389137eda749f60c
const handle = app.getRequestHandler();

let apiProcess = null;
let proxy = null;
<<<<<<< HEAD
let apiReady = false;
=======
>>>>>>> 74ad2f20dd75e39ee2925916389137eda749f60c

function startApiServer() {
  return new Promise((resolve, reject) => {
    const apiPath = path.join(__dirname, 'apps', 'api', 'dist', 'src', 'main.js');
<<<<<<< HEAD
    const apiDir = path.join(__dirname, 'apps', 'api');

    console.log(`[API] Starting from ${apiPath}`);
    console.log(`[API] cwd: ${apiDir}`);
    console.log(`[API] PORT: ${apiPort}`);

    apiProcess = fork(apiPath, [], {
      cwd: apiDir,
      env: {
        ...process.env,
        API_PORT: String(apiPort),
=======

    apiProcess = fork(apiPath, [], {
      env: {
        ...process.env,
        API_PORT: apiPort,
>>>>>>> 74ad2f20dd75e39ee2925916389137eda749f60c
        NODE_ENV: 'production',
      },
      silent: true,
    });

    apiProcess.stdout.on('data', (data) => {
      const msg = data.toString().trim();
      if (msg) console.log(`[API] ${msg}`);
      if (msg.includes('running on') || msg.includes('listening')) {
<<<<<<< HEAD
        apiReady = true;
=======
>>>>>>> 74ad2f20dd75e39ee2925916389137eda749f60c
        resolve();
      }
    });

    apiProcess.stderr.on('data', (data) => {
      const msg = data.toString().trim();
      if (msg) console.error(`[API ERROR] ${msg}`);
    });

    apiProcess.on('error', (err) => {
<<<<<<< HEAD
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
=======
      console.error('Failed to start API process:', err);
      reject(err);
    });

    apiProcess.on('exit', (code) => {
      console.log(`API process exited with code ${code}`);
      apiProcess = null;
    });

    setTimeout(() => resolve(), 3000);
>>>>>>> 74ad2f20dd75e39ee2925916389137eda749f60c
  });
}

function createProxy() {
  return httpProxy.createProxyServer({
    target: `http://127.0.0.1:${apiPort}`,
    changeOrigin: true,
    ws: true,
<<<<<<< HEAD
    timeout: 30000,
    proxyTimeout: 30000,
=======
>>>>>>> 74ad2f20dd75e39ee2925916389137eda749f60c
  });
}

app.prepare().then(async () => {
<<<<<<< HEAD
  console.log('[WEB] Next.js ready');

  try {
    console.log('[API] Starting NestJS API...');
    await startApiServer();
    console.log(`[API] Ready on port ${apiPort}`);
  } catch (err) {
    console.error('[API] Failed to start:', err.message);
=======
  try {
    console.log('Starting NestJS API server...');
    await startApiServer();
    console.log(`API server ready on port ${apiPort}`);
  } catch (err) {
    console.error('Failed to start API server:', err);
>>>>>>> 74ad2f20dd75e39ee2925916389137eda749f60c
  }

  proxy = createProxy();

  proxy.on('error', (err, req, res) => {
<<<<<<< HEAD
    console.error(`[PROXY] ${req.method} ${req.url} -> ${err.message}`);
    if (!res.headersSent) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
    }
    res.end(JSON.stringify({ error: 'Service temporarily unavailable', detail: err.message }));
=======
    console.error('Proxy error:', err.message);
    if (!res.headersSent) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
    }
    res.end(JSON.stringify({ error: 'API server unavailable' }));
>>>>>>> 74ad2f20dd75e39ee2925916389137eda749f60c
  });

  const server = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      const pathname = parsedUrl.pathname;

      const isApiRoute = pathname.startsWith('/api/v1');
      const isSwagger = pathname.startsWith('/api/docs');
      const isWebhook = pathname.startsWith('/api/webhook');

      if (isApiRoute || isSwagger || isWebhook) {
<<<<<<< HEAD
        if (!apiReady || !apiProcess) {
          if (!res.headersSent) {
            res.writeHead(503, { 'Content-Type': 'application/json' });
          }
          res.end(JSON.stringify({ error: 'API is starting up, please retry' }));
          return;
        }
=======
>>>>>>> 74ad2f20dd75e39ee2925916389137eda749f60c
        return proxy.web(req, res);
      }

      handle(req, res, parsedUrl);
    } catch (err) {
<<<<<<< HEAD
      console.error('[SERVER] Error:', err);
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
      }
=======
      console.error('Error handling request:', err);
      res.statusCode = 500;
>>>>>>> 74ad2f20dd75e39ee2925916389137eda749f60c
      res.end('Internal Server Error');
    }
  });

  server.on('upgrade', (req, socket, head) => {
    const pathname = parse(req.url).pathname;
<<<<<<< HEAD
    if (pathname.startsWith('/socket.io') && proxy) {
=======

    if (pathname.startsWith('/socket.io')) {
>>>>>>> 74ad2f20dd75e39ee2925916389137eda749f60c
      proxy.upgrade(req, socket, head);
    }
  });

  server.listen(port, hostname, () => {
    console.log(`> Ready on http://${hostname}:${port}`);
<<<<<<< HEAD
    console.log(`> Frontend: Next.js (production)`);
    console.log(`> API proxy: /api/* -> http://127.0.0.1:${apiPort}`);
=======
    console.log(`> Frontend: Next.js`);
    console.log(`> API: proxied to http://127.0.0.1:${apiPort}`);
>>>>>>> 74ad2f20dd75e39ee2925916389137eda749f60c
  });

  const shutdown = () => {
    console.log('Shutting down...');
    server.close();
    if (apiProcess) {
      apiProcess.kill('SIGTERM');
    }
<<<<<<< HEAD
    setTimeout(() => process.exit(0), 2000);
=======
    process.exit(0);
>>>>>>> 74ad2f20dd75e39ee2925916389137eda749f60c
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
<<<<<<< HEAD
}).catch((err) => {
  console.error('Fatal: Failed to start server:', err);
  process.exit(1);
=======
>>>>>>> 74ad2f20dd75e39ee2925916389137eda749f60c
});

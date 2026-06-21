const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { fork } = require('child_process');
const path = require('path');
const httpProxy = require('http-proxy');

const dev = process.env.NODE_ENV !== 'production';
const hostname = '0.0.0.0';
const port = parseInt(process.env.PORT || '3000', 10);
const apiPort = parseInt(process.env.API_INTERNAL_PORT || '3002', 10);

const app = next({ dev, dir: path.join(__dirname, 'apps', 'web') });
const handle = app.getRequestHandler();

let apiProcess = null;
let proxy = null;

function startApiServer() {
  return new Promise((resolve, reject) => {
    const apiPath = path.join(__dirname, 'apps', 'api', 'dist', 'src', 'main.js');

    apiProcess = fork(apiPath, [], {
      env: {
        ...process.env,
        API_PORT: apiPort,
        NODE_ENV: 'production',
      },
      silent: true,
    });

    apiProcess.stdout.on('data', (data) => {
      const msg = data.toString().trim();
      if (msg) console.log(`[API] ${msg}`);
      if (msg.includes('running on') || msg.includes('listening')) {
        resolve();
      }
    });

    apiProcess.stderr.on('data', (data) => {
      const msg = data.toString().trim();
      if (msg) console.error(`[API ERROR] ${msg}`);
    });

    apiProcess.on('error', (err) => {
      console.error('Failed to start API process:', err);
      reject(err);
    });

    apiProcess.on('exit', (code) => {
      console.log(`API process exited with code ${code}`);
      apiProcess = null;
    });

    setTimeout(() => resolve(), 3000);
  });
}

function createProxy() {
  return httpProxy.createProxyServer({
    target: `http://127.0.0.1:${apiPort}`,
    changeOrigin: true,
    ws: true,
  });
}

app.prepare().then(async () => {
  try {
    console.log('Starting NestJS API server...');
    await startApiServer();
    console.log(`API server ready on port ${apiPort}`);
  } catch (err) {
    console.error('Failed to start API server:', err);
  }

  proxy = createProxy();

  proxy.on('error', (err, req, res) => {
    console.error('Proxy error:', err.message);
    if (!res.headersSent) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
    }
    res.end(JSON.stringify({ error: 'API server unavailable' }));
  });

  const server = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      const pathname = parsedUrl.pathname;

      const isApiRoute = pathname.startsWith('/api/v1');
      const isSwagger = pathname.startsWith('/api/docs');
      const isWebhook = pathname.startsWith('/api/webhook');

      if (isApiRoute || isSwagger || isWebhook) {
        return proxy.web(req, res);
      }

      handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error handling request:', err);
      res.statusCode = 500;
      res.end('Internal Server Error');
    }
  });

  server.on('upgrade', (req, socket, head) => {
    const pathname = parse(req.url).pathname;

    if (pathname.startsWith('/socket.io')) {
      proxy.upgrade(req, socket, head);
    }
  });

  server.listen(port, hostname, () => {
    console.log(`> Ready on http://${hostname}:${port}`);
    console.log(`> Frontend: Next.js`);
    console.log(`> API: proxied to http://127.0.0.1:${apiPort}`);
  });

  const shutdown = () => {
    console.log('Shutting down...');
    server.close();
    if (apiProcess) {
      apiProcess.kill('SIGTERM');
    }
    process.exit(0);
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
});

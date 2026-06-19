module.exports = {
  apps: [
    {
      name: 'carwash-api',
      script: 'node',
      args: 'dist/src/main.js',
      cwd: './apps/api',
      env: {
        NODE_ENV: 'development',
      },
    },
    {
      name: 'carwash-web',
      script: 'npx',
      args: 'next dev -p 3000',
      cwd: './apps/web',
      env: {
        NODE_ENV: 'development',
      },
    },
  ],
};

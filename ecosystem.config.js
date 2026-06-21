module.exports = {
  apps: [
    {
      name: 'carwash-web',
      script: 'node',
      args: 'start-web.js',
      cwd: '.',
      env: {
        NODE_ENV: 'production',
      },
    },
    {
      name: 'carwash-api',
      script: 'node',
      args: 'start-api.js',
      cwd: '.',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};

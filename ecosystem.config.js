module.exports = {
  apps: [
    {
      name: 'carwash',
      script: 'node',
      args: 'server.js',
      cwd: '.',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};

const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  // Only set up proxy in development
  if (process.env.NODE_ENV !== 'production') {
    const target = process.env.REACT_APP_API_URL || 'http://localhost:3001';
    
    console.log('Setting up development proxy to:', target);

    const proxyConfig = {
      target,
      changeOrigin: true,
      secure: false,
      ws: true,
      logLevel: 'debug',
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
        'Access-Control-Allow-Headers': 'X-Requested-With, Content-Type, Authorization'
      },
      onError: (err, req, res) => {
        console.error('Proxy error:', err.message);
      },
      onProxyRes: (proxyRes, req, res) => {
        // Add CORS headers to the proxied response
        proxyRes.headers['Access-Control-Allow-Origin'] = '*';
        proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, PATCH, OPTIONS';
        proxyRes.headers['Access-Control-Allow-Headers'] = 'X-Requested-With, Content-Type, Authorization';
      }
    };

    try {
      // Only proxy specific paths to the backend
      const pathsToProxy = [
        '/api',
        '/loader.js',
        '/widget.js',
        '/widget-build',
        '/widget-build/*',
        '/static/widget',
        '/static/widget/*'
      ];

      app.use(pathsToProxy, createProxyMiddleware(proxyConfig));

      // Handle OPTIONS preflight requests
      app.use(pathsToProxy, (req, res, next) => {
        if (req.method === 'OPTIONS') {
          res.header('Access-Control-Allow-Origin', '*');
          res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
          res.header('Access-Control-Allow-Headers', 'X-Requested-With, Content-Type, Authorization');
          res.status(200).end();
          return;
        }
        next();
      });
      
      console.log('Development proxy setup completed successfully');
    } catch (error) {
      console.error('Failed to set up development proxy:', error);
    }
  }
};
const path = require('path');

module.exports = (env, argv) => {
  const isProduction = argv.mode === 'production';
  
  return {
    entry: './src/loader.js',
    output: {
      path: path.resolve(__dirname, 'dist'),
      filename: 'loader.js',
      publicPath: '/',
      clean: true
    },
    module: {
      rules: [
        {
          test: /\.js$/,
          exclude: /node_modules/,
          use: {
            loader: 'babel-loader',
            options: {
              presets: ['@babel/preset-env']
            }
          }
        }
      ]
    },
    devServer: {
      port: 3003,
      hot: true,
      static: {
        directory: path.join(__dirname, 'dist')
      }
    }
  };
}; 
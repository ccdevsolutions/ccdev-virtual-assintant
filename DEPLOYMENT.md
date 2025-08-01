# Virtual Assistant Widget - Deployment Guide

This guide will help you deploy and test the Virtual Assistant Widget system in both development and production environments.

## System Overview

The system consists of:
- **Backend API** (Node.js/Express) - Serves widget files and manages configurations
- **Admin Dashboard** (React) - Web interface for managing clients and settings
- **Widget System** - Embeddable JavaScript widget for websites
- **Data Storage** - Firebase Firestore or in-memory mock data

## Quick Start (Development)

### Prerequisites

- Node.js 16+ and npm
- Git
- (Optional) Firebase project for data persistence
- (Optional) Google Gemini API key for AI functionality

### 1. Clone and Install

```bash
# Clone the repository
git clone <your-repo-url>
cd virtual-assistant-widget

# Install all dependencies
npm run install-all
```

### 2. Environment Configuration

Create a `.env` file in the `backend/` directory:

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# AI Configuration (Get from: https://makersuite.google.com/app/apikey)
GEMINI_API_KEY=your_gemini_api_key_here

# Firebase Configuration (Optional)
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"..."}

# Security (Optional)
JWT_SECRET=your_jwt_secret
ALLOWED_ORIGINS=http://localhost:3000,https://yourdomain.com
```

### 3. Start Development Servers

```bash
# Start all services (backend + admin dashboard)
npm run dev
```

This will start:
- Backend API: http://localhost:3001
- Admin Dashboard: http://localhost:3000 (proxied to backend)
- Widget endpoints: http://localhost:3001/loader.js

### 4. Test the System

1. **Visit Admin Dashboard**: http://localhost:3001/admin
2. **Create a Test Client**: Click "Create Client" and fill in the details
3. **Copy Embed Code**: After creating, copy the generated embed code
4. **Test Widget**: Open `demo/index.html` in a browser to see the widget in action

## Production Deployment

### Option 1: Traditional VPS/Cloud Server

#### Prerequisites
- Ubuntu/CentOS server with Node.js 16+
- Nginx (recommended)
- SSL certificate
- Domain name

#### Backend Deployment

```bash
# On your server
git clone <your-repo-url>
cd virtual-assistant-widget

# Install dependencies
cd backend && npm install --production

# Set up environment variables
nano .env
# Add your production environment variables

# Start with PM2
npm install -g pm2
pm2 start server.js --name "va-backend"
pm2 startup
pm2 save
```

#### Admin Dashboard Deployment

```bash
# Build admin dashboard
cd admin
npm install
npm run build

# Serve built files with Nginx or copy to backend/admin/dist
sudo cp -r build/* /var/www/html/admin/
```

#### Nginx Configuration

```nginx
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl;
    server_name your-domain.com;
    
    ssl_certificate /path/to/your/cert.pem;
    ssl_certificate_key /path/to/your/key.pem;

    # Backend API
    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Widget files
    location ~ \.(js|css)$ {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        add_header Access-Control-Allow-Origin *;
        add_header Cache-Control "public, max-age=3600";
    }

    # Admin dashboard
    location /admin {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
    }

    # Health check
    location /health {
        proxy_pass http://localhost:3001;
    }
}
```

### Option 2: Vercel Deployment

#### Backend on Vercel

1. Create `vercel.json` in backend directory:

```json
{
  "version": 2,
  "builds": [
    {
      "src": "server.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "/server.js"
    }
  ],
  "env": {
    "GEMINI_API_KEY": "@gemini-api-key",
    "FIREBASE_SERVICE_ACCOUNT_KEY": "@firebase-service-account"
  }
}
```

2. Deploy:

```bash
cd backend
npx vercel --prod
```

#### Admin Dashboard on Vercel

```bash
cd admin
npx vercel --prod
```

### Option 3: Docker Deployment

#### Dockerfile for Backend

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY backend/package*.json ./
RUN npm ci --only=production

# Copy source code
COPY backend/ ./

EXPOSE 3001

CMD ["npm", "start"]
```

#### Docker Compose

```yaml
version: '3.8'
services:
  backend:
    build: .
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - GEMINI_API_KEY=${GEMINI_API_KEY}
      - FIREBASE_SERVICE_ACCOUNT_KEY=${FIREBASE_SERVICE_ACCOUNT_KEY}
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/ssl
    depends_on:
      - backend
    restart: unless-stopped
```

### Option 4: Firebase Hosting + Cloud Functions

#### Deploy Backend as Cloud Functions

```bash
npm install -g firebase-tools
firebase login
firebase init functions
```

#### Deploy Admin Dashboard to Firebase Hosting

```bash
cd admin
npm run build
firebase init hosting
firebase deploy
```

## Configuration for Different Environments

### Development
- Uses mock data (no Firebase required)
- CORS allows all origins
- Debug mode enabled
- Hot reloading for development

### Staging
- Optional Firebase integration
- Restricted CORS origins
- SSL certificates
- Performance monitoring

### Production
- Firebase Firestore for data persistence
- Rate limiting enabled
- HTTPS only
- CDN for widget files
- Monitoring and alerting

## Testing the Widget Integration

### Basic HTML Test

```html
<!DOCTYPE html>
<html>
<head>
    <title>Widget Test</title>
</head>
<body>
    <h1>Test Page</h1>
    <p>The widget should appear in the bottom-right corner.</p>
    
    <!-- Replace with your actual domain and client ID -->
    <script src="https://your-domain.com/loader.js" data-client-id="your-client-id"></script>
</body>
</html>
```

### WordPress Integration

```php
// Add to your theme's functions.php or use a custom plugin
function add_virtual_assistant_widget() {
    ?>
    <script src="https://your-domain.com/loader.js" data-client-id="your-client-id"></script>
    <?php
}
add_action('wp_footer', 'add_virtual_assistant_widget');
```

### React Integration

```jsx
import { useEffect } from 'react';

function App() {
    useEffect(() => {
        const script = document.createElement('script');
        script.src = 'https://your-domain.com/loader.js';
        script.setAttribute('data-client-id', 'your-client-id');
        document.body.appendChild(script);
        
        return () => {
            document.body.removeChild(script);
        };
    }, []);

    return (
        <div className="App">
            {/* Your app content */}
        </div>
    );
}
```

## Monitoring and Maintenance

### Health Checks

Monitor these endpoints:
- `GET /health` - Overall system health
- `GET /loader.js` - Widget loader availability
- `GET /api/admin/clients` - Admin API functionality

### Key Metrics to Monitor

- Widget load time
- API response times
- Error rates
- Active client count
- Chat conversation volume

### Log Analysis

Monitor logs for:
- Widget loading errors
- API failures
- Gemini API quota usage
- Firebase connection issues

### Backup Strategy

- Regular Firebase Firestore backups
- Environment variable backups
- Code repository backups
- SSL certificate renewals

## Troubleshooting

### Common Issues

1. **Widget not loading**
   - Check CORS configuration
   - Verify script URL accessibility
   - Check browser console for errors

2. **AI responses not working**
   - Verify Gemini API key
   - Check API quota limits
   - Review error logs

3. **Admin dashboard access issues**
   - Check backend server status
   - Verify proxy configuration
   - Review authentication settings

4. **Firebase connection problems**
   - Validate service account key
   - Check Firebase project settings
   - Review security rules

### Debug Mode

Enable debug mode by adding `data-debug="true"` to the widget script:

```html
<script src="https://your-domain.com/loader.js" 
        data-client-id="your-client-id" 
        data-debug="true"></script>
```

This will output detailed console logs for troubleshooting.

## Security Considerations

1. **HTTPS Only**: Always use HTTPS in production
2. **API Key Security**: Never expose API keys in client-side code
3. **CORS Configuration**: Restrict origins in production
4. **Rate Limiting**: Implement rate limiting for API endpoints
5. **Input Validation**: Validate all user inputs
6. **Admin Authentication**: Add authentication for admin dashboard
7. **Regular Updates**: Keep dependencies updated

## Performance Optimization

1. **CDN**: Use CDN for widget files
2. **Caching**: Implement appropriate cache headers
3. **Minification**: Minify JavaScript and CSS
4. **Lazy Loading**: Load widget on demand
5. **Database Optimization**: Index Firebase queries
6. **Bundle Size**: Optimize widget bundle size

## Support and Maintenance

For ongoing support:
1. Monitor error logs and metrics
2. Keep dependencies updated
3. Regular security audits
4. Performance monitoring
5. User feedback collection
6. Feature updates and improvements

---

🎉 **Congratulations!** Your Virtual Assistant Widget system is now deployed and ready to help your users!

For additional support or feature requests, please refer to the project documentation or create an issue in the repository. 
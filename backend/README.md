# Virtual Assistant Backend

Node.js Express server that provides the API for the virtual assistant widget system.

## Environment Configuration

Create a `.env` file in the backend directory with the following variables:

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# Gemini AI Configuration (Required for AI functionality)
GEMINI_API_KEY=your_gemini_api_key_here

# Firebase Configuration (Optional - will use mock data if not configured)
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"your-project","private_key_id":"..."}

# Security (Optional)
JWT_SECRET=your_jwt_secret_for_admin_auth

# CORS Configuration (Optional - defaults to allow all)
ALLOWED_ORIGINS=http://localhost:3000,https://yourdomain.com
```

## Getting Started

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment**
   - Copy `.env.example` to `.env`
   - Add your Gemini API key (get one from [Google AI Studio](https://makersuite.google.com/app/apikey))
   - Optionally configure Firebase for production data storage

3. **Start Development Server**
   ```bash
   npm run dev
   ```

4. **Test the Service**
   - Health check: http://localhost:3001/health
   - Widget loader: http://localhost:3001/loader.js
   - Admin dashboard: http://localhost:3001/admin

## API Endpoints

### Widget Endpoints
- `GET /loader.js` - Main widget loader script
- `GET /widget.js?clientId=xxx` - Client-specific widget JavaScript
- `GET /widget.css?clientId=xxx` - Client-specific widget styles
- `GET /api/client/:clientId/config` - Public client configuration

### Chat Endpoints
- `POST /api/chat/:clientId` - Send chat message and get AI response

### Admin API
- `GET /api/admin/clients` - List all clients
- `POST /api/admin/clients` - Create new client
- `GET /api/admin/clients/:clientId` - Get client details
- `PUT /api/admin/clients/:clientId` - Update client configuration
- `DELETE /api/admin/clients/:clientId` - Delete client

### Utility
- `GET /health` - Service health check

## Data Storage

The backend supports two storage modes:

1. **Mock Mode** (Default) - Uses in-memory storage with demo data
2. **Firebase Mode** - Uses Firebase Firestore for production storage

To enable Firebase mode, provide the `FIREBASE_SERVICE_ACCOUNT_KEY` environment variable.

## Deployment

### Using Node.js
```bash
npm install
npm start
```

### Using Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3001
CMD ["npm", "start"]
```

### Using Vercel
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
  ]
}
```

### Using Railway/Heroku
1. Connect your GitHub repository
2. Set environment variables in the dashboard
3. Deploy

## Security Considerations

1. **CORS**: Configure `ALLOWED_ORIGINS` for production
2. **API Keys**: Never expose Gemini API keys in client-side code
3. **Rate Limiting**: Implement rate limiting for production use
4. **Authentication**: Add admin authentication for production admin dashboard

## Monitoring

- Use `/health` endpoint for health checks
- Monitor logs for errors and performance
- Set up alerts for service availability 
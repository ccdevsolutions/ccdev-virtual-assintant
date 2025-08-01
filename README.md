# Virtual Assistant Widget System

A multi-tenant embeddable virtual assistant widget that can be integrated into any website using a simple JavaScript snippet.

## Project Structure

```
├── backend/          # Node.js Express API server
├── widget/           # React widget frontend
├── admin/            # Admin dashboard (React)
├── loader/           # JavaScript loader and embed script
└── package.json      # Root workspace configuration
```

## Features

- 🚀 **Easy Integration**: Single script tag integration
- 🎨 **Customizable**: Configurable colors, avatars, messages
- 🏢 **Multi-tenant**: Support multiple clients with isolated configs
- 🤖 **AI-Powered**: Integrated with Google Gemini 1.5 Flash API
- 🧠 **Advanced Bot Configuration**: Custom instructions, knowledge base, personality settings
- 📚 **Smart Documentation**: Define bot expertise, restricted topics, and escalation rules
- ⚙️ **Fine-tuned Parameters**: Control response style, length, creativity, and more
- 📞 **Human Escalation**: Automatic handoff based on keywords and scenarios
- 📱 **Responsive**: Works on all devices and screen sizes
- ⚡ **Fast Loading**: Optimized widget loading and performance

## Quick Start

### 1. Install Dependencies
```bash
npm run install-all
```

### 2. Configure Environment
Create `.env` files in backend/ and admin/ directories with your Firebase and Gemini API credentials.

### 3. Start Development
```bash
npm run dev
```

### 4. Build for Production
```bash
npm run build
```

## Integration Example

Add this script to any website:

```html
<script src="https://your-domain.com/loader.js" data-client-id="your-client-id"></script>
```

## Configuration

Use the admin dashboard to configure:
- Assistant name and greeting
- Colors and branding
- Avatar images
- API keys and settings

## 🤖 Bot Configuration

Your virtual assistant can be extensively customized with:

- **Custom Instructions**: Define specific behavior and response patterns
- **Knowledge Base**: Add company information, FAQs, policies, and product details
- **Personality Settings**: Configure response style, tone, and communication approach
- **Advanced Parameters**: Control AI creativity, response length, and technical settings
- **Escalation Rules**: Set up automatic handoff to human agents based on keywords
- **Contact Integration**: Include support information and business hours

For comprehensive configuration examples and best practices, see [BOT_CONFIGURATION_GUIDE.md](BOT_CONFIGURATION_GUIDE.md).

## Deployment

See individual component README files for deployment instructions:
- [Backend Deployment](./backend/README.md)
- [Widget Deployment](./widget/README.md) 
- [Admin Dashboard](./admin/README.md)

## License

MIT 
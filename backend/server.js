const express = require('express');
const cors = require('cors');
const path = require('path');
const bodyParser = require('body-parser');
const helmet = require('helmet');
const compression = require('compression');
require('dotenv').config();

// Import services
const FirebaseService = require('./services/firebaseService');
const GeminiService = require('./services/geminiService');
const WidgetService = require('./services/widgetService');
const UserService = require('./services/userService');
const LeadService = require('./services/leadService');
const WhatsAppService = require('./services/whatsappService');

// Import middleware
const { authenticateToken, requireAdmin, requireOwnership, optionalAuth } = require('./middleware/auth');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');

const app = express();
const PORT = process.env.PORT || 3001;

// Rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs for auth routes
  message: { error: 'Too many authentication attempts, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: { error: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" },
  crossOriginEmbedderPolicy: false
}));
app.use(compression());
app.use(cors({
  origin: ['http://localhost:3002', 'http://localhost:3005', 'http://localhost:3001', 'http://localhost:3000', 'null'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Client-ID'],
  credentials: true
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Initialize services
const firebaseService = new FirebaseService();
const geminiService = new GeminiService();
const widgetService = new WidgetService();
const userService = new UserService(firebaseService);
const whatsappService = new WhatsAppService();
const leadService = new LeadService(firebaseService);
const AppointmentService = require('./services/appointmentService');
const appointmentService = new AppointmentService(firebaseService);

// Lead detection utility for chat conversations
async function detectAndCaptureLead(message, clientId, clientConfig, conversationId = null) {
  try {
    // Simple regex patterns to detect contact information
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    const phoneRegex = /(?:\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})/g;
    // Updated name regex to stop at email/contact keywords
    const nameRegex = /(?:my name is|i'm|i am|this is)\s+([a-zA-Z\s]+?)(?:\s+and|,|\.|my email|email|phone|contact|\s*$)/i;
    
    const emails = message.match(emailRegex);
    const phones = message.match(phoneRegex);
    const nameMatch = message.match(nameRegex);
    
    // Check if we have enough information to create a lead
    if (emails && emails.length > 0) {
      const leadData = {
        email: emails[0],
        phone: phones ? phones[0] : '',
        name: nameMatch ? nameMatch[1].trim() : '',
        message: message,
        source: 'bot_conversation',
        captureMethod: 'chat_detection',
        serviceInterest: 'chatbot-inquiry',
        botId: clientId,
        conversationId: conversationId // Store conversation ID for history retrieval
      };
      
      // Only create lead if we have at least email
      if (leadData.email) {
        console.log(`📧 Auto-detected lead from chat: ${leadData.email} via bot ${clientConfig.name}`);
        await leadService.createLead(leadData);
      }
    }
  } catch (error) {
    console.error('Error detecting lead from chat:', error);
    // Don't throw - this shouldn't break the chat flow
  }
}

// Appointment detection utility for chat conversations
async function detectAndCreateAppointment(message, clientId, clientConfig) {
  try {
    // Keywords that indicate appointment/booking intent
    const appointmentKeywords = [
      'book', 'booking', 'schedule', 'appointment', 'meeting', 'consultation', 
      'call', 'demo', 'session', 'time', 'available', 'when can we meet'
    ];
    
    // Check if message contains appointment-related keywords
    const hasAppointmentIntent = appointmentKeywords.some(keyword => 
      message.toLowerCase().includes(keyword.toLowerCase())
    );
    
    if (!hasAppointmentIntent) {
      return false;
    }
    
    // Extract potential contact information
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    const phoneRegex = /(?:\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})/g;
    // Updated name regex to stop at email/contact keywords
    const nameRegex = /(?:my name is|i'm|i am|this is|name:)\s+([a-zA-Z\s]+?)(?:\s+and|,|\.|my email|email|phone|contact|\s*$)/i;
    
    // Extract date/time patterns
    const dateRegex = /(?:tomorrow|next\s+(?:week|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)|(?:january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2}|\d{1,2}\/\d{1,2}\/\d{2,4}|\d{1,2}-\d{1,2}-\d{2,4})/i;
    const timeRegex = /(?:\d{1,2}:\d{2}\s*(?:am|pm)?|\d{1,2}\s*(?:am|pm)|morning|afternoon|evening)/i;
    
    const emails = message.match(emailRegex);
    const phones = message.match(phoneRegex);
    const nameMatch = message.match(nameRegex);
    const dateMatch = message.match(dateRegex);
    const timeMatch = message.match(timeRegex);
    
    // Only create appointment if we have sufficient information (email + booking intent)
    if (emails && emails.length > 0) {
      // Generate next business day if no specific date mentioned
      let appointmentDate = getNextBusinessDay();
      let appointmentTime = '14:00'; // Default to 2 PM
      
      // Try to parse specific date if mentioned
      if (dateMatch) {
        const dateStr = dateMatch[0].toLowerCase();
        if (dateStr.includes('tomorrow')) {
          const tomorrow = new Date();
          tomorrow.setDate(tomorrow.getDate() + 1);
          appointmentDate = tomorrow.toISOString().split('T')[0];
        } else if (dateStr.includes('next week')) {
          const nextWeek = new Date();
          nextWeek.setDate(nextWeek.getDate() + 7);
          appointmentDate = nextWeek.toISOString().split('T')[0];
        } else {
          // Handle specific day names (monday, tuesday, etc.)
          const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
          const dayName = dayNames.find(day => dateStr.includes(day));
          
          if (dayName) {
            const targetDayIndex = dayNames.indexOf(dayName);
            const today = new Date();
            const currentDayIndex = today.getDay();
            
            // Calculate days until the next occurrence of this day
            let daysToAdd = targetDayIndex - currentDayIndex;
            if (daysToAdd <= 0) {
              daysToAdd += 7; // If the day has passed this week, get next week's occurrence
            }
            
            const targetDate = new Date(today);
            targetDate.setDate(today.getDate() + daysToAdd);
            appointmentDate = targetDate.toISOString().split('T')[0];
          }
        }
      }
      
      // Try to parse specific time if mentioned
      if (timeMatch) {
        const timeStr = timeMatch[0].toLowerCase();
        if (timeStr.includes('morning')) {
          appointmentTime = '10:00';
        } else if (timeStr.includes('afternoon')) {
          appointmentTime = '14:00';
        } else if (timeStr.includes('evening')) {
          appointmentTime = '17:00';
        } else if (timeStr.match(/\d{1,2}:\d{2}/)) {
          // Extract actual time
          const timePattern = timeStr.match(/(\d{1,2}):(\d{2})/);
          if (timePattern) {
            appointmentTime = `${timePattern[1].padStart(2, '0')}:${timePattern[2]}`;
          }
        }
      }
      
      const appointmentData = {
        customerName: nameMatch ? nameMatch[1].trim() : 'Chat Visitor',
        customerEmail: emails[0],
        customerPhone: phones ? phones[0] : '',
        appointmentDate: appointmentDate,
        appointmentTime: appointmentTime,
        duration: 30, // Default 30 minutes
        meetingType: 'video', // Default to video call
        notes: `Auto-created from chat: "${message}"`,
        botId: clientId,
        timeZone: 'UTC'
      };
      
      console.log(`📅 Auto-creating appointment from chat: ${appointmentData.customerEmail} on ${appointmentDate} at ${appointmentTime}`);
      
      // Create the appointment
      const appointment = await appointmentService.createAppointment(appointmentData);
      
      console.log(`✅ Appointment created successfully: ${appointment.id}`);
      return true;
    }
    
    return false;
  } catch (error) {
    console.error('Error detecting/creating appointment from chat:', error);
    // Don't throw - this shouldn't break the chat flow
    return false;
  }
}


// Helper function to get next business day
function getNextBusinessDay() {
  const today = new Date();
  let nextDay = new Date(today);
  nextDay.setDate(today.getDate() + 1);
  
  // Skip weekends
  while (nextDay.getDay() === 0 || nextDay.getDay() === 6) {
    nextDay.setDate(nextDay.getDate() + 1);
  }
  
  return nextDay.toISOString().split('T')[0]; // YYYY-MM-DD format
}

// Serve static files with proper CORS and caching headers
const serveStaticWithHeaders = (route, dir, contentType) => {
  app.use(route, (req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Client-ID');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    next();
  }, express.static(dir, {
    setHeaders: (res) => {
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=3600');
    }
  }));
};

// Widget serving endpoints with improved headers
// Serve loader.js as a specific file
app.get('/loader.js', (req, res) => {
  res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Client-ID');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.sendFile(path.join(__dirname, '../loader/dist/loader.js'));
});

serveStaticWithHeaders(
  '/widget-build',
  path.join(__dirname, '../widget/dist'),
  'application/javascript; charset=utf-8'
);

// Serve static assets with improved headers
serveStaticWithHeaders(
  '/static',
  path.join(__dirname, '../landing/build/static'),
  'application/javascript; charset=utf-8'
);

// Serve manifest and icons with improved headers
app.use('/', (req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Client-ID');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  next();
}, express.static(path.join(__dirname, '../landing/public'), {
  setHeaders: (res) => {
    res.setHeader('Cache-Control', 'public, max-age=86400');
  }
}));

// Redirect /widget.js to /widget-build/widget.js for loader compatibility
app.get('/widget.js', (req, res) => {
  res.redirect('/widget-build/widget.js');
});

app.get('/widget.css', async (req, res) => {
  try {
    const clientId = req.query.clientId;
    const widgetCSS = await widgetService.generateWidgetCSS(clientId);
    res.setHeader('Content-Type', 'text/css');
    res.setHeader('Cache-Control', 'public, max-age=3600'); // Cache for 1 hour
    res.send(widgetCSS);
  } catch (error) {
    console.error('Error serving widget CSS:', error);
    res.status(500).send('/* Error loading widget styles */');
  }
});

// Client configuration endpoints
app.get('/api/client/:clientId/config', async (req, res) => {
  try {
    const config = await firebaseService.getClientConfig(req.params.clientId);
    if (!config) {
      return res.status(404).json({ error: 'Client not found' });
    }
    
    // Remove sensitive data before sending to widget (keep geminiApiKey server-side)
    const publicConfig = {
      name: config.name,
      greeting: config.greeting,
      primaryColor: config.primaryColor,
      avatarUrl: config.avatarUrl,
      position: config.position || 'bottom-right',
      // Enhanced configuration (excluding sensitive data)
      customInstructions: config.customInstructions,
      knowledgeBase: config.knowledgeBase,
      expertiseAreas: config.expertiseAreas,
      responseStyle: config.responseStyle,
      responseLength: config.responseLength,
      personality: config.personality,
      maxTokens: config.maxTokens,
      temperature: config.temperature,
      restrictedTopics: config.restrictedTopics,
      fallbackResponses: config.fallbackResponses,
      supportContact: config.supportContact,
      businessHours: config.businessHours,
      escalationKeywords: config.escalationKeywords
    };
    
    res.json(publicConfig);
  } catch (error) {
    console.error('Error fetching client config:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Chat endpoints
app.post('/api/chat/:clientId', async (req, res) => {
  try {
    const { message, conversationId } = req.body;
    const clientId = req.params.clientId;

    console.log(`💬 Chat Request - Client: ${clientId}, Message: "${message}"`);

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Get client config for personalization
    const clientConfig = await firebaseService.getClientConfig(clientId);
    if (!clientConfig) {
      console.log(`❌ Client not found: ${clientId}`);
      return res.status(404).json({ error: 'Client not found' });
    }

    console.log(`✅ Client config loaded: ${clientConfig.name}`);

    // Generate AI response with conversation history context
    const response = await geminiService.generateResponse(
      message, 
      clientConfig, 
      conversationId,
      firebaseService
    );

    console.log(`🤖 AI Response: "${response?.substring(0, 100)}..."`);

    // Check for lead information in the user message
    await detectAndCaptureLead(message, clientId, clientConfig, conversationId);
    
    // Check for appointment requests in the user message
    const appointmentDetected = await detectAndCreateAppointment(message, clientId, clientConfig);

    // Store conversation if needed
    if (conversationId) {
      await firebaseService.saveConversation(clientId, conversationId, {
        userMessage: message,
        assistantResponse: response,
        timestamp: new Date().toISOString()
      });
    }

    res.json({ 
      response,
      conversationId: conversationId || `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    });
  } catch (error) {
    console.error('Error processing chat message:', error);
    res.status(500).json({ error: 'Failed to process message' });
  }
});

// =============================================================================
// ADMIN/CLIENT MANAGEMENT ROUTES (Protected)
// =============================================================================

// Admin API endpoints - require authentication
app.get('/api/admin/clients', authenticateToken(userService), async (req, res) => {
  try {
    const { owner, filter } = req.query;
    
    if (req.user.role === 'admin') {
      // Admin can see all clients with owner information
      const clients = await userService.getAllClientsWithOwners();
      
      // Apply filters if provided
      let filteredClients = clients;
      
      if (owner && owner !== 'all') {
        filteredClients = clients.filter(client => client.ownerId === owner);
      }
      
      if (filter) {
        const searchTerm = filter.toLowerCase();
        filteredClients = filteredClients.filter(client => 
          client.name?.toLowerCase().includes(searchTerm) ||
          client.ownerInfo?.name?.toLowerCase().includes(searchTerm) ||
          client.ownerInfo?.email?.toLowerCase().includes(searchTerm)
        );
      }
      
      res.json(filteredClients);
    } else {
      // Regular users see only their clients
      const userClients = await userService.getUserClients(req.user.id);
      res.json(userClients);
    }
  } catch (error) {
    console.error('Error fetching clients:', error);
    res.status(500).json({ error: 'Failed to fetch clients' });
  }
});

app.post('/api/admin/clients', authenticateToken(userService), async (req, res) => {
  try {
    const clientData = req.body;
    
    // Create client with owner information
    const ownerInfo = {
      name: `${req.user.firstName} ${req.user.lastName}`,
      email: req.user.email,
      role: req.user.role
    };
    
    const clientId = await firebaseService.createClient(clientData, req.user.id, ownerInfo);
    
    // Associate client with user
    await userService.addClientToUser(req.user.id, clientId);
    
    res.json({ clientId, ...clientData, ownerId: req.user.id, ownerInfo });
  } catch (error) {
    console.error('Error creating client:', error);
    res.status(500).json({ error: 'Failed to create client' });
  }
});

app.put('/api/admin/clients/:clientId', authenticateToken(userService), requireOwnership(userService), async (req, res) => {
  try {
    const clientId = req.params.clientId;
    const updates = req.body;
    await firebaseService.updateClient(clientId, updates);
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating client:', error);
    res.status(500).json({ error: 'Failed to update client' });
  }
});

app.delete('/api/admin/clients/:clientId', authenticateToken(userService), requireOwnership(userService), async (req, res) => {
  try {
    const clientId = req.params.clientId;
    
    // Remove client from user's list
    await userService.removeClientFromUser(req.user.id, clientId);
    
    // Delete the client
    await firebaseService.deleteClient(clientId);
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting client:', error);
    res.status(500).json({ error: 'Failed to delete client' });
  }
});

app.get('/api/admin/clients/:clientId', authenticateToken(userService), requireOwnership(userService), async (req, res) => {
  try {
    const config = await firebaseService.getClientConfig(req.params.clientId);
    if (!config) {
      return res.status(404).json({ error: 'Client not found' });
    }
    res.json(config);
  } catch (error) {
    console.error('Error fetching client:', error);
    res.status(500).json({ error: 'Failed to fetch client' });
  }
});

// WhatsApp webhook endpoint for receiving messages
app.post('/api/webhooks/whatsapp/:clientId', async (req, res) => {
  try {
    const { clientId } = req.params;
    const { Body, From, To } = req.body;

    console.log(`📱 WhatsApp Message - Client: ${clientId}, From: ${From}, Message: "${Body}"`);

    if (!Body || !From) {
      return res.status(400).json({ error: 'Missing required WhatsApp fields' });
    }

    // Get client config
    const clientConfig = await firebaseService.getClientConfig(clientId);
    if (!clientConfig) {
      console.log(`❌ Client not found: ${clientId}`);
      return res.status(404).json({ error: 'Client not found' });
    }

    // Check if WhatsApp is enabled for this client
    if (!clientConfig.channels?.whatsapp?.enabled) {
      console.log(`❌ WhatsApp not enabled for client: ${clientId}`);
      return res.status(400).json({ error: 'WhatsApp not enabled for this client' });
    }

    // Generate AI response
    const response = await geminiService.generateResponse(
      Body, 
      clientConfig, 
      `whatsapp_${From}_${Date.now()}`
    );

    console.log(`🤖 WhatsApp AI Response: "${response?.substring(0, 100)}..."`);

    // Send response back to WhatsApp via Business API
    let sendResult = { success: false };
    
    if (clientConfig.channels?.whatsapp?.accessToken) {
      try {
        // Extract phone number ID from configuration or use default logic
        const phoneNumberId = clientConfig.channels.whatsapp.phoneNumberId || 
                             clientConfig.channels.whatsapp.phoneNumber?.replace(/[+\s-]/g, '');
        
        if (!phoneNumberId) {
          console.log('⚠️ No phone number ID configured, cannot send WhatsApp response');
        } else {
          sendResult = await whatsappService.sendTextMessage(
            From, 
            response, 
            clientConfig.channels.whatsapp.accessToken,
            phoneNumberId
          );
          
          if (sendResult.success) {
            console.log(`✅ WhatsApp response sent successfully - Message ID: ${sendResult.messageId}`);
          } else {
            console.log(`❌ Failed to send WhatsApp response: ${sendResult.error}`);
          }
        }
      } catch (error) {
        console.error('❌ WhatsApp send error:', error);
        sendResult = { success: false, error: error.message };
      }
    } else {
      console.log('⚠️ WhatsApp access token not configured, cannot send response');
    }

    // Store conversation with delivery status
    await firebaseService.saveConversation(clientId, `whatsapp_${From}_${Date.now()}`, {
      platform: 'whatsapp',
      userMessage: Body,
      userPhone: From,
      assistantResponse: response,
      deliveryStatus: sendResult.success ? 'sent' : 'failed',
      deliveryError: sendResult.error || null,
      messageId: sendResult.messageId || null,
      timestamp: new Date().toISOString()
    });

    res.status(200).json({ 
      success: true, 
      message: 'WhatsApp message processed',
      clientId,
      response,
      delivered: sendResult.success,
      deliveryError: sendResult.error || null
    });

  } catch (error) {
    console.error('WhatsApp webhook error:', error);
    res.status(500).json({ error: 'Failed to process WhatsApp message' });
  }
});

// WhatsApp webhook verification (required by WhatsApp)
app.get('/api/webhooks/whatsapp/:clientId', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  console.log(`📋 WhatsApp Webhook Verification - Client: ${req.params.clientId}`);

  // TODO: Verify the token against client configuration
  if (mode === 'subscribe' && token) {
    console.log('✅ WhatsApp webhook verified');
    res.status(200).send(challenge);
  } else {
    console.log('❌ WhatsApp webhook verification failed');
    res.sendStatus(403);
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    services: {
      firebase: firebaseService.isConnected(),
      gemini: process.env.GEMINI_API_KEY ? true : false
    }
  });
});

// Widget component is now served statically from /widget-build/widget.js

// Serve demo page
app.use('/demo', express.static(path.join(__dirname, '../demo')));

// Serve static files for admin dashboard and widget builds
app.use('/admin', express.static(path.join(__dirname, '../admin/dist')));
app.use('/widget-build', express.static(path.join(__dirname, '../widget/dist')));

// Serve landing page
app.use('/', express.static(path.join(__dirname, '../landing/build')));

// =============================================================================
// AUTHENTICATION ROUTES
// =============================================================================

// Validation rules
const registerValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('firstName').trim().isLength({ min: 2 }).withMessage('First name must be at least 2 characters'),
  body('lastName').trim().isLength({ min: 2 }).withMessage('Last name must be at least 2 characters')
];

const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
];

// Helper function to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
};

// Register new user
app.post('/api/auth/register', authLimiter, registerValidation, handleValidationErrors, async (req, res) => {
  try {
    const { email, password, firstName, lastName } = req.body;
    
    const user = await userService.registerUser({
      email,
      password,
      firstName,
      lastName
    });

    res.status(201).json({
      message: 'User registered successfully',
      user
    });
  } catch (error) {
    console.error('Registration error:', error);
    
    if (error.message.includes('already exists')) {
      return res.status(409).json({ error: error.message });
    }
    
    if (error.message.includes('Validation failed')) {
      return res.status(400).json({ error: error.message });
    }

    res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
});

// Login user
app.post('/api/auth/login', authLimiter, loginValidation, handleValidationErrors, async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const result = await userService.loginUser(email, password);

    res.json({
      message: 'Login successful',
      user: result.user,
      token: result.token
    });
  } catch (error) {
    console.error('Login error:', error);
    
    if (error.message === 'Invalid credentials') {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
});

// Get current user profile
app.get('/api/auth/me', authenticateToken(userService), async (req, res) => {
  try {
    const user = await userService.getUserById(req.user.id);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({ error: 'Failed to get user profile' });
  }
});

// Update user profile
app.put('/api/auth/profile', authenticateToken(userService), async (req, res) => {
  try {
    const { firstName, lastName, email } = req.body;
    const updates = {};
    
    if (firstName) updates.firstName = firstName.trim();
    if (lastName) updates.lastName = lastName.trim();
    if (email) updates.email = email.toLowerCase().trim();

    const updatedUser = await userService.updateUser(req.user.id, updates);
    const { password, ...userWithoutPassword } = updatedUser;
    
    res.json({
      message: 'Profile updated successfully',
      user: userWithoutPassword
    });
  } catch (error) {
    console.error('Update profile error:', error);
    
    if (error.message.includes('Validation failed')) {
      return res.status(400).json({ error: error.message });
    }

    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Change password
app.put('/api/auth/password', authenticateToken(userService), async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters long' });
    }

    // Get current user
    const user = await userService.getUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify current password
    const isCurrentPasswordValid = await userService.comparePassword(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    // Update password
    await userService.updateUser(req.user.id, { password: newPassword });
    
    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Failed to change password' });
  }
});

// =============================================================================
// APPOINTMENT MANAGEMENT ROUTES
// =============================================================================

// Create a new appointment (public endpoint with optional authentication)
app.post('/api/appointments', 
  generalLimiter,
  optionalAuth(userService),
  AppointmentService.getValidationRules(),
  async (req, res) => {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      // Create appointment with user association if available
      const appointmentData = {
        ...req.body,
        // Associate with authenticated user if available, otherwise null for public bookings
        userId: req.user?.id || null
      };
      
      const appointment = await appointmentService.createAppointment(appointmentData);
      
      res.status(201).json({
        success: true,
        message: 'Appointment created successfully',
        appointment: {
          id: appointment.id,
          customerName: appointment.customerName,
          customerEmail: appointment.customerEmail,
          appointmentDate: appointment.appointmentDate,
          appointmentTime: appointment.appointmentTime,
          duration: appointment.duration,
          meetingType: appointment.meetingType,
          status: appointment.status,
          timestamp: appointment.timestamp
        }
      });
    } catch (error) {
      console.error('Create appointment error:', error);
      res.status(500).json({ 
        error: 'Failed to create appointment',
        message: error.message 
      });
    }
  }
);

// Get all appointments (protected - requires authentication)
app.get('/api/appointments', authenticateToken(userService), async (req, res) => {
  try {
    const filters = {
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      status: req.query.status,
      meetingType: req.query.meetingType,
      botId: req.query.botId
    };

    // Remove undefined filters
    Object.keys(filters).forEach(key => {
      if (filters[key] === undefined) {
        delete filters[key];
      }
    });

    // For admins, show all appointments; for regular users, filter by user ID
    const userId = req.user.role === 'admin' ? null : req.user.id;
    const appointments = await appointmentService.getAppointments(userId, filters);
    
    res.json({
      success: true,
      appointments,
      total: appointments.length
    });
  } catch (error) {
    console.error('Error fetching appointments:', error);
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
});

// Get appointment statistics (protected)
app.get('/api/appointments/stats', authenticateToken(userService), async (req, res) => {
  try {
    const filters = {
      startDate: req.query.startDate,
      endDate: req.query.endDate
    };

    // Remove undefined filters
    Object.keys(filters).forEach(key => {
      if (filters[key] === undefined) {
        delete filters[key];
      }
    });

    // For admins, show all appointment stats; for regular users, filter by user ID
    const userId = req.user.role === 'admin' ? null : req.user.id;
    const stats = await appointmentService.getAppointmentStats(userId, filters);
    
    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Error fetching appointment stats:', error);
    res.status(500).json({ error: 'Failed to fetch appointment statistics' });
  }
});

// Get available time slots for a date (protected)
app.get('/api/appointments/available-slots/:date', authenticateToken(userService), async (req, res) => {
  try {
    const { date } = req.params;
    const duration = parseInt(req.query.duration) || 30;
    
    const availableSlots = await appointmentService.getAvailableTimeSlots(date, duration);
    
    res.json({
      success: true,
      date,
      duration,
      availableSlots
    });
  } catch (error) {
    console.error('Error fetching available slots:', error);
    res.status(500).json({ error: 'Failed to fetch available time slots' });
  }
});

// Update appointment status (protected)
app.put('/api/appointments/:appointmentId', authenticateToken(userService), async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const updates = req.body;
    
    await appointmentService.updateAppointment(appointmentId, updates);
    
    res.json({
      success: true,
      message: 'Appointment updated successfully'
    });
  } catch (error) {
    console.error('Error updating appointment:', error);
    res.status(500).json({ error: 'Failed to update appointment' });
  }
});

// Cancel appointment (protected)
app.delete('/api/appointments/:appointmentId', authenticateToken(userService), async (req, res) => {
  try {
    const { appointmentId } = req.params;
    
    await appointmentService.cancelAppointment(appointmentId);
    
    res.json({
      success: true,
      message: 'Appointment cancelled successfully'
    });
  } catch (error) {
    console.error('Error cancelling appointment:', error);
    res.status(500).json({ error: 'Failed to cancel appointment' });
  }
});

// =============================================================================
// LEAD MANAGEMENT ROUTES
// =============================================================================

// Create a new lead (public endpoint)
app.post('/api/leads', 
  generalLimiter,
  leadService.getValidationRules(),
  async (req, res) => {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      // Create lead
      const lead = await leadService.createLead(req.body);
      
      // Send notifications (async, don't wait)
      leadService.sendLeadNotification(lead).catch(error => {
        console.error('Failed to send lead notification:', error);
      });

      res.status(201).json({
        success: true,
        message: 'Lead created successfully',
        lead: {
          id: lead.id,
          name: lead.name,
          email: lead.email,
          serviceInterest: lead.serviceInterest,
          timestamp: lead.timestamp
        }
      });
    } catch (error) {
      console.error('Create lead error:', error);
      res.status(500).json({ 
        error: 'Failed to create lead',
        message: error.message 
      });
    }
  }
);

// Get all leads (protected - requires authentication)
app.get('/api/leads', authenticateToken(userService), async (req, res) => {
  try {
    const filters = {
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      source: req.query.source,
      status: req.query.status,
      serviceInterest: req.query.serviceInterest
    };

    // Remove undefined filters
    Object.keys(filters).forEach(key => {
      if (filters[key] === undefined) {
        delete filters[key];
      }
    });

    // For admins, show all leads; for regular users, filter by user ID
    const userId = req.user.role === 'admin' ? null : req.user.id;
    const leads = await leadService.getLeads(userId, filters);
    
    res.json({
      success: true,
      leads,
      total: leads.length
    });
  } catch (error) {
    console.error('Get leads error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch leads',
      message: error.message 
    });
  }
});

// Get lead statistics (protected) - MUST be before :leadId route
app.get('/api/leads/stats', authenticateToken(userService), async (req, res) => {
  try {
    const filters = {
      startDate: req.query.startDate,
      endDate: req.query.endDate
    };

    // Remove undefined filters
    Object.keys(filters).forEach(key => {
      if (filters[key] === undefined) {
        delete filters[key];
      }
    });

    // For admins, show all lead stats; for regular users, filter by user ID
    const userId = req.user.role === 'admin' ? null : req.user.id;
    const stats = await leadService.getLeadStats(userId, filters);
    
    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Get lead stats error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch lead statistics',
      message: error.message 
    });
  }
});

// Export leads as CSV (protected) - MUST be before :leadId route
app.get('/api/leads/export/csv', authenticateToken(userService), async (req, res) => {
  try {
    const filters = {
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      source: req.query.source,
      status: req.query.status,
      serviceInterest: req.query.serviceInterest
    };

    // Remove undefined filters
    Object.keys(filters).forEach(key => {
      if (filters[key] === undefined) {
        delete filters[key];
      }
    });

    // For admins, show all leads; for regular users, filter by user ID
    const userId = req.user.role === 'admin' ? null : req.user.id;
    const leads = await leadService.getLeads(userId, filters);
    const csvContent = leadService.exportToCSV(leads);
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="leads-${new Date().toISOString().split('T')[0]}.csv"`);
    res.send(csvContent);
  } catch (error) {
    console.error('Export leads error:', error);
    res.status(500).json({ 
      error: 'Failed to export leads',
      message: error.message 
    });
  }
});

// Test webhook endpoint (protected)
app.post('/api/leads/webhook/test', authenticateToken(userService), async (req, res) => {
  try {
    const { webhookUrl, sampleData } = req.body;
    
    // TODO: Implement webhook testing
    console.log('Testing webhook:', webhookUrl, sampleData);
    
    res.json({
      success: true,
      message: 'Webhook test completed',
      result: 'OK'
    });
  } catch (error) {
    console.error('Test webhook error:', error);
    res.status(500).json({ 
      error: 'Failed to test webhook',
      message: error.message 
    });
  }
});

// Get lead details with conversation history
app.get('/api/leads/:leadId/details', authenticateToken(userService), async (req, res) => {
  try {
    const { leadId } = req.params;
    
    // Get the lead data
    const lead = await leadService.getLead(leadId);
    
    if (!lead) {
      return res.status(404).json({ error: 'Lead not found' });
    }
    
    // Get conversation history if conversation ID exists
    let conversationHistory = [];
    if (lead.conversationId && lead.botId) {
      try {
        conversationHistory = await firebaseService.getConversation(lead.botId, lead.conversationId);
        console.log(`📜 Retrieved ${conversationHistory.length} messages for lead ${leadId}`);
      } catch (error) {
        console.warn('Could not retrieve conversation history for lead:', leadId, error);
      }
    }
    
    res.json({
      lead,
      conversationHistory
    });
  } catch (error) {
    console.error('Get lead details error:', error);
    res.status(500).json({ 
      error: 'Failed to get lead details',
      message: error.message 
    });
  }
});

// =============================================================================
// USER MANAGEMENT ROUTES (Protected)
// =============================================================================

// Get user's clients
app.get('/api/user/clients', authenticateToken(userService), async (req, res) => {
  try {
    const userClients = await userService.getUserClients(req.user.id);
    res.json(userClients);
  } catch (error) {
    console.error('Get user clients error:', error);
    res.status(500).json({ error: 'Failed to get user clients' });
  }
});

// Get all users (for owner filtering dropdown) - admin only
app.get('/api/admin/users', authenticateToken(userService), requireAdmin, async (req, res) => {
  try {
    const users = await userService.getAllUsers();
    
    // Return simplified user info for dropdown
    const userList = users.map(user => ({
      id: user.id,
      name: `${user.firstName} ${user.lastName}`,
      email: user.email,
      role: user.role
    }));
    
    res.json(userList);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Fallback for admin dashboard (SPA routing)
app.get('/admin/*', (req, res) => {
  res.sendFile(path.join(__dirname, '../admin/dist/index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Virtual Assistant Backend running on port ${PORT}`);
  console.log(`📊 Admin Dashboard: http://localhost:${PORT}/admin`);
  console.log(`🔧 Health Check: http://localhost:${PORT}/health`);
  console.log(`📱 Widget Loader: http://localhost:${PORT}/loader.js`);
});

module.exports = app; 
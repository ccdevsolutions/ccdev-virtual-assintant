const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

class FirebaseService {
  constructor() {
    // In-memory storage for when Firebase is not available
    this.mockClients = new Map();
    
    // Initialize demo client configuration
    this.demoClient = {
      id: 'demo',
      name: 'AssistantAI Demo',
      greeting: "👋 Hi! I'm your AI assistant. I can help you learn more about our service, pricing plans, or how to get started. What would you like to know?",
      primaryColor: '#667eea',
      avatarUrl: 'https://ui-avatars.com/api/?name=AI+Assistant&background=667eea&color=fff',
      position: 'bottom-right',
      customInstructions: `You are a helpful AI assistant for AssistantAI, a service that provides AI-powered chat widgets for websites.

Key Information:
- We offer three plans: Starter ($19/mo), Professional ($49/mo), and Enterprise (custom pricing)
- Our widget is easy to install with a single line of code
- Features include AI chat, customization, analytics, and enterprise security
- We offer a 14-day free trial on all plans
- 24/7 customer support is available

Please be friendly, concise, and helpful. If asked about technical details, provide clear explanations.`,
      expertiseAreas: [
        'Product features',
        'Pricing plans',
        'Technical integration',
        'Customization options',
        'Security features'
      ],
      responseStyle: 'friendly and professional',
      responseLength: 'concise',
      personality: 'helpful and knowledgeable',
      maxTokens: 150,
      temperature: 0.7
    };
    
    // Add demo client to mock storage
    this.mockClients.set('demo', this.demoClient);

    // Initialize Firebase if credentials are provided (only if not already initialized)
    if (!admin.apps.length) {
      if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
        try {
          admin.initializeApp({
            credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY))
          });
          this.db = admin.firestore();
          console.log('✅ Firebase initialized successfully');
        } catch (error) {
          console.error('❌ Failed to initialize Firebase:', error);
          this.db = null;
        }
      } else {
        // Try to load from file if exists
        const keyPath = path.join(__dirname, '..', 'assistant-75b5d-firebase-adminsdk-fbsvc-a0310c4ca5.json');
        if (fs.existsSync(keyPath)) {
          try {
            const serviceAccount = require(keyPath);
            admin.initializeApp({
              credential: admin.credential.cert(serviceAccount)
            });
            this.db = admin.firestore();
            console.log('✅ Firebase initialized successfully from file');
          } catch (error) {
            console.error('❌ Failed to initialize Firebase from file:', error);
            this.db = null;
          }
        } else {
          console.log('⚠️ Firebase credentials not found - using mock data');
          this.db = null;
        }
      }
    } else {
      // Firebase already initialized, use existing instance
      this.db = admin.firestore();
      console.log('✅ Firebase already initialized - using existing instance');
    }
  }

  isConnected() {
    return !!this.db;
  }

  getFirestore() {
    return this.db;
  }

  async getClientConfig(clientId) {
    try {
      if (this.db) {
        const doc = await this.db.collection('clients').doc(clientId).get();
        if (!doc.exists) {
          return null;
        }
        return { id: doc.id, ...doc.data() };
      } else {
        // Use mock storage when Firebase is not configured
        const client = this.mockClients.get(clientId);
        return client || null;
      }
    } catch (error) {
      console.error('Error getting client config:', error);
      // Fallback to mock storage
      const client = this.mockClients.get(clientId);
      return client || null;
    }
  }

  async getAllClients() {
    try {
      if (this.db) {
        const snapshot = await this.db.collection('clients').get();
        const clients = [];
        snapshot.forEach(doc => {
          clients.push({ id: doc.id, ...doc.data() });
        });
        return clients;
      } else {
        // Return all clients from mock storage when Firebase is not configured
        console.log('Using mock storage - found clients:', this.mockClients.size);
        return Array.from(this.mockClients.values());
      }
    } catch (error) {
      console.error('Error fetching all clients:', error);
      // Return all clients from mock storage as fallback
      return Array.from(this.mockClients.values());
    }
  }

  async createClient(clientData, ownerId = null, ownerInfo = null) {
    try {
      const clientId = `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const now = new Date().toISOString();
      
      const newClient = {
        ...clientData,
        id: clientId,
        ownerId: ownerId,
        ownerInfo: ownerInfo, // Store owner name/email for easy display
        createdAt: now,
        updatedAt: now
      };

      if (this.db) {
        await this.db.collection('clients').doc(clientId).set(newClient);
        console.log('Client created in Firebase:', clientId);
      } else {
        // Store in mock storage when Firebase is not configured
        this.mockClients.set(clientId, newClient);
        console.log('Client created in mock storage:', clientId);
      }

      return clientId;
    } catch (error) {
      console.error('Error creating client:', error);
      throw error;
    }
  }

  async updateClient(clientId, updates) {
    try {
      const updateData = {
        ...updates,
        updatedAt: new Date().toISOString()
      };

      if (this.db) {
        await this.db.collection('clients').doc(clientId).update(updateData);
        console.log('Client updated in Firebase:', clientId);
      } else {
        // Update in mock storage when Firebase is not configured
        const existingClient = this.mockClients.get(clientId);
        if (existingClient) {
          const updatedClient = { ...existingClient, ...updateData };
          this.mockClients.set(clientId, updatedClient);
          console.log('Client updated in mock storage:', clientId);
        } else {
          throw new Error('Client not found');
        }
      }
    } catch (error) {
      console.error('Error updating client:', error);
      throw error;
    }
  }

  async deleteClient(clientId) {
    try {
      if (this.db) {
        await this.db.collection('clients').doc(clientId).delete();
      } else {
        // When Firebase is not configured, just log the deletion
        console.log('Mock client deleted:', clientId);
      }
    } catch (error) {
      console.error('Error deleting client:', error);
      throw error;
    }
  }

  async saveConversation(clientId, conversationId, messageData) {
    try {
      const conversationPath = `conversations/${clientId}/${conversationId}`;
      const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      if (this.db) {
        await this.db.collection(conversationPath).doc(messageId).set(messageData);
      } else {
        // When Firebase is not configured, just log the conversation
        console.log('Mock conversation saved:', { clientId, conversationId, messageData });
      }
    } catch (error) {
      console.error('Error saving conversation:', error);
      // Don't throw error for conversation saving failures
    }
  }

  async getConversation(clientId, conversationId) {
    try {
      if (this.db) {
        const conversationPath = `conversations/${clientId}/${conversationId}`;
        const snapshot = await this.db.collection(conversationPath)
          .orderBy('timestamp', 'asc')
          .get();
        
        const messages = [];
        snapshot.forEach(doc => {
          messages.push({ id: doc.id, ...doc.data() });
        });
        return messages;
      } else {
        // When Firebase is not configured, return empty conversation
        return [];
      }
    } catch (error) {
      console.error('Error fetching conversation:', error);
      return [];
    }
  }
}

module.exports = FirebaseService; 
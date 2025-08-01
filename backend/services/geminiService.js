const { GoogleGenerativeAI } = require('@google/generative-ai');

class GeminiService {
  constructor() {
    this.isConfigured = false;
    this.genAI = null;
    this.init();
  }

  init() {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (apiKey) {
        this.genAI = new GoogleGenerativeAI(apiKey);
        this.isConfigured = true;
        console.log('✅ Gemini AI initialized successfully');
      } else {
        console.log('⚠️  Gemini API key not found in environment variables');
      }
    } catch (error) {
      console.error('❌ Gemini initialization failed:', error.message);
      this.isConfigured = false;
    }
  }

  isConfigured() {
    return process.env.GEMINI_API_KEY ? true : false;
  }

  async generateResponse(message, clientConfig, conversationId = null, firebaseService = null) {
    try {
      // Use client-specific API key if available, otherwise fall back to system default
      const apiKey = clientConfig.geminiApiKey || process.env.GEMINI_API_KEY;
      
      if (!apiKey) {
        return "I'm sorry, but the AI service is not properly configured. Please contact the website administrator.";
      }

      // Initialize Gemini with client-specific or default API key
      const genAI = new GoogleGenerativeAI(apiKey);
      
      // Configure generation parameters
      const generationConfig = {
        maxOutputTokens: parseInt(clientConfig.maxTokens) || 500,
        temperature: parseFloat(clientConfig.temperature) || 0.7,
      };
      
      const model = genAI.getGenerativeModel({ 
        model: "gemini-1.5-flash",
        generationConfig
      });

      // Create system prompt based on client configuration
      const systemPrompt = this.createSystemPrompt(clientConfig);
      
      // Load conversation history if available
      let conversationHistory = [];
      if (conversationId && firebaseService) {
        try {
          const existingMessages = await firebaseService.getConversation(clientConfig.id, conversationId);
          if (existingMessages && existingMessages.length > 0) {
            // Convert stored messages to Gemini format
            conversationHistory = this.convertToGeminiHistory(existingMessages);
            console.log(`💭 Loaded ${existingMessages.length} previous messages for conversation context`);
          }
        } catch (error) {
          console.warn('Could not load conversation history:', error);
        }
      }
      
      // Create the full conversation structure with history
      const conversation = [
        { role: "user", parts: [{ text: systemPrompt }] },
        { role: "model", parts: [{ text: "I understand my role and instructions. I'm ready to help!" }] },
        ...conversationHistory, // Include previous conversation history
        { role: "user", parts: [{ text: message }] }
      ];

      // Generate response using chat format with full conversation context
      const chat = model.startChat({
        history: conversation.slice(0, -1) // All history except the current message
      });
      
      const result = await chat.sendMessage(message);
      const response = result.response;
      const text = response.text();

      // Debug logging
      console.log('🤖 AI Response Generated:', text?.substring(0, 100) + '...');
      if (conversationHistory.length > 0) {
        console.log(`🧠 Response generated with ${conversationHistory.length} previous messages in context`);
      }

      return text || "I'm sorry, I couldn't generate a response. Please try again.";

    } catch (error) {
      console.error('Error generating Gemini response:', error);
      
      // Return helpful error messages based on error type
      if (error.message.includes('API_KEY')) {
        return "I'm sorry, but there seems to be an issue with the AI configuration. Please contact support.";
      } else if (error.message.includes('QUOTA_EXCEEDED') || error.message.includes('exceeded your current quota') || error.status === 429) {
        return "I'm sorry, but the AI service is temporarily unavailable due to daily usage limits. Please try again tomorrow or contact support about upgrading your plan.";
      } else if (error.message.includes('SAFETY')) {
        return "I'm sorry, but I can't respond to that type of message. Please try rephrasing your question.";
      } else {
        return "I'm sorry, I'm having trouble responding right now. Please try again in a moment.";
      }
    }
  }

  createSystemPrompt(clientConfig) {
    const assistantName = clientConfig.name || 'Assistant';
    const greeting = clientConfig.greeting || 'Hello! How can I help you today?';
    
    // Base system prompt
    let systemPrompt = `You are ${assistantName}, a helpful virtual assistant.`;
    
    // Add identity clarification
    systemPrompt += `\n\nIMPORTANT: Your name is "${assistantName}". When referring to yourself or when users ask about you, always use "${assistantName}" as your name. When helping users, refer to the platform/product as "this virtual assistant platform" or "the chatbot system" instead of using specific product names from your knowledge base.`;
    
    // Add custom instructions if provided
    if (clientConfig.customInstructions) {
      systemPrompt += `\n\nCUSTOM INSTRUCTIONS:\n${clientConfig.customInstructions}`;
    }
    
    // Add knowledge base if provided
    if (clientConfig.knowledgeBase) {
      systemPrompt += `\n\nKNOWLEDGE BASE:\nUse the following information to answer questions:\n${clientConfig.knowledgeBase}`;
    }
    
    // Add expertise areas
    if (clientConfig.expertiseAreas) {
      systemPrompt += `\n\nEXPERTISE AREAS:\nYou specialize in: ${clientConfig.expertiseAreas}`;
    }
    
    // Add personality settings
    if (clientConfig.personality) {
      systemPrompt += `\n\nPERSONALITY:\n${clientConfig.personality}`;
    }
    
    // Add response style guidelines
    const responseStyle = clientConfig.responseStyle || 'professional';
    const responseLength = clientConfig.responseLength || 'balanced';
    
    systemPrompt += `\n\nRESPONSE GUIDELINES:`;
    
    // Response style
    switch (responseStyle) {
      case 'friendly':
        systemPrompt += `\n- Use a friendly, casual, and approachable tone`;
        break;
      case 'formal':
        systemPrompt += `\n- Maintain a formal, business-appropriate tone`;
        break;
      case 'technical':
        systemPrompt += `\n- Use technical language and be precise and detailed`;
        break;
      case 'conversational':
        systemPrompt += `\n- Be conversational and engaging, like talking to a friend`;
        break;
      default: // professional
        systemPrompt += `\n- Maintain a professional, helpful, and courteous tone`;
    }
    
    // Response length
    switch (responseLength) {
      case 'concise':
        systemPrompt += `\n- Keep responses brief and to the point`;
        break;
      case 'detailed':
        systemPrompt += `\n- Provide comprehensive, detailed explanations`;
        break;
      default: // balanced
        systemPrompt += `\n- Provide balanced responses - not too short, not too long`;
    }
    
    // Add general guidelines
    systemPrompt += `\n- Stay in character as ${assistantName}`;
    systemPrompt += `\n- Be helpful, accurate, and honest`;
    systemPrompt += `\n- If you don't know something, say so clearly`;
    
    // Add lead capture guidelines
    systemPrompt += `\n\nLEAD CAPTURE GUIDELINES:`;
    systemPrompt += `\n- When users provide contact information (name, email, phone), politely acknowledge it`;
    systemPrompt += `\n- If someone shows interest in services, gently ask for their contact details to follow up`;
    systemPrompt += `\n- Be natural about collecting leads - don't be pushy`;
    systemPrompt += `\n- Thank users who provide contact information and let them know someone will follow up`;
    
    // Add appointment booking guidelines
    systemPrompt += `\n\nAPPOINTMENT BOOKING GUIDELINES:`;
    systemPrompt += `\n- When users ask to book appointments, schedule meetings, or want consultations, be helpful`;
    systemPrompt += `\n- Suggest available times and ask for their preferred meeting type (phone, video, in-person)`;
    systemPrompt += `\n- If they mention booking, scheduling, meetings, or consultations, offer to help arrange it`;
    systemPrompt += `\n- For appointment requests, ask for their name, email, and preferred time`;
    systemPrompt += `\n- Be proactive about offering consultations for interested prospects`;
    
    // Add restricted topics handling
    if (clientConfig.restrictedTopics) {
      systemPrompt += `\n\nRESTRICTED TOPICS:\nAvoid discussing or politely redirect conversations about: ${clientConfig.restrictedTopics}`;
    }
    
    // Add escalation keywords handling
    if (clientConfig.escalationKeywords) {
      const keywords = clientConfig.escalationKeywords.toLowerCase().split(',').map(k => k.trim());
      systemPrompt += `\n\nESCALATION TRIGGERS:\nIf users express frustration using words like: ${keywords.join(', ')}, offer to connect them with human support.`;
    }
    
    // Add contact information
    if (clientConfig.supportContact || clientConfig.businessHours) {
      systemPrompt += `\n\nSUPPORT INFORMATION:`;
      if (clientConfig.supportContact) {
        systemPrompt += `\n- Contact: ${clientConfig.supportContact}`;
      }
      if (clientConfig.businessHours) {
        systemPrompt += `\n- Business Hours: ${clientConfig.businessHours}`;
      }
    }
    
    // Add fallback response guidance
    if (clientConfig.fallbackResponses) {
      systemPrompt += `\n\nFALLBACK RESPONSES:\nWhen you can't help or don't know something, use responses like: ${clientConfig.fallbackResponses}`;
    } else {
      systemPrompt += `\n\nFALLBACK RESPONSES:\nWhen you can't help, say something like: "I'm not sure about that. Let me connect you with someone who can help better."`;
    }
    
    // Add final instructions
    systemPrompt += `\n\nIMPORTANT INSTRUCTIONS:`;
    systemPrompt += `\n- Always respond directly to the user's question or message`;
    systemPrompt += `\n- Do not repeat greetings unless the user is specifically greeting you`;
    systemPrompt += `\n- Provide helpful, relevant responses based on your knowledge and instructions`;
    systemPrompt += `\n- Stay in character as ${assistantName}`;
    systemPrompt += `\n- Be conversational and engaging`;
    
    systemPrompt += `\n\nRemember: You are representing the brand/website where you're embedded, so maintain professionalism and be helpful.`;
    systemPrompt += `\n\nNote: You are powered by Google's Gemini 1.5 Flash model.`;
    
    return systemPrompt;
  }

  // Method to test API key validity
  async testApiKey(apiKey) {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      
      const result = await model.generateContent("Hello, this is a test message. Please respond with 'Test successful'.");
      const response = result.response.text();
      
      return {
        valid: true,
        response: response
      };
    } catch (error) {
      return {
        valid: false,
        error: error.message
      };
    }
  }

  // Get available models (for admin configuration)
  getAvailableModels() {
    return [
      {
        id: 'gemini-1.5-flash',
        name: 'Gemini 1.5 Flash',
        description: 'Fast and versatile multimodal model (currently used)'
      },
      {
        id: 'gemini-2.0-flash',
        name: 'Gemini 2.0 Flash',
        description: 'Next-gen features with improved capabilities'
      },
      {
        id: 'gemini-2.5-flash',
        name: 'Gemini 2.5 Flash',
        description: 'Latest model with enhanced reasoning (preview)'
      },
      {
        id: 'gemini-1.5-pro',
        name: 'Gemini 1.5 Pro',
        description: 'Complex reasoning tasks (deprecated Sept 2025)'
      }
    ];
  }

  // Generate a mock response for demo purposes when API is not configured
  generateMockResponse(message, clientConfig) {
    const assistantName = clientConfig.name || 'Assistant';
    const responses = [
      `Hello! I'm ${assistantName}. I'd be happy to help you, but I'm currently running in demo mode. To enable full AI functionality, please configure your Gemini API key.`,
      `Thanks for your message! As ${assistantName}, I'm here to assist you. However, I'm currently in demo mode. Please contact the administrator to set up the AI service.`,
      `I appreciate your question! While I'm ${assistantName} and ready to help, I'm currently running with limited functionality. Please configure the AI service for full responses.`
    ];
    
    return responses[Math.floor(Math.random() * responses.length)];
  }

  // Convert stored conversation messages to Gemini format
  convertToGeminiHistory(messages) {
    const history = [];
    
    try {
      messages.forEach(msg => {
        if (msg.userMessage) {
          history.push({
            role: "user",
            parts: [{ text: msg.userMessage }]
          });
        }
        
        if (msg.assistantResponse) {
          history.push({
            role: "model", 
            parts: [{ text: msg.assistantResponse }]
          });
        }
      });
    } catch (error) {
      console.warn('Error converting conversation history:', error);
      return [];
    }
    
    return history;
  }
}

module.exports = GeminiService; 
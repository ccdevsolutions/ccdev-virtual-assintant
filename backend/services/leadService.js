const FirebaseService = require('./firebaseService');
const { body, validationResult } = require('express-validator');

class LeadService {
  constructor(firebaseService) {
    this.firebaseService = firebaseService || new FirebaseService();
    this.collection = 'leads';
  }

  get db() {
    return this.firebaseService.db;
  }

  /**
   * Create a new lead
   * @param {Object} leadData - Lead information
   * @returns {Promise<Object>} - Created lead with ID
   */
  async createLead(leadData) {
    try {
      // Get bot information if botId is provided
      let botInfo = null;
      if (leadData.botId) {
        try {
          const clientConfig = await this.firebaseService.getClientConfig(leadData.botId);
          if (clientConfig) {
            botInfo = {
              botId: leadData.botId,
              botName: clientConfig.name,
              botOwner: clientConfig.ownerInfo?.name || 'Unknown',
              botOwnerId: clientConfig.ownerId || null
            };
          }
        } catch (error) {
          console.warn('Could not fetch bot info for lead:', error);
        }
      }

      const lead = {
        ...leadData,
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        status: 'new',
        source: leadData.source || 'website_form',
        
        // Bot tracking information
        botInfo: botInfo,
        botId: leadData.botId || null,
        botName: botInfo?.botName || null,
        capturedBy: botInfo ? `Bot: ${botInfo.botName}` : 'Direct Form',
        
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Save to Firebase if available, otherwise use mock storage
      if (this.db) {
        await this.db.collection(this.collection).doc(lead.id).set(lead);
        console.log('Lead created successfully in Firebase:', lead.id, botInfo ? `via bot: ${botInfo.botName}` : 'via direct form');
      } else {
        // Mock storage for development
        console.log('Lead created successfully (mock):', lead.id, botInfo ? `via bot: ${botInfo.botName}` : 'via direct form');
      }

      return lead;
    } catch (error) {
      console.error('Error creating lead:', error);
      throw error;
    }
  }

  /**
   * Get all leads for a specific user/client
   * @param {string} userId - User ID (optional, for filtering)
   * @param {Object} filters - Additional filters
   * @returns {Promise<Array>} - Array of leads
   */
  async getLeads(userId = null, filters = {}) {
    try {
      // Simplified query to avoid Firebase indexing issues
      if (!this.db) {
        // Mock data for development
        return [
          {
            id: '1753978157349',
            name: 'Test User',
            email: 'test@example.com',
            phone: '+1234567890',
            serviceInterest: 'ai-chatbot',
            status: 'new',
            source: 'website_form',
            timestamp: '2025-07-31T16:09:17.349Z',
            createdAt: new Date().toISOString()
          },
          {
            id: '1753978184903',
            name: 'Jane Smith',
            email: 'jane@example.com',
            phone: '+1987654321',
            serviceInterest: 'customer-support',
            status: 'new',
            source: 'website_form',
            timestamp: '2025-07-31T16:09:44.903Z',
            createdAt: new Date().toISOString()
          }
        ];
      }

      // Simple query without complex filtering to avoid index requirements
      let query = this.db.collection(this.collection);
      
      // Only apply basic filtering if no other filters
      if (userId && !Object.keys(filters).length) {
        query = query.where('userId', '==', userId);
      }

      const snapshot = await query.get();
      let leads = [];

      snapshot.forEach(doc => {
        leads.push({
          id: doc.id,
          ...doc.data()
        });
      });

      // Apply filters in memory (for now, until Firebase indexes are set up)
      if (filters.startDate) {
        const startDate = new Date(filters.startDate);
        leads = leads.filter(lead => {
          const leadDate = lead.createdAt?.toDate ? lead.createdAt.toDate() : new Date(lead.createdAt);
          return leadDate >= startDate;
        });
      }

      if (filters.endDate) {
        const endDate = new Date(filters.endDate);
        leads = leads.filter(lead => {
          const leadDate = lead.createdAt?.toDate ? lead.createdAt.toDate() : new Date(lead.createdAt);
          return leadDate <= endDate;
        });
      }

      if (filters.status) {
        leads = leads.filter(lead => lead.status === filters.status);
      }

      if (filters.source) {
        leads = leads.filter(lead => lead.source === filters.source);
      }

      if (filters.serviceInterest) {
        leads = leads.filter(lead => lead.serviceInterest === filters.serviceInterest);
      }

      // Sort by creation date (newest first)
      leads.sort((a, b) => {
        const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
        const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
        return dateB - dateA;
      });

      return leads;
    } catch (error) {
      console.error('Error fetching leads:', error);
      // Return empty array on error instead of throwing
      return [];
    }
  }

  /**
   * Get a specific lead by ID
   * @param {string} leadId - Lead ID
   * @returns {Promise<Object>} - Lead data
   */
  async getLead(leadId) {
    try {
      const doc = await this.db.collection(this.collection).doc(leadId).get();
      
      if (!doc.exists) {
        throw new Error('Lead not found');
      }

      return {
        id: doc.id,
        ...doc.data()
      };
    } catch (error) {
      console.error('Error fetching lead:', error);
      throw error;
    }
  }

  /**
   * Update a lead
   * @param {string} leadId - Lead ID
   * @param {Object} updates - Update data
   * @returns {Promise<Object>} - Updated lead
   */
  async updateLead(leadId, updates) {
    try {
      const updateData = {
        ...updates,
        updatedAt: new Date().toISOString()
      };

      await this.db.collection(this.collection).doc(leadId).update(updateData);

      // Return updated lead
      return await this.getLead(leadId);
    } catch (error) {
      console.error('Error updating lead:', error);
      throw error;
    }
  }

  /**
   * Delete a lead
   * @param {string} leadId - Lead ID
   * @returns {Promise<void>}
   */
  async deleteLead(leadId) {
    try {
      await this.db.collection(this.collection).doc(leadId).delete();
      console.log('Lead deleted successfully:', leadId);
    } catch (error) {
      console.error('Error deleting lead:', error);
      throw error;
    }
  }

  /**
   * Get lead statistics
   * @param {string} userId - User ID (optional)
   * @param {Object} filters - Date filters
   * @returns {Promise<Object>} - Statistics
   */
  async getLeadStats(userId = null, filters = {}) {
    try {
      console.log('Getting lead stats for userId:', userId, 'with filters:', filters);
      const leads = await this.getLeads(userId, filters);
      console.log('Found leads for stats:', leads.length);

      const stats = {
        total: leads.length,
        new: leads.filter(lead => lead.status === 'new').length,
        contacted: leads.filter(lead => lead.status === 'contacted').length,
        qualified: leads.filter(lead => lead.status === 'qualified').length,
        converted: leads.filter(lead => lead.status === 'converted').length,
        lost: leads.filter(lead => lead.status === 'lost').length,
        bySource: {},
        byServiceInterest: {},
        byMonth: {}
      };

      // Group by source
      leads.forEach(lead => {
        const source = lead.source || 'unknown';
        stats.bySource[source] = (stats.bySource[source] || 0) + 1;
      });

      // Group by service interest
      leads.forEach(lead => {
        const interest = lead.serviceInterest || 'unknown';
        stats.byServiceInterest[interest] = (stats.byServiceInterest[interest] || 0) + 1;
      });

      // Group by month
      leads.forEach(lead => {
        try {
          // Handle both Firebase Timestamp and regular Date objects
          let date;
          if (lead.createdAt?.seconds) {
            // Firebase Timestamp
            date = new Date(lead.createdAt.seconds * 1000);
          } else if (lead.createdAt?.toDate) {
            // Firebase Timestamp with toDate method
            date = lead.createdAt.toDate();
          } else if (lead.createdAt) {
            // Regular Date object or string
            date = new Date(lead.createdAt);
          } else {
            // Fallback to current date
            date = new Date();
          }
          
          const month = date.toISOString().slice(0, 7); // YYYY-MM
          stats.byMonth[month] = (stats.byMonth[month] || 0) + 1;
        } catch (dateError) {
          console.warn('Error parsing date for lead:', lead.id, dateError);
          // Use current month as fallback
          const month = new Date().toISOString().slice(0, 7);
          stats.byMonth[month] = (stats.byMonth[month] || 0) + 1;
        }
      });

      return stats;
    } catch (error) {
      console.error('Error fetching lead stats:', error);
      throw error;
    }
  }

  /**
   * Send notification for new lead
   * @param {Object} lead - Lead data
   * @returns {Promise<void>}
   */
  async sendLeadNotification(lead) {
    try {
      // TODO: Implement email notification via SendGrid
      console.log('Sending lead notification for:', lead.email);
      
      // TODO: Implement webhook notification to external CRMs
      // TODO: Implement WhatsApp notification via Twilio
      
      return true;
    } catch (error) {
      console.error('Error sending lead notification:', error);
      // Don't throw error - notification failure shouldn't break lead creation
      return false;
    }
  }

  /**
   * Helper function to format dates for CSV export
   * @param {*} dateInput - Date input in various formats
   * @returns {string} - ISO string or empty string
   */
  formatDateForCSV(dateInput) {
    if (!dateInput) return '';
    
    let date;
    
    // Handle different date formats
    if (typeof dateInput === 'string') {
      date = new Date(dateInput);
    } else if (dateInput instanceof Date) {
      date = dateInput;
    } else if (dateInput.seconds) {
      // Firestore timestamp format
      date = new Date(dateInput.seconds * 1000);
    } else if (dateInput._seconds) {
      // Alternative Firestore timestamp format
      date = new Date(dateInput._seconds * 1000);
    } else {
      // Try to parse as-is
      date = new Date(dateInput);
    }
    
    // Check if the date is valid
    if (isNaN(date.getTime())) {
      return '';
    }
    
    return date.toISOString();
  }

  /**
   * Export leads to CSV format
   * @param {Array} leads - Array of leads
   * @returns {string} - CSV content
   */
  exportToCSV(leads) {
    try {
      const headers = [
        'ID',
        'Name',
        'Email',
        'Phone',
        'Service Interest',
        'Source',
        'Status',
        'Created At',
        'Updated At'
      ];

      const csvRows = [headers.join(',')];

      leads.forEach(lead => {
        const row = [
          lead.id || '',
          lead.name || '',
          lead.email || '',
          lead.phone || '',
          lead.serviceInterest || '',
          lead.source || '',
          lead.status || '',
          this.formatDateForCSV(lead.createdAt),
          this.formatDateForCSV(lead.updatedAt)
        ];

        // Escape quotes and wrap in quotes if contains comma
        const escapedRow = row.map(field => {
          const stringField = String(field);
          if (stringField.includes(',') || stringField.includes('"') || stringField.includes('\n')) {
            return `"${stringField.replace(/"/g, '""')}"`;
          }
          return stringField;
        });

        csvRows.push(escapedRow.join(','));
      });

      return csvRows.join('\n');
    } catch (error) {
      console.error('Error exporting leads to CSV:', error);
      throw error;
    }
  }

  /**
   * Lead validation rules for express-validator
   */
  getValidationRules() {
    return [
      body('name')
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Name must be between 2 and 100 characters'),
      body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email address'),
      body('phone')
        .matches(/^[\+]?[(]?[\d\s\-\(\)]{10,}$/)
        .withMessage('Please provide a valid phone number'),
      body('serviceInterest')
        .isIn([
          'ai-chatbot',
          'customer-support',
          'lead-generation',
          'e-commerce',
          'appointment-booking',
          'faq-automation',
          'custom-solution',
          'consultation'
        ])
        .withMessage('Please select a valid service interest')
    ];
  }
}

module.exports = LeadService;
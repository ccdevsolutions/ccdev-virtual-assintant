import axios from 'axios';

class LeadService {
  constructor() {
    this.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:3001';
  }

  // Helper method to get auth token from localStorage
  getAuthToken() {
    try {
      return localStorage.getItem('auth_token');
    } catch (error) {
      console.warn('Could not access localStorage:', error);
      return null;
    }
  }

  // Helper method to make authenticated requests
  async makeAuthenticatedRequest(url, options = {}) {
    const token = this.getAuthToken();
    const config = {
      ...options,
      headers: {
        ...options.headers,
        ...(token && { Authorization: `Bearer ${token}` })
      }
    };

    return await axios(url, config);
  }

  /**
   * Submit a new lead to the backend
   * @param {Object} leadData - Lead information
   * @returns {Promise<Object>} - API response
   */
  async submitLead(leadData) {
    try {
      const response = await axios.post(`${this.baseURL}/api/leads`, {
        ...leadData,
        timestamp: new Date().toISOString(),
        source: 'website_form',
        status: 'new'
      });

      return response.data;
    } catch (error) {
      console.error('Error submitting lead:', error);
      throw new Error(error.response?.data?.message || 'Failed to submit lead');
    }
  }

  /**
   * Get all leads for the authenticated user
   * @param {Object} filters - Filtering options
   * @returns {Promise<Array>} - Array of leads
   */
  async getLeads(filters = {}) {
    try {
      const params = new URLSearchParams();
      
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      if (filters.source) params.append('source', filters.source);
      if (filters.status) params.append('status', filters.status);
      if (filters.serviceInterest) params.append('serviceInterest', filters.serviceInterest);
      if (filters.search) params.append('search', filters.search);

      const response = await this.makeAuthenticatedRequest(`${this.baseURL}/api/leads?${params.toString()}`, {
        method: 'GET'
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching leads:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch leads');
    }
  }

  /**
   * Get a specific lead by ID
   * @param {string} leadId - Lead ID
   * @returns {Promise<Object>} - Lead data
   */
  async getLead(leadId) {
    try {
      const response = await axios.get(`${this.baseURL}/api/leads/${leadId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching lead:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch lead');
    }
  }

  /**
   * Get lead details with conversation history
   * @param {string} leadId - Lead ID
   * @returns {Promise<Object>} - Lead data with conversation history
   */
  async getLeadDetails(leadId) {
    try {
      const response = await this.makeAuthenticatedRequest(`${this.baseURL}/api/leads/${leadId}/details`, {
        method: 'GET'
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching lead details:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch lead details');
    }
  }

  /**
   * Update lead status or notes
   * @param {string} leadId - Lead ID
   * @param {Object} updates - Update data
   * @returns {Promise<Object>} - Updated lead data
   */
  async updateLead(leadId, updates) {
    try {
      const response = await axios.put(`${this.baseURL}/api/leads/${leadId}`, updates);
      return response.data;
    } catch (error) {
      console.error('Error updating lead:', error);
      throw new Error(error.response?.data?.message || 'Failed to update lead');
    }
  }

  /**
   * Delete a lead
   * @param {string} leadId - Lead ID
   * @returns {Promise<void>}
   */
  async deleteLead(leadId) {
    try {
      await this.makeAuthenticatedRequest(`${this.baseURL}/api/leads/${leadId}`, {
        method: 'DELETE'
      });
    } catch (error) {
      console.error('Error deleting lead:', error);
      throw new Error(error.response?.data?.message || 'Failed to delete lead');
    }
  }

  /**
   * Export leads as CSV
   * @param {Object} filters - Filtering options
   * @returns {Promise<Blob>} - CSV file blob
   */
  async exportLeadsCSV(filters = {}) {
    try {
      const params = new URLSearchParams();
      
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      if (filters.source) params.append('source', filters.source);
      if (filters.status) params.append('status', filters.status);

      const response = await this.makeAuthenticatedRequest(`${this.baseURL}/api/leads/export/csv?${params.toString()}`, {
        method: 'GET',
        responseType: 'blob'
      });

      return response.data;
    } catch (error) {
      console.error('Error exporting leads:', error);
      throw new Error(error.response?.data?.message || 'Failed to export leads');
    }
  }

  /**
   * Get lead statistics
   * @param {Object} filters - Filtering options
   * @returns {Promise<Object>} - Lead statistics
   */
  async getLeadStats(filters = {}) {
    try {
      const params = new URLSearchParams();
      
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      const response = await this.makeAuthenticatedRequest(`${this.baseURL}/api/leads/stats?${params.toString()}`, {
        method: 'GET'
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching lead stats:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch lead statistics');
    }
  }

  /**
   * Send test webhook
   * @param {string} webhookUrl - Webhook URL to test
   * @param {Object} sampleData - Sample lead data
   * @returns {Promise<Object>} - Test result
   */
  async testWebhook(webhookUrl, sampleData) {
    try {
      const response = await axios.post(`${this.baseURL}/api/leads/webhook/test`, {
        webhookUrl,
        sampleData
      });
      return response.data;
    } catch (error) {
      console.error('Error testing webhook:', error);
      throw new Error(error.response?.data?.message || 'Failed to test webhook');
    }
  }
}

// Create and export a singleton instance
const leadService = new LeadService();
export default leadService;
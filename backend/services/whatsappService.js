const axios = require('axios');

class WhatsAppService {
  constructor() {
    this.baseUrl = 'https://graph.facebook.com/v17.0';
  }

  /**
   * Send a text message via WhatsApp Business API
   * @param {string} phoneNumber - Recipient phone number (with country code)
   * @param {string} message - Text message to send
   * @param {string} accessToken - WhatsApp Business API access token
   * @param {string} phoneNumberId - WhatsApp Business phone number ID
   * @returns {Promise<Object>} API response
   */
  async sendTextMessage(phoneNumber, message, accessToken, phoneNumberId) {
    try {
      // Clean phone number (remove + and any spaces)
      const cleanPhoneNumber = phoneNumber.replace(/[+\s-]/g, '');
      
      const url = `${this.baseUrl}/${phoneNumberId}/messages`;
      
      const payload = {
        messaging_product: 'whatsapp',
        to: cleanPhoneNumber,
        type: 'text',
        text: {
          body: message
        }
      };

      const config = {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        }
      };

      console.log(`📤 Sending WhatsApp message to ${cleanPhoneNumber}...`);
      
      const response = await axios.post(url, payload, config);
      
      console.log(`✅ WhatsApp message sent successfully:`, response.data);
      
      return {
        success: true,
        messageId: response.data.messages?.[0]?.id,
        status: 'sent',
        data: response.data
      };

    } catch (error) {
      console.error('❌ WhatsApp send error:', error.response?.data || error.message);
      
      return {
        success: false,
        error: error.response?.data?.error || error.message,
        status: 'failed'
      };
    }
  }

  /**
   * Send a template message via WhatsApp Business API
   * @param {string} phoneNumber - Recipient phone number
   * @param {string} templateName - WhatsApp template name
   * @param {string} languageCode - Template language (default: en_US)
   * @param {Array} parameters - Template parameters
   * @param {string} accessToken - WhatsApp Business API access token
   * @param {string} phoneNumberId - WhatsApp Business phone number ID
   * @returns {Promise<Object>} API response
   */
  async sendTemplateMessage(phoneNumber, templateName, languageCode = 'en_US', parameters = [], accessToken, phoneNumberId) {
    try {
      const cleanPhoneNumber = phoneNumber.replace(/[+\s-]/g, '');
      
      const url = `${this.baseUrl}/${phoneNumberId}/messages`;
      
      const payload = {
        messaging_product: 'whatsapp',
        to: cleanPhoneNumber,
        type: 'template',
        template: {
          name: templateName,
          language: {
            code: languageCode
          },
          components: parameters.length > 0 ? [
            {
              type: 'body',
              parameters: parameters.map(param => ({
                type: 'text',
                text: param
              }))
            }
          ] : []
        }
      };

      const config = {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        }
      };

      console.log(`📤 Sending WhatsApp template to ${cleanPhoneNumber}...`);
      
      const response = await axios.post(url, payload, config);
      
      console.log(`✅ WhatsApp template sent successfully:`, response.data);
      
      return {
        success: true,
        messageId: response.data.messages?.[0]?.id,
        status: 'sent',
        data: response.data
      };

    } catch (error) {
      console.error('❌ WhatsApp template send error:', error.response?.data || error.message);
      
      return {
        success: false,
        error: error.response?.data?.error || error.message,
        status: 'failed'
      };
    }
  }

  /**
   * Get phone number ID from WhatsApp Business API
   * @param {string} accessToken - WhatsApp Business API access token
   * @param {string} businessAccountId - WhatsApp Business Account ID
   * @returns {Promise<Object>} Phone number info
   */
  async getPhoneNumberId(accessToken, businessAccountId) {
    try {
      const url = `${this.baseUrl}/${businessAccountId}/phone_numbers`;
      
      const config = {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        }
      };

      const response = await axios.get(url, config);
      
      const phoneNumbers = response.data.data;
      if (phoneNumbers && phoneNumbers.length > 0) {
        return {
          success: true,
          phoneNumberId: phoneNumbers[0].id,
          displayPhoneNumber: phoneNumbers[0].display_phone_number,
          data: phoneNumbers[0]
        };
      }

      return {
        success: false,
        error: 'No phone numbers found for this business account'
      };

    } catch (error) {
      console.error('❌ Error getting phone number ID:', error.response?.data || error.message);
      
      return {
        success: false,
        error: error.response?.data?.error || error.message
      };
    }
  }

  /**
   * Validate WhatsApp configuration
   * @param {Object} whatsappConfig - WhatsApp configuration object
   * @returns {Object} Validation result
   */
  validateConfig(whatsappConfig) {
    const errors = [];

    if (!whatsappConfig.accessToken) {
      errors.push('WhatsApp access token is required');
    }

    if (!whatsappConfig.phoneNumber) {
      errors.push('WhatsApp phone number is required');
    }

    // Optional: Validate phone number format
    if (whatsappConfig.phoneNumber && !whatsappConfig.phoneNumber.match(/^\+?[1-9]\d{1,14}$/)) {
      errors.push('Invalid phone number format');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Extract phone number ID from phone number (if not provided separately)
   * This is a utility function that might be needed depending on configuration
   * @param {string} phoneNumber - Phone number
   * @returns {string} Extracted phone number ID
   */
  extractPhoneNumberId(phoneNumber) {
    // For most cases, the phone number ID is provided separately
    // This is a fallback utility
    return phoneNumber.replace(/[+\s-]/g, '');
  }
}

module.exports = WhatsAppService;
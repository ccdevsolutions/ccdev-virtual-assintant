const { body, validationResult } = require('express-validator');

class AppointmentService {
  constructor(firebaseService) {
    this.firebaseService = firebaseService;
    this.collection = 'appointments';
  }

  get db() {
    return this.firebaseService.db;
  }

  /**
   * Create a new appointment
   * @param {Object} appointmentData - Appointment information
   * @returns {Promise<Object>} - Created appointment with ID
   */
  async createAppointment(appointmentData) {
    try {
      // Get bot information if botId is provided
      let botInfo = null;
      if (appointmentData.botId) {
        try {
          const clientConfig = await this.firebaseService.getClientConfig(appointmentData.botId);
          if (clientConfig) {
            botInfo = {
              botId: appointmentData.botId,
              botName: clientConfig.name,
              botOwner: clientConfig.ownerInfo?.name || 'Unknown',
              botOwnerId: clientConfig.ownerId || null
            };
          }
        } catch (error) {
          console.warn('Could not fetch bot info for appointment:', error);
        }
      }

      const appointment = {
        ...appointmentData,
        id: `apt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString(),
        status: appointmentData.status || 'scheduled',
        
        // User association
        userId: appointmentData.userId || null,
        
        // Bot tracking information
        botInfo: botInfo,
        botId: appointmentData.botId || null,
        botName: botInfo?.botName || null,
        bookedVia: botInfo ? `Bot: ${botInfo.botName}` : 'Direct Booking',
        
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        
        // Appointment specific fields
        appointmentDate: appointmentData.appointmentDate,
        appointmentTime: appointmentData.appointmentTime,
        duration: appointmentData.duration || 30, // minutes
        timeZone: appointmentData.timeZone || 'UTC',
        meetingType: appointmentData.meetingType || 'phone', // phone, video, in-person
        notes: appointmentData.notes || '',
        
        // Confirmation tracking
        confirmationSent: false,
        reminderSent: false,
        
        // Customer info (ensure no undefined values for Firestore)
        customerName: appointmentData.customerName || appointmentData.name || '',
        customerEmail: appointmentData.customerEmail || appointmentData.email || '',
        customerPhone: appointmentData.customerPhone || appointmentData.phone || ''
      };

      // Save to Firebase if available, otherwise use mock storage
      if (this.db) {
        await this.db.collection(this.collection).doc(appointment.id).set(appointment);
        console.log('Appointment created successfully in Firebase:', appointment.id, botInfo ? `via bot: ${botInfo.botName}` : 'via direct booking');
      } else {
        // Mock storage for development
        console.log('Appointment created successfully (mock):', appointment.id, botInfo ? `via bot: ${botInfo.botName}` : 'via direct booking');
      }

      return appointment;
    } catch (error) {
      console.error('Error creating appointment:', error);
      throw error;
    }
  }

  /**
   * Get all appointments for a specific user/client
   * @param {string} userId - User ID (optional, for filtering)
   * @param {Object} filters - Additional filters
   * @returns {Promise<Array>} - Array of appointments
   */
  async getAppointments(userId = null, filters = {}) {
    try {
      if (!this.db) {
        // Mock data for development
        return [
          {
            id: 'apt_1753988001_demo1',
            customerName: 'John Smith',
            customerEmail: 'john@example.com',
            customerPhone: '+1234567890',
            appointmentDate: '2025-08-01',
            appointmentTime: '14:00',
            duration: 30,
            meetingType: 'video',
            status: 'scheduled',
            botName: 'Support Bot 4',
            bookedVia: 'Bot: Support Bot 4',
            notes: 'Demo consultation about AI chatbot services',
            timestamp: '2025-07-31T19:00:01.000Z',
            createdAt: '2025-07-31T19:00:01.000Z'
          },
          {
            id: 'apt_1753988002_demo2',
            customerName: 'Sarah Johnson',
            customerEmail: 'sarah@company.com',
            customerPhone: '+1987654321',
            appointmentDate: '2025-08-02',
            appointmentTime: '10:30',
            duration: 60,
            meetingType: 'phone',
            status: 'scheduled',
            botName: 'Sales Bot',
            bookedVia: 'Bot: Sales Bot',
            notes: 'Product demonstration and pricing discussion',
            timestamp: '2025-07-31T19:00:02.000Z',
            createdAt: '2025-07-31T19:00:02.000Z'
          }
        ];
      }

      // Query Firebase for appointments
      let query = this.db.collection(this.collection);
      
      // Apply user filtering if specified
      if (userId && !Object.keys(filters).length) {
        query = query.where('userId', '==', userId);
      }

      const snapshot = await query.get();
      let appointments = [];

      snapshot.forEach(doc => {
        appointments.push({
          id: doc.id,
          ...doc.data()
        });
      });

      // Apply filters in memory
      if (filters.startDate) {
        const startDate = new Date(filters.startDate);
        appointments = appointments.filter(apt => {
          const aptDate = new Date(apt.appointmentDate);
          return aptDate >= startDate;
        });
      }

      if (filters.endDate) {
        const endDate = new Date(filters.endDate);
        appointments = appointments.filter(apt => {
          const aptDate = new Date(apt.appointmentDate);
          return aptDate <= endDate;
        });
      }

      if (filters.status) {
        appointments = appointments.filter(apt => apt.status === filters.status);
      }

      if (filters.botId) {
        appointments = appointments.filter(apt => apt.botId === filters.botId);
      }

      // Sort by appointment date and time
      appointments.sort((a, b) => {
        const dateA = new Date(`${a.appointmentDate}T${a.appointmentTime}`);
        const dateB = new Date(`${b.appointmentDate}T${b.appointmentTime}`);
        return dateA - dateB;
      });

      return appointments;
    } catch (error) {
      console.error('Error fetching appointments:', error);
      return [];
    }
  }

  /**
   * Get appointment statistics
   * @param {string} userId - User ID (optional)
   * @param {Object} filters - Additional filters
   * @returns {Promise<Object>} - Appointment statistics
   */
  async getAppointmentStats(userId = null, filters = {}) {
    try {
      const appointments = await this.getAppointments(userId, filters);
      
      const stats = {
        total: appointments.length,
        scheduled: appointments.filter(apt => apt.status === 'scheduled').length,
        completed: appointments.filter(apt => apt.status === 'completed').length,
        cancelled: appointments.filter(apt => apt.status === 'cancelled').length,
        noShow: appointments.filter(apt => apt.status === 'no-show').length,
        
        byMeetingType: {},
        byBot: {},
        byMonth: {},
        
        upcomingThisWeek: 0,
        upcomingToday: 0
      };

      const now = new Date();
      const today = now.toISOString().split('T')[0];
      const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

      appointments.forEach(apt => {
        // By meeting type
        const meetingType = apt.meetingType || 'unknown';
        stats.byMeetingType[meetingType] = (stats.byMeetingType[meetingType] || 0) + 1;
        
        // By bot
        const botName = apt.botName || 'Direct Booking';
        stats.byBot[botName] = (stats.byBot[botName] || 0) + 1;
        
        // By month
        const appointmentDate = apt.appointmentDate;
        const month = appointmentDate ? 
          (typeof appointmentDate === 'string' ? appointmentDate.substring(0, 7) : 
           appointmentDate.toISOString ? appointmentDate.toISOString().substring(0, 7) : 
           'unknown') : 'unknown';
        stats.byMonth[month] = (stats.byMonth[month] || 0) + 1;
        
        // Upcoming appointments
        const aptDate = new Date(apt.appointmentDate);
        if (apt.status === 'scheduled') {
          if (apt.appointmentDate === today) {
            stats.upcomingToday++;
          }
          if (aptDate >= now && aptDate <= weekFromNow) {
            stats.upcomingThisWeek++;
          }
        }
      });

      console.log(`Getting appointment stats for userId: ${userId} - found ${stats.total} appointments`);
      return stats;
    } catch (error) {
      console.error('Error getting appointment stats:', error);
      return {
        total: 0,
        scheduled: 0,
        completed: 0,
        cancelled: 0,
        noShow: 0,
        byMeetingType: {},
        byBot: {},
        byMonth: {},
        upcomingThisWeek: 0,
        upcomingToday: 0
      };
    }
  }

  /**
   * Update appointment status
   * @param {string} appointmentId - Appointment ID
   * @param {string} status - New status
   * @param {Object} updates - Additional updates
   * @returns {Promise<Object>} - Updated appointment
   */
  async updateAppointment(appointmentId, updates) {
    try {
      const         updateData = {
        ...updates,
        updatedAt: new Date().toISOString()
      };

      if (this.db) {
        await this.db.collection(this.collection).doc(appointmentId).update(updateData);
        console.log('Appointment updated in Firebase:', appointmentId);
      } else {
        console.log('Appointment updated (mock):', appointmentId);
      }

      return updateData;
    } catch (error) {
      console.error('Error updating appointment:', error);
      throw error;
    }
  }

  /**
   * Cancel appointment
   * @param {string} appointmentId - Appointment ID
   * @returns {Promise<void>}
   */
  async cancelAppointment(appointmentId) {
    try {
      await this.updateAppointment(appointmentId, { 
        status: 'cancelled',
        cancelledAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error cancelling appointment:', error);
      throw error;
    }
  }

  /**
   * Get available time slots for a specific date
   * @param {string} date - Date in YYYY-MM-DD format
   * @param {number} duration - Duration in minutes
   * @returns {Promise<Array>} - Array of available time slots
   */
  async getAvailableTimeSlots(date, duration = 30) {
    try {
      // Get existing appointments for the date
      const appointments = await this.getAppointments(null, {});
      const existingAppointments = appointments.filter(apt => 
        apt.appointmentDate === date && apt.status === 'scheduled'
      );

      // Define business hours (9 AM to 5 PM)
      const businessStart = 9; // 9 AM
      const businessEnd = 17; // 5 PM
      const slotDuration = duration; // minutes
      
      const availableSlots = [];
      
      // Generate all possible time slots
      for (let hour = businessStart; hour < businessEnd; hour++) {
        for (let minute = 0; minute < 60; minute += slotDuration) {
          const timeSlot = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
          const slotStart = new Date(`${date}T${timeSlot}`);
          const slotEnd = new Date(slotStart.getTime() + slotDuration * 60000);
          
          // Check if this slot conflicts with existing appointments
          const hasConflict = existingAppointments.some(apt => {
            const aptStart = new Date(`${apt.appointmentDate}T${apt.appointmentTime}`);
            const aptEnd = new Date(aptStart.getTime() + (apt.duration || 30) * 60000);
            
            return (slotStart < aptEnd && slotEnd > aptStart);
          });
          
          if (!hasConflict && slotEnd.getHours() <= businessEnd) {
            availableSlots.push({
              time: timeSlot,
              available: true,
              duration: slotDuration
            });
          }
        }
      }
      
      return availableSlots;
    } catch (error) {
      console.error('Error getting available time slots:', error);
      return [];
    }
  }

  /**
   * Validation rules for appointment creation
   * @returns {Array} - Express validator rules
   */
  static getValidationRules() {
    return [
      body('customerName')
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Customer name must be between 2 and 100 characters'),
      
      body('customerEmail')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email address'),
      
      body('customerPhone')
        .optional()
        .isMobilePhone()
        .withMessage('Please provide a valid phone number'),
      
      body('appointmentDate')
        .isISO8601()
        .toDate()
        .withMessage('Please provide a valid appointment date'),
      
      body('appointmentTime')
        .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
        .withMessage('Please provide a valid appointment time (HH:MM format)'),
      
      body('meetingType')
        .optional()
        .isIn(['phone', 'video', 'in-person'])
        .withMessage('Meeting type must be phone, video, or in-person'),
      
      body('duration')
        .optional()
        .isInt({ min: 15, max: 240 })
        .withMessage('Duration must be between 15 and 240 minutes')
    ];
  }
}

module.exports = AppointmentService;
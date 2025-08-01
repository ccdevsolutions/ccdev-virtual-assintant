const winston = require('winston');

// Create logger configuration
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'virtual-assistant-api' },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});

// If we're not in production, log to the console as well
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  }));
}

// Helper functions for common log patterns
logger.logApiRequest = (req, res, responseTime) => {
  logger.info('API Request', {
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    statusCode: res.statusCode,
    responseTime: `${responseTime}ms`,
    userId: req.user?.id,
    clientId: req.params?.clientId
  });
};

logger.logChatMessage = (clientId, messageLength, responseTime, error = null) => {
  const logData = {
    event: 'chat_message',
    clientId,
    messageLength,
    responseTime: `${responseTime}ms`,
    timestamp: new Date().toISOString()
  };
  
  if (error) {
    logger.error('Chat message failed', { ...logData, error: error.message });
  } else {
    logger.info('Chat message processed', logData);
  }
};

logger.logUserAction = (action, userId, details = {}) => {
  logger.info('User action', {
    event: 'user_action',
    action,
    userId,
    ...details,
    timestamp: new Date().toISOString()
  });
};

module.exports = logger;

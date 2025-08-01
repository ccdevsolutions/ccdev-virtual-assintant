const NodeCache = require('node-cache');

class CacheService {
  constructor() {
    // Create cache instances with different TTL settings
    this.clientConfigCache = new NodeCache({ 
      stdTTL: 300, // 5 minutes
      checkperiod: 60, // Check for expired keys every 60 seconds
      useClones: false
    });
    
    this.conversationCache = new NodeCache({ 
      stdTTL: 1800, // 30 minutes
      checkperiod: 120,
      useClones: false
    });
    
    // Stats tracking
    this.stats = {
      hits: 0,
      misses: 0,
      sets: 0
    };
  }

  // Client configuration caching
  getClientConfig(clientId) {
    const cached = this.clientConfigCache.get(`client_${clientId}`);
    if (cached) {
      this.stats.hits++;
      return cached;
    }
    this.stats.misses++;
    return null;
  }

  setClientConfig(clientId, config) {
    this.clientConfigCache.set(`client_${clientId}`, config);
    this.stats.sets++;
  }

  invalidateClientConfig(clientId) {
    this.clientConfigCache.del(`client_${clientId}`);
  }

  // Conversation caching (for recent messages)
  getConversation(clientId, conversationId) {
    const cached = this.conversationCache.get(`conv_${clientId}_${conversationId}`);
    if (cached) {
      this.stats.hits++;
      return cached;
    }
    this.stats.misses++;
    return null;
  }

  setConversation(clientId, conversationId, messages) {
    this.conversationCache.set(`conv_${clientId}_${conversationId}`, messages);
    this.stats.sets++;
  }

  // Cache management
  clearAll() {
    this.clientConfigCache.flushAll();
    this.conversationCache.flushAll();
    console.log('All caches cleared');
  }

  getStats() {
    return {
      ...this.stats,
      hitRate: this.stats.hits / (this.stats.hits + this.stats.misses) || 0,
      clientConfigKeys: this.clientConfigCache.keys().length,
      conversationKeys: this.conversationCache.keys().length
    };
  }

  // Health check
  isHealthy() {
    try {
      // Test cache operations
      const testKey = 'health_check';
      this.clientConfigCache.set(testKey, { test: true }, 1);
      const result = this.clientConfigCache.get(testKey);
      this.clientConfigCache.del(testKey);
      
      return !!result;
    } catch (error) {
      console.error('Cache health check failed:', error);
      return false;
    }
  }
}

// Create singleton instance
const cacheService = new CacheService();

module.exports = cacheService;

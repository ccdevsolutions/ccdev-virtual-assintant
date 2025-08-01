const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const validator = require('validator');

class UserService {
  constructor(firebaseService) {
    this.firebaseService = firebaseService;
    this.jwtSecret = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';
    this.jwtExpiry = process.env.JWT_EXPIRY || '7d';
    this.saltRounds = 12;
    
    // In-memory user storage for development (like clientService)
    this.mockUsers = new Map();
    
    // Initialize demo users (async, but don't await in constructor)
    this.initMockUsers().catch(error => {
      console.error('Error initializing demo users:', error);
    });
  }

  // Initialize with some demo users
  async initMockUsers() {
    if (!this.firebaseService.isConnected()) {
      console.log('📝 Initializing mock user data...');
      
      // Demo admin user
      const adminPasswordHash = bcrypt.hashSync('admin123', this.saltRounds);
      this.mockUsers.set('admin@demo.com', {
        id: 'user_admin_123',
        email: 'admin@demo.com',
        firstName: 'Admin',
        lastName: 'User',
        password: adminPasswordHash,
        role: 'admin',
        isVerified: true,
        plan: 'enterprise',
        createdAt: new Date('2024-01-01').toISOString(),
        updatedAt: new Date().toISOString(),
        lastLoginAt: null,
        clients: ['demo-client-1', 'demo-client-2', 'demo-client-123']
      });

      // Demo customer user
      const customerPasswordHash = bcrypt.hashSync('customer123', this.saltRounds);
      this.mockUsers.set('demo@customer.com', {
        id: 'user_customer_456',
        email: 'demo@customer.com',
        firstName: 'Demo',
        lastName: 'Customer',
        password: customerPasswordHash,
        role: 'customer',
        isVerified: true,
        plan: 'pro',
        createdAt: new Date('2024-01-15').toISOString(),
        updatedAt: new Date().toISOString(),
        lastLoginAt: null,
        clients: ['demo-client-1']
      });

      console.log('✅ Mock user data initialized');
      console.log('🔑 Demo accounts:');
      console.log('   Admin: admin@demo.com / admin123');
      console.log('   Customer: demo@customer.com / customer123');
    } else {
      // If Firebase is connected, seed it with demo users
      await this.seedFirebaseWithDemoUsers();
    }
  }

  // Seed Firebase with demo users if they don't exist
  async seedFirebaseWithDemoUsers() {
    try {
      console.log('📝 Checking Firebase for demo users...');
      
      // Check if admin user exists
      const adminExists = await this.getUserByEmail('admin@demo.com');
      if (!adminExists) {
        console.log('🔧 Creating admin demo user in Firebase...');
        const adminPasswordHash = bcrypt.hashSync('admin123', this.saltRounds);
        const adminUser = {
          id: 'user_admin_123',
          email: 'admin@demo.com',
          firstName: 'Admin',
          lastName: 'User',
          password: adminPasswordHash,
          role: 'admin',
          isVerified: true,
          plan: 'enterprise',
          createdAt: new Date('2024-01-01').toISOString(),
          updatedAt: new Date().toISOString(),
          lastLoginAt: null,
          clients: ['demo-client-1', 'demo-client-2', 'demo-client-123']
        };
        
        const db = this.firebaseService.getFirestore();
        await db.collection('users').doc(adminUser.id).set(adminUser);
      }

      // Check if customer user exists
      const customerExists = await this.getUserByEmail('demo@customer.com');
      if (!customerExists) {
        console.log('🔧 Creating customer demo user in Firebase...');
        const customerPasswordHash = bcrypt.hashSync('customer123', this.saltRounds);
        const customerUser = {
          id: 'user_customer_456',
          email: 'demo@customer.com',
          firstName: 'Demo',
          lastName: 'Customer',
          password: customerPasswordHash,
          role: 'customer',
          isVerified: true,
          plan: 'pro',
          createdAt: new Date('2024-01-15').toISOString(),
          updatedAt: new Date().toISOString(),
          lastLoginAt: null,
          clients: ['demo-client-1']
        };
        
        const db = this.firebaseService.getFirestore();
        await db.collection('users').doc(customerUser.id).set(customerUser);
      }

      console.log('✅ Firebase demo users ready');
      console.log('🔑 Demo accounts:');
      console.log('   Admin: admin@demo.com / admin123');
      console.log('   Customer: demo@customer.com / customer123');
    } catch (error) {
      console.error('❌ Error seeding Firebase with demo users:', error);
    }
  }

  // Validate user input
  validateUserData(userData, isUpdate = false) {
    const errors = [];

    if (!isUpdate || userData.email) {
      if (!userData.email || !validator.isEmail(userData.email)) {
        errors.push('Valid email address is required');
      }
    }

    if (!isUpdate || userData.password) {
      if (!userData.password || userData.password.length < 6) {
        errors.push('Password must be at least 6 characters long');
      }
    }

    if (!isUpdate || userData.firstName) {
      if (!userData.firstName || userData.firstName.trim().length < 2) {
        errors.push('First name must be at least 2 characters long');
      }
    }

    if (!isUpdate || userData.lastName) {
      if (!userData.lastName || userData.lastName.trim().length < 2) {
        errors.push('Last name must be at least 2 characters long');
      }
    }

    return errors;
  }

  // Hash password
  async hashPassword(password) {
    return await bcrypt.hash(password, this.saltRounds);
  }

  // Compare password
  async comparePassword(password, hash) {
    return await bcrypt.compare(password, hash);
  }

  // Generate JWT token
  generateToken(userId, email, role = 'customer') {
    const payload = {
      userId,
      email,
      role,
      iat: Math.floor(Date.now() / 1000)
    };

    return jwt.sign(payload, this.jwtSecret, { 
      expiresIn: this.jwtExpiry,
      issuer: 'virtual-assistant-api',
      audience: 'virtual-assistant-app'
    });
  }

  // Verify JWT token
  verifyToken(token) {
    try {
      return jwt.verify(token, this.jwtSecret, {
        issuer: 'virtual-assistant-api',
        audience: 'virtual-assistant-app'
      });
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }

  // Register new user
  async registerUser(userData) {
    try {
      // Validate input
      const validationErrors = this.validateUserData(userData);
      if (validationErrors.length > 0) {
        throw new Error(`Validation failed: ${validationErrors.join(', ')}`);
      }

      const { email, password, firstName, lastName } = userData;
      const normalizedEmail = email.toLowerCase().trim();

      // Check if user already exists
      const existingUser = await this.getUserByEmail(normalizedEmail);
      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      // Hash password
      const hashedPassword = await this.hashPassword(password);

      // Create user object
      const newUser = {
        id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        email: normalizedEmail,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        password: hashedPassword,
        role: 'customer',
        isVerified: false,
        plan: 'free',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastLoginAt: null,
        clients: []
      };

      // Save user
      if (this.firebaseService.isConnected()) {
        const db = this.firebaseService.getFirestore();
        await db.collection('users').doc(newUser.id).set(newUser);
      } else {
        this.mockUsers.set(normalizedEmail, newUser);
      }

      // Return user without password
      const { password: _, ...userWithoutPassword } = newUser;
      return userWithoutPassword;

    } catch (error) {
      console.error('Error registering user:', error);
      throw error;
    }
  }

  // Login user
  async loginUser(email, password) {
    try {
      const normalizedEmail = email.toLowerCase().trim();
      
      // Get user
      const user = await this.getUserByEmail(normalizedEmail);
      if (!user) {
        throw new Error('Invalid credentials');
      }

      // Verify password
      const isPasswordValid = await this.comparePassword(password, user.password);
      if (!isPasswordValid) {
        throw new Error('Invalid credentials');
      }

      // Update last login
      await this.updateUserLastLogin(user.id);

      // Generate token
      const token = this.generateToken(user.id, user.email, user.role);

      // Return user and token (without password)
      const { password: _, ...userWithoutPassword } = user;
      return {
        user: userWithoutPassword,
        token
      };

    } catch (error) {
      console.error('Error logging in user:', error);
      throw error;
    }
  }

  // Get user by email
  async getUserByEmail(email) {
    try {
      const normalizedEmail = email.toLowerCase().trim();

      if (this.firebaseService.isConnected()) {
        const db = this.firebaseService.getFirestore();
        const snapshot = await db.collection('users')
          .where('email', '==', normalizedEmail)
          .limit(1)
          .get();

        if (snapshot.empty) {
          return null;
        }

        const doc = snapshot.docs[0];
        return { id: doc.id, ...doc.data() };
      } else {
        return this.mockUsers.get(normalizedEmail) || null;
      }
    } catch (error) {
      console.error('Error getting user by email:', error);
      throw error;
    }
  }

  // Get user by ID
  async getUserById(userId) {
    try {
      if (this.firebaseService.isConnected()) {
        const db = this.firebaseService.getFirestore();
        const doc = await db.collection('users').doc(userId).get();
        
        if (!doc.exists) {
          return null;
        }

        return { id: doc.id, ...doc.data() };
      } else {
        // Search through mock users
        for (const user of this.mockUsers.values()) {
          if (user.id === userId) {
            return user;
          }
        }
        return null;
      }
    } catch (error) {
      console.error('Error getting user by ID:', error);
      throw error;
    }
  }

  // Update user's last login
  async updateUserLastLogin(userId) {
    try {
      const now = new Date().toISOString();

      if (this.firebaseService.isConnected()) {
        const db = this.firebaseService.getFirestore();
        await db.collection('users').doc(userId).update({
          lastLoginAt: now,
          updatedAt: now
        });
      } else {
        // Update in mock data
        for (const [email, user] of this.mockUsers.entries()) {
          if (user.id === userId) {
            user.lastLoginAt = now;
            user.updatedAt = now;
            this.mockUsers.set(email, user);
            break;
          }
        }
      }
    } catch (error) {
      console.error('Error updating user last login:', error);
    }
  }

  // Update user profile
  async updateUser(userId, updates) {
    try {
      // Validate updates
      const validationErrors = this.validateUserData(updates, true);
      if (validationErrors.length > 0) {
        throw new Error(`Validation failed: ${validationErrors.join(', ')}`);
      }

      // Hash password if provided
      if (updates.password) {
        updates.password = await this.hashPassword(updates.password);
      }

      updates.updatedAt = new Date().toISOString();

      if (this.firebaseService.isConnected()) {
        const db = this.firebaseService.getFirestore();
        await db.collection('users').doc(userId).update(updates);
        
        // Get updated user
        return await this.getUserById(userId);
      } else {
        // Update in mock data
        for (const [email, user] of this.mockUsers.entries()) {
          if (user.id === userId) {
            const updatedUser = { ...user, ...updates };
            this.mockUsers.set(email, updatedUser);
            return updatedUser;
          }
        }
        throw new Error('User not found');
      }
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  }

  // Get all users (admin only)
  async getAllUsers() {
    try {
      if (this.firebaseService.isConnected()) {
        const db = this.firebaseService.getFirestore();
        const snapshot = await db.collection('users').get();
        
        return snapshot.docs.map(doc => {
          const { password, ...userWithoutPassword } = { id: doc.id, ...doc.data() };
          return userWithoutPassword;
        });
      } else {
        return Array.from(this.mockUsers.values()).map(user => {
          const { password, ...userWithoutPassword } = user;
          return userWithoutPassword;
        });
      }
    } catch (error) {
      console.error('Error getting all users:', error);
      throw error;
    }
  }

  // Delete user
  async deleteUser(userId) {
    try {
      if (this.firebaseService.isConnected()) {
        const db = this.firebaseService.getFirestore();
        await db.collection('users').doc(userId).delete();
      } else {
        // Remove from mock data
        for (const [email, user] of this.mockUsers.entries()) {
          if (user.id === userId) {
            this.mockUsers.delete(email);
            break;
          }
        }
      }
      return true;
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  }

  // Add client to user
  async addClientToUser(userId, clientId) {
    try {
      const user = await this.getUserById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      const clients = user.clients || [];
      if (!clients.includes(clientId)) {
        clients.push(clientId);
        await this.updateUser(userId, { clients });
      }

      return true;
    } catch (error) {
      console.error('Error adding client to user:', error);
      throw error;
    }
  }

  // Remove client from user
  async removeClientFromUser(userId, clientId) {
    try {
      const user = await this.getUserById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      const clients = (user.clients || []).filter(id => id !== clientId);
      await this.updateUser(userId, { clients });

      return true;
    } catch (error) {
      console.error('Error removing client from user:', error);
      throw error;
    }
  }

  // Check if user owns client
  async userOwnsClient(userId, clientId) {
    try {
      const user = await this.getUserById(userId);
      if (!user) {
        return false;
      }

      return (user.clients || []).includes(clientId);
    } catch (error) {
      console.error('Error checking client ownership:', error);
      return false;
    }
  }

  // Get user's clients with full data
  async getUserClients(userId) {
    try {
      const user = await this.getUserById(userId);
      if (!user) {
        return [];
      }

      const clientIds = user.clients || [];
      
      // Get full client data for each client ID
      const clients = [];
      for (const clientId of clientIds) {
        try {
          const clientConfig = await this.firebaseService.getClientConfig(clientId);
          if (clientConfig) {
            clients.push(clientConfig);
          }
        } catch (error) {
          console.error(`Error fetching client ${clientId}:`, error);
        }
      }

      return clients;
    } catch (error) {
      console.error('Error getting user clients:', error);
      return [];
    }
  }

  // Get all clients with owner information (admin only)
  async getAllClientsWithOwners() {
    try {
      const allClients = await this.firebaseService.getAllClients();
      
      // Add owner information to each client
      const clientsWithOwners = await Promise.all(
        allClients.map(async (client) => {
          if (client.ownerId) {
            try {
              const owner = await this.getUserById(client.ownerId);
              return {
                ...client,
                ownerInfo: owner ? {
                  id: owner.id,
                  name: `${owner.firstName} ${owner.lastName}`,
                  email: owner.email,
                  role: owner.role
                } : null
              };
            } catch (error) {
              console.error(`Error fetching owner for client ${client.id}:`, error);
              return { ...client, ownerInfo: null };
            }
          }
          return { ...client, ownerInfo: null };
        })
      );

      return clientsWithOwners;
    } catch (error) {
      console.error('Error getting all clients with owners:', error);
      return [];
    }
  }
}

module.exports = UserService; 
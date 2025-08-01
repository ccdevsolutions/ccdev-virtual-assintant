import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null); // Initialize as null first
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Initialize token from localStorage after component mounts
  useEffect(() => {
    try {
      const storedToken = localStorage.getItem('auth_token');
      if (storedToken) {
        setToken(storedToken);
      }
    } catch (error) {
      console.warn('Could not access localStorage:', error);
    }
  }, []);

  // Configure axios defaults after component mounts
  useEffect(() => {
    try {
      const baseURL = process.env.NODE_ENV === 'production' 
        ? window.location.origin 
        : process.env.REACT_APP_API_URL || 'http://localhost:3001';
      
      axios.defaults.baseURL = baseURL;
      console.log('Axios configured with baseURL:', baseURL);
    } catch (error) {
      console.warn('Could not set axios baseURL:', error);
      // Fallback to environment variable or localhost
      axios.defaults.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:3001';
    }
  }, []);

  // Set up axios interceptor for authentication
  useEffect(() => {
    const requestInterceptor = axios.interceptors.request.use(
      (config) => {
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    const responseInterceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Token is invalid or expired
          logout();
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.request.eject(requestInterceptor);
      axios.interceptors.response.eject(responseInterceptor);
    };
  }, [token]);

  // Load user on mount if token exists
  useEffect(() => {
    const loadUser = async () => {
      if (token) {
        try {
          const response = await axios.get('/api/auth/me');
          setUser(response.data);
          setIsAuthenticated(true);
        } catch (error) {
          console.error('Failed to load user:', error);
          // Token is invalid
          logout();
        }
      }
      setLoading(false);
    };

    loadUser();
  }, [token]);

  // Register new user
  const register = async (userData) => {
    try {
      setLoading(true);
      const response = await axios.post('/api/auth/register', userData);
      
      toast.success('Registration successful! Please log in.');
      return response.data;
    } catch (error) {
      console.error('Registration error:', error);
      
      const errorMessage = error.response?.data?.error || 'Registration failed';
      toast.error(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Login user
  const login = async (email, password) => {
    try {
      setLoading(true);
      console.log('Attempting login with:', { email, baseURL: axios.defaults.baseURL });
      
      const response = await axios.post('/api/auth/login', {
        email,
        password
      });

      console.log('Login response:', response.data);
      const { user: userData, token: authToken } = response.data;
      
      // Validate response data
      if (!userData || !authToken) {
        throw new Error('Invalid response from server');
      }
      
      // Store token safely
      try {
        localStorage.setItem('auth_token', authToken);
      } catch (error) {
        console.warn('Could not save token to localStorage:', error);
      }
      
      setToken(authToken);
      setUser(userData);
      setIsAuthenticated(true);

      // Safe access to user properties
      const welcomeName = userData.firstName || userData.email || 'User';
      toast.success(`Welcome back, ${welcomeName}!`);
      return userData;
    } catch (error) {
      console.error('Login error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        config: error.config
      });
      
      const errorMessage = error.response?.data?.error || error.message || 'Login failed';
      toast.error(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Logout user
  const logout = () => {
    try {
      localStorage.removeItem('auth_token');
    } catch (error) {
      console.warn('Could not remove token from localStorage:', error);
    }
    
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
    toast.success('Logged out successfully');
  };

  // Update user profile
  const updateProfile = async (updates) => {
    try {
      setLoading(true);
      const response = await axios.put('/api/auth/profile', updates);
      
      setUser(response.data.user);
      toast.success('Profile updated successfully');
      return response.data.user;
    } catch (error) {
      console.error('Update profile error:', error);
      
      const errorMessage = error.response?.data?.error || 'Failed to update profile';
      toast.error(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Change password
  const changePassword = async (currentPassword, newPassword) => {
    try {
      setLoading(true);
      await axios.put('/api/auth/password', {
        currentPassword,
        newPassword
      });
      
      toast.success('Password changed successfully');
    } catch (error) {
      console.error('Change password error:', error);
      
      const errorMessage = error.response?.data?.error || 'Failed to change password';
      toast.error(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Generic authenticated request function
  const makeAuthenticatedRequest = async (url, options = {}) => {
    try {
      const response = await axios({
        url,
        ...options
      });
      return response;
    } catch (error) {
      console.error('Authenticated request error:', error);
      throw error;
    }
  };

  // Get user's clients (admin sees all, customers see only their own)
  const getUserClients = async () => {
    try {
      const response = await axios.get('/api/admin/clients');
      console.log('getUserClients response:', response.data);
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      console.error('Get user clients error:', error);
      // Return empty array on error to prevent map() errors
      return [];
    }
  };

  // Create new client
  const createClient = async (clientData) => {
    try {
      const response = await axios.post('/api/admin/clients', clientData);
      toast.success('Bot created successfully!');
      return response.data;
    } catch (error) {
      console.error('Create client error:', error);
      
      const errorMessage = error.response?.data?.error || 'Failed to create bot';
      toast.error(errorMessage);
      throw new Error(errorMessage);
    }
  };

  // Update client
  const updateClient = async (clientId, updates) => {
    try {
      await axios.put(`/api/admin/clients/${clientId}`, updates);
      toast.success('Bot updated successfully!');
    } catch (error) {
      console.error('Update client error:', error);
      
      const errorMessage = error.response?.data?.error || 'Failed to update bot';
      toast.error(errorMessage);
      throw new Error(errorMessage);
    }
  };

  // Delete client
  const deleteClient = async (clientId) => {
    try {
      await axios.delete(`/api/admin/clients/${clientId}`);
      toast.success('Bot deleted successfully');
    } catch (error) {
      console.error('Delete client error:', error);
      
      const errorMessage = error.response?.data?.error || 'Failed to delete bot';
      toast.error(errorMessage);
      throw new Error(errorMessage);
    }
  };

  // Get single client
  const getClient = async (clientId) => {
    try {
      const response = await axios.get(`/api/admin/clients/${clientId}`);
      return response.data;
    } catch (error) {
      console.error('Get client error:', error);
      throw new Error('Failed to fetch bot details');
    }
  };

  // Generate embed code
  const generateEmbedCode = (clientId, options = {}) => {
    try {
      const baseUrl = window.location.origin;
      const position = options.position || 'bottom-right';
      const debug = options.debug ? ' data-debug="true"' : '';
      
      return `<script src="${baseUrl}/loader.js" data-client-id="${clientId}" data-position="${position}"${debug}></script>`;
    } catch (error) {
      console.warn('Could not generate embed code:', error);
      return `<script src="/loader.js" data-client-id="${clientId}"></script>`;
    }
  };

  const value = {
    // State
    user,
    token,
    loading,
    isAuthenticated,
    
    // Authentication methods
    register,
    login,
    logout,
    updateProfile,
    changePassword,
    
    // Client management methods
    getUserClients,
    createClient,
    updateClient,
    deleteClient,
    getClient,
    generateEmbedCode,
    
    // Utility methods
    makeAuthenticatedRequest
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 
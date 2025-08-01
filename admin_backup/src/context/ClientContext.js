import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const ClientContext = createContext();

// Configure axios defaults
axios.defaults.baseURL = process.env.NODE_ENV === 'production' 
  ? window.location.origin 
  : 'http://localhost:3001';

export const useClients = () => {
  const context = useContext(ClientContext);
  if (!context) {
    throw new Error('useClients must be used within a ClientProvider');
  }
  return context;
};

export const ClientProvider = ({ children }) => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch all clients
  const fetchClients = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get('/api/admin/clients');
      setClients(response.data);
    } catch (err) {
      setError('Failed to fetch clients');
      toast.error('Failed to load clients');
      console.error('Error fetching clients:', err);
    } finally {
      setLoading(false);
    }
  };

  // Get a single client
  const getClient = async (clientId) => {
    try {
      const response = await axios.get(`/api/admin/clients/${clientId}`);
      return response.data;
    } catch (err) {
      console.error('Error fetching client:', err);
      toast.error(`Failed to load client details: ${err.response?.status || 'Network error'}`);
      throw err;
    }
  };

  // Create a new client
  const createClient = async (clientData) => {
    try {
      const response = await axios.post('/api/admin/clients', clientData);
      const newClient = response.data;
      setClients(prev => [...prev, newClient]);
      toast.success('Client created successfully');
      return newClient;
    } catch (err) {
      toast.error('Failed to create client');
      throw err;
    }
  };

  // Update a client
  const updateClient = async (clientId, updates) => {
    try {
      await axios.put(`/api/admin/clients/${clientId}`, updates);
      setClients(prev => 
        prev.map(client => 
          client.id === clientId 
            ? { ...client, ...updates, updatedAt: new Date().toISOString() }
            : client
        )
      );
      toast.success('Client updated successfully');
    } catch (err) {
      toast.error('Failed to update client');
      throw err;
    }
  };

  // Delete a client
  const deleteClient = async (clientId) => {
    try {
      await axios.delete(`/api/admin/clients/${clientId}`);
      setClients(prev => prev.filter(client => client.id !== clientId));
      toast.success('Client deleted successfully');
    } catch (err) {
      toast.error('Failed to delete client');
      throw err;
    }
  };

  // Test Gemini API key
  const testGeminiKey = async (apiKey) => {
    try {
      const response = await axios.post('/api/admin/test-gemini', { apiKey });
      return response.data;
    } catch (err) {
      throw err;
    }
  };

  // Generate embed code for a client
  const generateEmbedCode = (clientId, options = {}) => {
    const baseUrl = window.location.origin;
    const position = options.position || 'bottom-right';
    const debug = options.debug ? ' data-debug="true"' : '';
    
    return `<script src="${baseUrl}/loader.js" data-client-id="${clientId}" data-position="${position}"${debug}></script>`;
  };

  // Load clients on mount
  useEffect(() => {
    fetchClients();
  }, []);

  const value = {
    clients,
    loading,
    error,
    fetchClients,
    getClient,
    createClient,
    updateClient,
    deleteClient,
    testGeminiKey,
    generateEmbedCode
  };

  return (
    <ClientContext.Provider value={value}>
      {children}
    </ClientContext.Provider>
  );
}; 
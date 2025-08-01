import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit, Trash2, Globe, Copy, Eye, Bot, ChevronRight, MessageCircle, Zap } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import BotTester from './BotTester';
import QuickSetupModal from './QuickSetupModal';

const BotListContainer = styled.div`
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  margin-bottom: 32px;
`;

const Header = styled.div`
  padding: 24px;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Title = styled.h2`
  font-size: 20px;
  font-weight: 600;
  color: #1a202c;
  margin: 0;
`;

const HeaderButtons = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
`;

const CreateButton = styled(motion.button)`
  display: flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 10px 16px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
  }
`;

const QuickSetupButton = styled(motion.button)`
  display: flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  border: none;
  padding: 10px 16px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
  }

  &:before {
    content: 'FAST';
    position: absolute;
    top: -8px;
    right: -8px;
    background: #f59e0b;
    color: white;
    font-size: 10px;
    font-weight: 700;
    padding: 2px 6px;
    border-radius: 4px;
    line-height: 1;
  }
`;

const BotGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  padding: 24px;
`;

const BotCard = styled(motion.div)`
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px;
  background: white;
  transition: all 0.2s;
  display: flex;
  flex-direction: column;
  min-height: 200px;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    border-color: #667eea;
  }
`;

const BotHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
`;

const BotAvatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: ${props => props.color || '#667eea'};
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
`;

const BotInfo = styled.div`
  flex: 1;
`;

const BotName = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: #1a202c;
  margin: 0 0 4px 0;
`;

const BotStatus = styled.div`
  font-size: 12px;
  color: #10b981;
  display: flex;
  align-items: center;
  gap: 4px;
`;

const BotDescription = styled.p`
  color: #6b7280;
  font-size: 14px;
  margin-bottom: 16px;
  line-height: 1.4;
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const BotActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: auto;
  padding-top: 16px;
  border-top: 1px solid #f3f4f6;
  justify-content: flex-start;
  align-items: center;
`;

const ActionButton = styled(motion.button)`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 6px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
  min-height: 32px;
  flex-shrink: 0;

  ${props => props.variant === 'primary' ? `
    background: #667eea;
    color: white;
    border: none;
    &:hover { 
      background: #5a67d8; 
      transform: translateY(-1px);
      box-shadow: 0 2px 4px rgba(102, 126, 234, 0.3);
    }
  ` : props.variant === 'danger' ? `
    background: #fef2f2;
    color: #dc2626;
    border: 1px solid #fecaca;
    &:hover { 
      background: #fee2e2;
      transform: translateY(-1px);
      box-shadow: 0 2px 4px rgba(220, 38, 38, 0.2);
    }
  ` : `
    background: #f8fafc;
    color: #475569;
    border: 1px solid #e2e8f0;
    &:hover { 
      background: #f1f5f9;
      border-color: #cbd5e1;
      transform: translateY(-1px);
      box-shadow: 0 2px 4px rgba(71, 85, 105, 0.1);
    }
  `}
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: #6b7280;
`;

const EmptyIcon = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: #f3f4f6;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
  color: #9ca3af;
`;

const EmptyTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 8px;
`;

const EmptyText = styled.p`
  margin-bottom: 24px;
`;

const LoadingState = styled.div`
  padding: 40px;
  text-align: center;
  color: #6b7280;
`;

const FilterSection = styled.div`
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 24px;
`;

const FilterRow = styled.div`
  display: flex;
  gap: 16px;
  align-items: center;
  flex-wrap: wrap;
`;

const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
  min-width: 200px;
`;

const FilterLabel = styled.label`
  font-size: 14px;
  font-weight: 500;
  color: #374151;
`;

const FilterSelect = styled.select`
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  color: #374151;
  background: white;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const FilterInput = styled.input`
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  color: #374151;
  background: white;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }

  &::placeholder {
    color: #9ca3af;
  }
`;

const ClearFiltersButton = styled.button`
  padding: 8px 16px;
  background: #6b7280;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #4b5563;
  }
`;

const OwnerInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
  padding: 8px 12px;
  background: #f3f4f6;
  border-radius: 6px;
`;

const OwnerAvatar = styled.div`
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #667eea;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 600;
`;

const OwnerDetails = styled.div`
  flex: 1;
`;

const OwnerName = styled.div`
  font-size: 12px;
  font-weight: 500;
  color: #374151;
`;

const OwnerRole = styled.div`
  font-size: 11px;
  color: #6b7280;
  text-transform: uppercase;
`;

const ResultsInfo = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  font-size: 14px;
  color: #6b7280;
`;

const BotList = ({ onCreateBot, onEditBot }) => {
  const [bots, setBots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [testingBot, setTestingBot] = useState(null);
  const [showQuickSetup, setShowQuickSetup] = useState(false);
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({
    owner: 'all',
    search: ''
  });
  const { getUserClients, deleteClient, generateEmbedCode, user, makeAuthenticatedRequest, createClient } = useAuth();

  useEffect(() => {
    loadBots();
    if (user?.role === 'admin') {
      loadUsers();
    }
  }, [user]);

  useEffect(() => {
    loadBots();
  }, [filters]);

  const loadBots = async () => {
    try {
      setLoading(true);
      console.log('Loading bots...');
      
      let userBots;
      if (user?.role === 'admin') {
        // Admin can see all bots with filtering
        const params = new URLSearchParams();
        if (filters.owner !== 'all') params.append('owner', filters.owner);
        if (filters.search) params.append('filter', filters.search);
        
        const response = await makeAuthenticatedRequest(`/api/admin/clients?${params}`);
        userBots = response.data;
      } else {
        // Regular users see only their bots
        userBots = await getUserClients();
      }
      
      console.log('Received bots:', userBots);
      setBots(userBots || []);
    } catch (error) {
      console.error('Error loading bots:', error);
      toast.error('Failed to load your bots');
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const response = await makeAuthenticatedRequest('/api/admin/users');
      setUsers(response.data || []);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({ owner: 'all', search: '' });
  };

  const handleQuickSetupSave = async (quickBotData) => {
    try {
      // Create a complete bot configuration with defaults
      const botConfig = {
        name: quickBotData.name,
        greeting: quickBotData.greeting || `Hello! I'm ${quickBotData.name}. How can I help you today?`,
        expertiseAreas: quickBotData.expertiseAreas || 'general assistance',
        primaryColor: quickBotData.primaryColor || '#667eea',
        
        // Bot Documentation defaults
        customInstructions: quickBotData.customInstructions || '',
        knowledgeBase: '',
        
        // Personality & Behavior defaults
        responseStyle: 'helpful',
        personality: 'professional',
        
        // Advanced Parameters defaults
        maxTokens: 500,
        temperature: 0.7,
        responseRestrictions: '',
        
        // Contact & Escalation defaults
        supportContact: '',
        escalationKeywords: '',
        
        // Channel Settings defaults
        enableWebsite: true,
        enableWhatsApp: false,
        enableTelegram: false,
        enableSlack: false,
        
        // Widget Appearance defaults
        avatarUrl: '',
        position: 'bottom-right',
        widgetSize: 'medium',
        borderRadius: 'medium',
        shadowStyle: 'medium',
        animationStyle: 'fade',
        themeStyle: 'modern',
        customCSS: '',
        
        // API Key (optional)
        geminiApiKey: ''
      };

      console.log('🚀 Creating bot with Quick Setup data:', botConfig);
      
      // Actually create the bot via API
      const newBot = await createClient(botConfig);
      
      console.log('✅ Bot created successfully:', newBot);
      
      // Close the modal
      setShowQuickSetup(false);
      
      // Show success message
      toast.success(`✨ ${quickBotData.name} created successfully! You can customize it further by editing it.`);
      
      // Refresh the bot list to show the new bot
      await loadBots();
      
    } catch (error) {
      console.error('Quick setup error:', error);
      toast.error(`Failed to create bot: ${error.message || 'Please try again.'}`);
    }
  };

  const handleDeleteBot = async (botId, botName) => {
    if (!window.confirm(`Are you sure you want to delete "${botName}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await deleteClient(botId);
      setBots((bots || []).filter(bot => bot.id !== botId));
      toast.success(`${botName} deleted successfully`);
    } catch (error) {
      console.error('Error deleting bot:', error);
      toast.error('Failed to delete bot');
    }
  };

  const handleCopyEmbedCode = (botId) => {
    const embedCode = generateEmbedCode(botId);
    navigator.clipboard.writeText(embedCode).then(() => {
      toast.success('Embed code copied to clipboard!');
    }).catch(() => {
      toast.error('Failed to copy embed code');
    });
  };

  const getOwnerInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const handleViewBot = (botId) => {
    window.open(`http://localhost:3002?clientId=${botId}`, '_blank');
  };

  if (loading) {
    return (
      <BotListContainer>
        <Header>
          <Title>Your AI Assistants</Title>
        </Header>
        <LoadingState>
          <div>Loading your bots...</div>
        </LoadingState>
      </BotListContainer>
    );
  }

  return (
    <>
    <BotListContainer>
      <Header>
        <Title>{user?.role === 'admin' ? 'All AI Assistants' : 'Your AI Assistants'}</Title>
        <HeaderButtons>
          <QuickSetupButton
            onClick={() => setShowQuickSetup(true)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Zap size={16} />
            Quick Setup
          </QuickSetupButton>
          <CreateButton
            onClick={onCreateBot}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Plus size={16} />
            Create New Bot
          </CreateButton>
        </HeaderButtons>
      </Header>

      {user?.role === 'admin' && (
        <FilterSection>
          <FilterRow>
            <FilterGroup>
              <FilterLabel>Filter by Owner</FilterLabel>
              <FilterSelect
                value={filters.owner}
                onChange={(e) => handleFilterChange('owner', e.target.value)}
              >
                <option value="all">All Owners</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.email}) - {u.role}
                  </option>
                ))}
              </FilterSelect>
            </FilterGroup>
            
            <FilterGroup>
              <FilterLabel>Search</FilterLabel>
              <FilterInput
                type="text"
                placeholder="Search bots, owners..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
              />
            </FilterGroup>
            
            <div style={{ alignSelf: 'flex-end' }}>
              <ClearFiltersButton onClick={clearFilters}>
                Clear Filters
              </ClearFiltersButton>
            </div>
          </FilterRow>
        </FilterSection>
      )}

      <ResultsInfo>
        <span>Showing {(bots || []).length} bot{(bots || []).length !== 1 ? 's' : ''}</span>
        {user?.role === 'admin' && (filters.owner !== 'all' || filters.search) && (
          <span>Filters applied</span>
        )}
      </ResultsInfo>

      {(bots || []).length === 0 ? (
        <EmptyState>
          <EmptyIcon>
            <Bot size={36} />
          </EmptyIcon>
          <EmptyTitle>No AI assistants yet</EmptyTitle>
          <EmptyText>
            Create your first AI assistant to provide intelligent customer support on your website.
          </EmptyText>
          <CreateButton
            onClick={onCreateBot}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Plus size={16} />
            Create Your First Bot
          </CreateButton>
        </EmptyState>
      ) : (
        <BotGrid>
          {(bots || []).map((bot) => (
            <BotCard
              key={bot.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <BotHeader>
                <BotAvatar color={bot.primaryColor}>
                  <Bot size={20} />
                </BotAvatar>
                <BotInfo>
                  <BotName>{bot.name}</BotName>
                  <BotStatus>
                    ● Active
                  </BotStatus>
                </BotInfo>
              </BotHeader>

              <BotDescription>
                {bot.greeting || 'A helpful AI assistant for your website'}
              </BotDescription>

              {user?.role === 'admin' && bot.ownerInfo && (
                <OwnerInfo>
                  <OwnerAvatar>
                    {getOwnerInitials(bot.ownerInfo.name)}
                  </OwnerAvatar>
                  <OwnerDetails>
                    <OwnerName>{bot.ownerInfo.name}</OwnerName>
                    <OwnerRole>{bot.ownerInfo.role}</OwnerRole>
                  </OwnerDetails>
                </OwnerInfo>
              )}

              <BotActions>
                {/* <ActionButton
                  variant="primary"
                  onClick={() => handleViewBot(bot.id)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Eye size={14} />
                  Preview
                </ActionButton> */}
                
                <ActionButton
                variant="primary"
                  onClick={() => setTestingBot(bot)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <MessageCircle size={14} />
                  Test
                </ActionButton>

                <ActionButton
                  onClick={() => onEditBot(bot)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Edit size={14} />
                  Edit
                </ActionButton>

                <ActionButton
                  onClick={() => handleCopyEmbedCode(bot.id)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Copy size={14} />
                  Embed
                </ActionButton>

                <ActionButton
                  variant="danger"
                  onClick={() => handleDeleteBot(bot.id, bot.name)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Trash2 size={14} />
                  Delete
                </ActionButton>
              </BotActions>
            </BotCard>
          ))}
        </BotGrid>
      )}
    </BotListContainer>

    <AnimatePresence>
      {testingBot && (
        <BotTester
          bot={testingBot}
          onClose={() => setTestingBot(null)}
        />
      )}
      {showQuickSetup && (
        <QuickSetupModal
          onClose={() => setShowQuickSetup(false)}
          onSave={handleQuickSetupSave}
        />
      )}
    </AnimatePresence>
  </>
  );
};

export default BotList; 
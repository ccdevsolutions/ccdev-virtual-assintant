import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { 
  Smartphone, 
  MessageCircle, 
  Send, 
  Facebook, 
  Globe,
  Settings,
  Power,
  Check,
  X,
  AlertCircle,
  Wifi,
  WifiOff,
  ExternalLink,
  Copy,
  Zap,
  Shield,
  Bell
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Container = styled.div`
  padding: 32px;
  max-width: 1200px;
  margin: 0 auto;
`;

const Header = styled.div`
  margin-bottom: 32px;
`;

const Title = styled.h1`
  font-size: 28px;
  font-weight: 700;
  color: #1a202c;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const Subtitle = styled.p`
  font-size: 16px;
  color: #6b7280;
  line-height: 1.6;
`;

const ChannelsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 24px;
`;

const ChannelCard = styled(motion.div)`
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  border: 1px solid #e5e7eb;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
  }
`;

const ChannelHeader = styled.div`
  padding: 24px;
  background: ${props => props.gradient || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'};
  color: white;
  position: relative;
`;

const ChannelIconContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 12px;
`;

const ChannelIcon = styled.div`
  width: 48px;
  height: 48px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
`;

const ChannelInfo = styled.div`
  flex: 1;
`;

const ChannelName = styled.h3`
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 4px;
`;

const ChannelDescription = styled.p`
  font-size: 14px;
  opacity: 0.9;
  line-height: 1.4;
`;

const StatusBadge = styled.div`
  position: absolute;
  top: 20px;
  right: 20px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 500;
  background: ${props => props.active ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'};
  color: ${props => props.active ? '#10b981' : '#ef4444'};
  border: 1px solid ${props => props.active ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'};
`;

const ChannelContent = styled.div`
  padding: 24px;
`;

const FeaturesList = styled.div`
  margin-bottom: 24px;
`;

const FeatureItem = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  font-size: 14px;
  color: #374151;
`;

const FeatureIcon = styled.div`
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #10b981;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
`;

const ChannelActions = styled.div`
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
`;

const ToggleButton = styled(motion.button)`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 16px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;

  ${props => props.active ? `
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    &:hover { background: linear-gradient(135deg, #059669 0%, #047857 100%); }
  ` : `
    background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
    color: white;
    &:hover { background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%); }
  `}
`;

const ConfigButton = styled(motion.button)`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 16px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid #d1d5db;
  background: white;
  color: #374151;

  &:hover {
    background: #f9fafb;
    border-color: #9ca3af;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const ConfigSection = styled.div`
  border-top: 1px solid #e5e7eb;
  padding-top: 20px;
  margin-top: 20px;
`;

const ConfigTitle = styled.h4`
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ConfigForm = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const FormLabel = styled.label`
  font-size: 12px;
  font-weight: 500;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const FormInput = styled.input`
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }

  &:disabled {
    background: #f3f4f6;
    cursor: not-allowed;
  }
`;

const HelpText = styled.p`
  font-size: 12px;
  color: #6b7280;
  margin-top: 4px;
  line-height: 1.4;
`;

const IntegrationGuide = styled.div`
  background: #f8fafc;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
  margin-top: 12px;
`;

const GuideTitle = styled.h5`
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 8px;
`;

const GuideSteps = styled.ol`
  margin: 0;
  padding-left: 16px;
  font-size: 12px;
  color: #6b7280;
  line-height: 1.5;
`;

const GuideStep = styled.li`
  margin-bottom: 4px;
`;

const CopyButton = styled.button`
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  margin-top: 8px;

  &:hover {
    background: #5a67d8;
  }
`;

const CHANNELS = [
  {
    id: 'web-widget',
    name: 'Website Widget',
    description: 'Embed AI assistant directly on your website',
    icon: Globe,
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    features: [
      'Customizable appearance',
      'Real-time chat',
      'Lead capture integration',
      'Analytics tracking'
    ],
    config: [
      { key: 'position', label: 'Widget Position', type: 'select', options: ['bottom-right', 'bottom-left'], default: 'bottom-right' },
      { key: 'primaryColor', label: 'Primary Color', type: 'color', default: '#667eea' },
      { key: 'greeting', label: 'Greeting Message', type: 'text', default: 'Hi! How can I help you?' }
    ]
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp Business',
    description: 'Connect via WhatsApp for instant messaging',
    icon: MessageCircle,
    gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    features: [
      'WhatsApp Business API',
      'Rich media support',
      'Template messages',
      'Broadcast lists'
    ],
    config: [
      { key: 'phoneNumber', label: 'Business Phone Number', type: 'tel', default: '' },
      { key: 'accessToken', label: 'WhatsApp Access Token', type: 'password', default: '' },
      { key: 'webhookUrl', label: 'Webhook URL', type: 'url', default: '' }
    ],
    setupGuide: [
      'Create a WhatsApp Business account',
      'Apply for WhatsApp Business API access',
      'Configure webhook URL in Meta Developer Console',
      'Generate and add your access token'
    ]
  },
  {
    id: 'telegram',
    name: 'Telegram Bot',
    description: 'Deploy as a Telegram bot for messaging',
    icon: Send,
    gradient: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
    features: [
      'Telegram Bot API',
      'Inline keyboards',
      'File sharing',
      'Group chat support'
    ],
    config: [
      { key: 'botToken', label: 'Bot Token', type: 'password', default: '' },
      { key: 'webhookUrl', label: 'Webhook URL', type: 'url', default: '' }
    ],
    setupGuide: [
      'Create a new bot using @BotFather on Telegram',
      'Copy the bot token provided by BotFather',
      'Set up webhook URL for receiving messages',
      'Test the bot by sending /start command'
    ]
  },
  {
    id: 'messenger',
    name: 'Facebook Messenger',
    description: 'Integrate with Facebook Messenger platform',
    icon: Facebook,
    gradient: 'linear-gradient(135deg, #1877f2 0%, #0c63d4 100%)',
    features: [
      'Messenger Platform API',
      'Persistent menu',
      'Quick replies',
      'Rich attachments'
    ],
    config: [
      { key: 'pageAccessToken', label: 'Page Access Token', type: 'password', default: '' },
      { key: 'verifyToken', label: 'Verify Token', type: 'password', default: '' },
      { key: 'appSecret', label: 'App Secret', type: 'password', default: '' }
    ],
    setupGuide: [
      'Create a Facebook App in Meta Developer Console',
      'Add Messenger product to your app',
      'Generate page access token for your Facebook page',
      'Set up webhook and verify token'
    ]
  }
];

const ChannelSettings = () => {
  const [channelStates, setChannelStates] = useState({});
  const [channelConfigs, setChannelConfigs] = useState({});
  const [loading, setLoading] = useState({});

  const { user } = useAuth();

  useEffect(() => {
    loadChannelStates();
  }, []);

  const loadChannelStates = async () => {
    // Mock data - replace with actual API calls
    const mockStates = {
      'web-widget': { active: true },
      'whatsapp': { active: false },
      'telegram': { active: false },
      'messenger': { active: false }
    };

    const mockConfigs = {
      'web-widget': {
        position: 'bottom-right',
        primaryColor: '#667eea',
        greeting: 'Hi! How can I help you?'
      },
      'whatsapp': {
        phoneNumber: '',
        accessToken: '',
        webhookUrl: ''
      },
      'telegram': {
        botToken: '',
        webhookUrl: ''
      },
      'messenger': {
        pageAccessToken: '',
        verifyToken: '',
        appSecret: ''
      }
    };

    setChannelStates(mockStates);
    setChannelConfigs(mockConfigs);
  };

  const toggleChannel = async (channelId) => {
    try {
      setLoading({ ...loading, [channelId]: true });

      const currentState = channelStates[channelId]?.active || false;
      const newState = !currentState;

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      setChannelStates({
        ...channelStates,
        [channelId]: { active: newState }
      });

      toast.success(`${CHANNELS.find(c => c.id === channelId)?.name} ${newState ? 'enabled' : 'disabled'}`);
    } catch (error) {
      console.error('Error toggling channel:', error);
      toast.error('Failed to update channel status');
    } finally {
      setLoading({ ...loading, [channelId]: false });
    }
  };

  const updateChannelConfig = async (channelId, configKey, value) => {
    try {
      const updatedConfig = {
        ...channelConfigs[channelId],
        [configKey]: value
      };

      setChannelConfigs({
        ...channelConfigs,
        [channelId]: updatedConfig
      });

      // Auto-save after 500ms delay
      setTimeout(async () => {
        // Simulate API call
        console.log('Saving config:', channelId, updatedConfig);
        toast.success('Configuration updated');
      }, 500);
    } catch (error) {
      console.error('Error updating config:', error);
      toast.error('Failed to update configuration');
    }
  };

  const copyWebhookUrl = (channelId) => {
    const webhookUrl = `${window.location.origin}/api/webhooks/${channelId}`;
    navigator.clipboard.writeText(webhookUrl);
    toast.success('Webhook URL copied to clipboard');
  };

  const renderChannelConfig = (channel) => {
    const config = channelConfigs[channel.id] || {};
    const isActive = channelStates[channel.id]?.active || false;

    return (
      <ConfigSection>
        <ConfigTitle>
          <Settings size={14} />
          Configuration
        </ConfigTitle>
        
        <ConfigForm>
          {channel.config.map((field) => (
            <FormGroup key={field.key}>
              <FormLabel>{field.label}</FormLabel>
              <FormInput
                type={field.type}
                value={config[field.key] || field.default}
                onChange={(e) => updateChannelConfig(channel.id, field.key, e.target.value)}
                disabled={!isActive}
                placeholder={field.default}
              />
              {field.key.includes('webhook') && (
                <HelpText>
                  Use: {window.location.origin}/api/webhooks/{channel.id}
                  <CopyButton onClick={() => copyWebhookUrl(channel.id)}>
                    <Copy size={12} />
                    Copy
                  </CopyButton>
                </HelpText>
              )}
            </FormGroup>
          ))}
        </ConfigForm>

        {channel.setupGuide && (
          <IntegrationGuide>
            <GuideTitle>Setup Guide:</GuideTitle>
            <GuideSteps>
              {channel.setupGuide.map((step, index) => (
                <GuideStep key={index}>{step}</GuideStep>
              ))}
            </GuideSteps>
          </IntegrationGuide>
        )}
      </ConfigSection>
    );
  };

  return (
    <Container>
      <Header>
        <Title>
          <Smartphone size={28} />
          Channel Settings
        </Title>
        <Subtitle>
          Enable and configure AI assistant channels to reach your customers across multiple platforms.
        </Subtitle>
      </Header>

      <ChannelsGrid>
        {CHANNELS.map((channel) => {
          const Icon = channel.icon;
          const isActive = channelStates[channel.id]?.active || false;
          const isLoading = loading[channel.id] || false;

          return (
            <ChannelCard
              key={channel.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <ChannelHeader gradient={channel.gradient}>
                <StatusBadge active={isActive}>
                  {isActive ? <Wifi size={12} /> : <WifiOff size={12} />}
                  {isActive ? 'Active' : 'Inactive'}
                </StatusBadge>
                
                <ChannelIconContainer>
                  <ChannelIcon>
                    <Icon size={24} />
                  </ChannelIcon>
                  <ChannelInfo>
                    <ChannelName>{channel.name}</ChannelName>
                    <ChannelDescription>{channel.description}</ChannelDescription>
                  </ChannelInfo>
                </ChannelIconContainer>
              </ChannelHeader>

              <ChannelContent>
                <FeaturesList>
                  {channel.features.map((feature) => (
                    <FeatureItem key={feature}>
                      <FeatureIcon>
                        <Check size={10} />
                      </FeatureIcon>
                      {feature}
                    </FeatureItem>
                  ))}
                </FeaturesList>

                <ChannelActions>
                  <ToggleButton
                    active={isActive}
                    onClick={() => toggleChannel(channel.id)}
                    disabled={isLoading}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {isLoading ? (
                      <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                    ) : isActive ? (
                      <Power size={16} />
                    ) : (
                      <Power size={16} />
                    )}
                    {isActive ? 'Disable' : 'Enable'}
                  </ToggleButton>
                  
                  <ConfigButton disabled={!isActive}>
                    <Settings size={16} />
                    Configure
                  </ConfigButton>
                </ChannelActions>

                {renderChannelConfig(channel)}
              </ChannelContent>
            </ChannelCard>
          );
        })}
      </ChannelsGrid>
    </Container>
  );
};

export default ChannelSettings;
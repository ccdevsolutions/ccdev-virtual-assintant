import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { 
  Save, 
  ArrowLeft, 
  Bot, 
  Palette, 
  MessageCircle, 
  Settings, 
  Brain,
  Shield,
  Clock,
  Phone,
  Copy,
  Code,
  Key,
  Smartphone,
  Send,
  Facebook,
  Globe,
  Power,
  Check,
  X,
  ExternalLink,
  Wifi,
  WifiOff
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export const BOT_TEMPLATES = [
  {
    id: 'customer-support',
    label: 'Customer Support Assistant',
    icon: '🎯',
    description: 'Handles customer inquiries, troubleshooting, and support requests',
    values: {
      name: 'Customer Support Assistant',
      greeting: 'Hello! I\'m here to help with any questions or issues you might have.',
      primaryColor: '#4F46E5',
      position: 'bottom-right',
      // Widget Appearance
      widgetSize: 'medium',
      borderRadius: 'medium',
      shadowStyle: 'medium',
      animationStyle: 'fade',
      themeStyle: 'modern',
      customCSS: '',
      customInstructions: `You are a helpful customer service assistant.
- Be professional and empathetic
- Focus on resolving customer issues quickly
- Escalate to human support when needed
- Maintain a friendly but professional tone`,
      knowledgeBase: 'FAQ, troubleshooting guides, product documentation',
      expertiseAreas: 'Technical Support, Product Knowledge, Customer Service',
      responseStyle: 'professional',
      responseLength: 'balanced',
      personality: 'Helpful, patient, solution-oriented',
      maxTokens: 400,
      temperature: 0.7,
      restrictedTopics: 'Legal advice, internal policies',
      fallbackResponses: 'I apologize, but I\'ll need to connect you with a human agent for this.',
      supportContact: 'support@company.com',
      businessHours: '24/7',
      escalationKeywords: 'supervisor, manager, human, refund, angry, upset'
      }
  },
  {
    id: 'sales-assistant',
    label: 'Sales Assistant',
    icon: '💼',
    description: 'Helps with product recommendations and sales inquiries',
    values: {
      name: 'Sales Assistant',
      greeting: 'Hi! Looking for the perfect product? I can help you find exactly what you need.',
      primaryColor: '#059669',
      position: 'bottom-right',
      // Widget Appearance
      widgetSize: 'medium',
      borderRadius: 'large',
      shadowStyle: 'light',
      animationStyle: 'bounce',
      themeStyle: 'modern',
      customCSS: '',
      customInstructions: `You are a knowledgeable sales assistant.
- Focus on understanding customer needs
- Make relevant product recommendations
- Highlight key features and benefits
- Be helpful without being pushy`,
      knowledgeBase: 'Product catalog, pricing, features, comparisons',
      expertiseAreas: 'Product Knowledge, Sales, Recommendations',
      responseStyle: 'conversational',
      responseLength: 'balanced',
      personality: 'Friendly, knowledgeable, helpful',
      maxTokens: 500,
      temperature: 0.8,
      restrictedTopics: 'Internal pricing, competitor comparisons',
      fallbackResponses: 'I\'d be happy to connect you with a sales representative for more details.',
      supportContact: 'sales@company.com',
      businessHours: 'Mon-Fri 9AM-6PM',
      escalationKeywords: 'quote, discount, bulk order, enterprise'
      }
  }
];

const FormContainer = styled(motion.div)`
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;
`;

const FormHeader = styled.div`
  padding: 24px;
  border-bottom: 1px solid #e5e7eb;
`;

const FormTitle = styled.h2`
  font-size: 20px;
  font-weight: 600;
  color: #1a202c;
  margin: 12px 0 0 0;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const BackButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  
  &:hover {
    background: #f3f4f6;
    color: #374151;
  }
`;

const FormBody = styled.div`
  padding: 24px;
`;

const FormSection = styled.div`
  margin-bottom: 32px;
`;

const SectionTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: ${props => props.columns || '1fr'};
  gap: 16px;
  margin-bottom: 20px;
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Label = styled.label`
  font-size: 14px;
  font-weight: 500;
  color: #374151;
`;

const Input = styled.input`
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  color: #374151;
  background: #ffffff;
  transition: border-color 0.2s;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }

  &.error {
    border-color: #ef4444;
  }

  &::placeholder {
    color: #9ca3af;
  }
`;

const Textarea = styled.textarea`
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  color: #374151;
  background: #ffffff;
  min-height: 80px;
  resize: vertical;
  font-family: inherit;
  transition: border-color 0.2s;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }

  &.error {
    border-color: #ef4444;
  }

  &::placeholder {
    color: #9ca3af;
  }
`;

const Select = styled.select`
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  color: #374151;
  background: #ffffff;
  transition: border-color 0.2s;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }

  option {
    color: #374151;
    background: #ffffff;
  }
`;

const ColorInput = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ColorPicker = styled.input`
  width: 40px;
  height: 40px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
`;

const HelpText = styled.div`
  font-size: 12px;
  color: #6b7280;
  margin-top: 4px;
  line-height: 1.4;
`;

const ErrorText = styled.div`
  font-size: 12px;
  color: #ef4444;
  margin-top: 4px;
`;

const EmbedCodeSection = styled.div`
  background: #f8f9fa;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
  margin-top: 12px;
`;

const CodeBlock = styled.pre`
  background: #1a202c;
  color: #f7fafc;
  padding: 16px;
  border-radius: 8px;
  font-size: 12px;
  overflow-x: auto;
  margin: 12px 0;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  line-height: 1.4;
`;

const CopyButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #5a67d8;
  }
`;

const FormActions = styled.div`
  padding: 24px;
  border-top: 1px solid #e5e7eb;
  display: flex;
  gap: 12px;
  justify-content: flex-end;
`;

const Button = styled(motion.button)`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  ${props => props.variant === 'primary' ? `
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    &:hover { transform: translateY(-1px); }
    &:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
  ` : `
    background: white;
    color: #374151;
    border: 1px solid #d1d5db;
    &:hover { background: #f9fafb; }
  `}
`;

const TemplateGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
  margin: 16px 0;
`;

const TemplateCard = styled.div`
  border: 1px solid ${props => props.selected ? '#667eea' : '#e5e7eb'};
  background: ${props => props.selected ? '#f3f4f6' : 'white'};
  border-radius: 12px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    border-color: #667eea;
    background: #f9fafb;
  }
`;

const TemplateIcon = styled.div`
  font-size: 24px;
  margin-bottom: 12px;
`;

const TemplateTitle = styled.h4`
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
`;

const TemplateDescription = styled.p`
  margin: 0;
  font-size: 14px;
  color: #6b7280;
`;

// Channel Settings Styled Components
const ChannelCard = styled.div`
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 16px;
  background: #ffffff;
  transition: all 0.2s;

  &:hover {
    border-color: #d1d5db;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  }
`;

const ChannelHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
`;

const ChannelIcon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${props => props.enabled ? '#667eea' : '#f3f4f6'};
  color: ${props => props.enabled ? 'white' : '#9ca3af'};
  transition: all 0.2s;
`;

const ChannelInfo = styled.div`
  flex: 1;
`;

const ChannelName = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 4px 0;
`;

const ChannelDescription = styled.p`
  font-size: 14px;
  color: #6b7280;
  margin: 0;
  line-height: 1.4;
`;

const ChannelToggle = styled.div`
  display: flex;
  align-items: center;
`;

const ToggleSwitch = styled.button`
  width: 52px;
  height: 28px;
  border-radius: 14px;
  border: none;
  cursor: pointer;
  padding: 2px;
  transition: all 0.2s;
  background: ${props => props.enabled ? '#10b981' : '#e5e7eb'};
  position: relative;

  &:focus {
    outline: 2px solid ${props => props.enabled ? '#10b981' : '#e5e7eb'};
    outline-offset: 2px;
  }
`;

const ToggleKnob = styled.div`
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: white;
  transition: all 0.2s;
  transform: translateX(${props => props.enabled ? '24px' : '0px'});
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
`;

const ChannelConfig = styled.div`
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #f3f4f6;
`;

// Bot Preview Styled Components
const BotPreviewContainer = styled.div`
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #ffffff;
  overflow: hidden;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
`;

const PreviewHeader = styled.div`
  padding: 16px 20px;
  background: #f8f9fa;
  border-bottom: 1px solid #e5e7eb;
`;

const PreviewTitle = styled.h4`
  margin: 0 0 4px 0;
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const PreviewSubtitle = styled.p`
  margin: 0;
  font-size: 12px;
  color: #6b7280;
`;

const PreviewChatContainer = styled.div`
  height: 400px;
  display: flex;
  flex-direction: column;
`;

const PreviewMessages = styled.div`
  flex: 1;
  padding: 16px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const PreviewMessage = styled.div`
  display: flex;
  gap: 8px;
  align-items: flex-start;
  ${props => !props.isBot && `
    flex-direction: row-reverse;
    align-self: flex-end;
  `}
`;

const MessageAvatar = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: ${props => props.isBot ? props.color : '#e5e7eb'};
  color: ${props => props.isBot ? 'white' : '#6b7280'};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

const MessageContent = styled.div`
  max-width: 80%;
  ${props => !props.isBot && `
    align-items: flex-end;
  `}
`;

const MessageText = styled.div`
  padding: 8px 12px;
  border-radius: 12px;
  font-size: 14px;
  line-height: 1.4;
  ${props => props.isBot ? `
    background: #f3f4f6;
    color: #374151;
    border-bottom-left-radius: 4px;
  ` : `
    background: #667eea;
    color: white;
    border-bottom-right-radius: 4px;
  `}
`;

const MessageTime = styled.div`
  font-size: 11px;
  color: #9ca3af;
  margin-top: 2px;
  ${props => !props.isBot && `
    text-align: right;
  `}
`;

const PreviewInputContainer = styled.div`
  padding: 16px;
  border-top: 1px solid #f3f4f6;
  display: flex;
  gap: 8px;
`;

const PreviewInput = styled.input`
  flex: 1;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 20px;
  font-size: 14px;
  outline: none;

  &:focus {
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const PreviewSendButton = styled.button`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background: ${props => props.color};
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    transform: scale(1.05);
    opacity: 0.9;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
  }
`;

const PreviewNote = styled.div`
  padding: 12px 16px;
  background: #fef3c7;
  border-top: 1px solid #f3f4f6;
  font-size: 12px;
  color: #92400e;
  line-height: 1.4;
`;

const BotForm = ({ bot, onSave, onBack }) => {
  const [loading, setLoading] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [channelConfigs, setChannelConfigs] = useState({});
  const { createClient, updateClient, generateEmbedCode } = useAuth();
  const isEditing = !!bot;

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    reset
  } = useForm({
    defaultValues: bot || {
      name: '',
      greeting: 'Hello! How can I help you today?',
      primaryColor: '#667eea',
      avatarUrl: '',
      position: 'bottom-right',
      // Widget Appearance
      widgetSize: 'medium',
      borderRadius: 'medium',
      shadowStyle: 'medium',
      animationStyle: 'fade',
      themeStyle: 'modern',
      customCSS: '',
      geminiApiKey: '',
      customInstructions: '',
      knowledgeBase: '',
      expertiseAreas: '',
      responseStyle: 'professional',
      responseLength: 'balanced',
      personality: '',
      maxTokens: 500,
      temperature: 0.7,
      restrictedTopics: '',
      fallbackResponses: '',
      supportContact: '',
      businessHours: '',
      escalationKeywords: '',
      // Channel Settings
      channels: {
        webWidget: {
          enabled: true,
          position: 'bottom-right',
          greeting: 'Hi! How can I help you?'
        },
        whatsapp: {
          enabled: false,
          phoneNumber: '',
          phoneNumberId: '',
          accessToken: '',
          webhookUrl: ''
        },
        telegram: {
          enabled: false,
          botToken: '',
          webhookUrl: ''
        },
        messenger: {
          enabled: false,
          pageAccessToken: '',
          verifyToken: '',
          appSecret: ''
        }
      }
    }
  });

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      
      if (isEditing) {
        await updateClient(bot.id, data);
        toast.success('Bot updated successfully!');
      } else {
        await createClient(data);
        toast.success('Bot created successfully!');
      }
      
      onSave?.();
      onBack();
    } catch (error) {
      console.error('Error saving bot:', error);
      toast.error(`Failed to ${isEditing ? 'update' : 'create'} bot`);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyEmbedCode = () => {
    if (!bot?.id) {
      toast.error('Please save the bot first to get embed code');
      return;
    }
    
    const embedCode = generateEmbedCode(bot.id);
    navigator.clipboard.writeText(embedCode);
    toast.success('Embed code copied to clipboard!');
  };

  const handleTemplateSelect = (templateId) => {
    const template = BOT_TEMPLATES.find(t => t.id === templateId);
    if (template) {
      setSelectedTemplate(templateId);
      Object.entries(template.values).forEach(([key, value]) => {
        setValue(key, value);
      });
    }
  };

  const handleTestMessage = async (message, botConfig) => {
    if (!message.trim()) return;

    const messagesContainer = document.getElementById('preview-messages');
    const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    // Add user message
    const userMessageHTML = `
      <div style="display: flex; gap: 8px; align-items: flex-start; flex-direction: row-reverse; align-self: flex-end;">
        <div style="width: 32px; height: 32px; border-radius: 50%; background: #e5e7eb; color: #6b7280; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
        </div>
        <div style="max-width: 80%; align-items: flex-end;">
          <div style="padding: 8px 12px; border-radius: 12px; font-size: 14px; line-height: 1.4; background: ${botConfig.primaryColor || '#667eea'}; color: white; border-bottom-right-radius: 4px;">
            ${message}
          </div>
          <div style="font-size: 11px; color: #9ca3af; margin-top: 2px; text-align: right;">
            ${currentTime}
          </div>
        </div>
      </div>
    `;
    messagesContainer.insertAdjacentHTML('beforeend', userMessageHTML);

    // Show typing indicator
    const typingHTML = `
      <div id="typing-indicator" style="display: flex; gap: 8px; align-items: flex-start;">
        <div style="width: 32px; height: 32px; border-radius: 50%; background: ${botConfig.primaryColor || '#667eea'}; color: white; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M20,8h1a1,1,0,0,0,0-2H20V5a3,3,0,0,0-3-3H7A3,3,0,0,0,4,5V6H3a1,1,0,0,0,0,2H4v8a3,3,0,0,0,3,3H17a3,3,0,0,0,3-3ZM6,5A1,1,0,0,1,7,4H17a1,1,0,0,1,1,1V16a1,1,0,0,1-1,1H7a1,1,0,0,1-1-1Z"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="10" r="1"/><circle cx="16" cy="10" r="1"/></svg>
        </div>
        <div style="max-width: 80%;">
          <div style="padding: 8px 12px; border-radius: 12px; font-size: 14px; line-height: 1.4; background: #f3f4f6; color: #374151; border-bottom-left-radius: 4px;">
            <span style="opacity: 0.7;">typing...</span>
          </div>
        </div>
      </div>
    `;
    messagesContainer.insertAdjacentHTML('beforeend', typingHTML);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    // Simulate AI response
    setTimeout(() => {
      const typingIndicator = document.getElementById('typing-indicator');
      if (typingIndicator) {
        typingIndicator.remove();
      }

      let botResponse = '';
      
      if (isEditing && bot?.id) {
        // For existing bots, show that real AI is available
        botResponse = `I'm ${botConfig.name || 'your assistant'}! This is a preview - I'll give intelligent responses based on your configuration once deployed. Your custom instructions and knowledge base will guide my responses to help with: ${botConfig.expertiseAreas || 'various topics'}.`;
      } else {
        // For new bots, show configuration-based responses
        if (message.toLowerCase().includes('hello') || message.toLowerCase().includes('hi')) {
          botResponse = `${botConfig.greeting || 'Hello! How can I help you today?'}`;
        } else if (message.toLowerCase().includes('help')) {
          botResponse = `I'm ${botConfig.name || 'your assistant'} and I'm here to help! Based on your configuration, I can assist with: ${botConfig.expertiseAreas || 'various topics'}. ${botConfig.supportContact ? `For additional support, you can reach us at ${botConfig.supportContact}` : ''}`;
        } else {
          botResponse = `Thanks for your message! I'm ${botConfig.name || 'your assistant'}. ${botConfig.customInstructions ? 'I\'ve been configured with specific instructions to help you better.' : ''} ${!isEditing ? 'Save this bot to enable full AI responses!' : ''}`;
        }
      }

      const botMessageHTML = `
        <div style="display: flex; gap: 8px; align-items: flex-start;">
          <div style="width: 32px; height: 32px; border-radius: 50%; background: ${botConfig.primaryColor || '#667eea'}; color: white; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M20,8h1a1,1,0,0,0,0-2H20V5a3,3,0,0,0-3-3H7A3,3,0,0,0,4,5V6H3a1,1,0,0,0,0,2H4v8a3,3,0,0,0,3,3H17a3,3,0,0,0,3-3ZM6,5A1,1,0,0,1,7,4H17a1,1,0,0,1,1,1V16a1,1,0,0,1-1,1H7a1,1,0,0,1-1-1Z"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="10" r="1"/><circle cx="16" cy="10" r="1"/></svg>
          </div>
          <div style="max-width: 80%;">
            <div style="padding: 8px 12px; border-radius: 12px; font-size: 14px; line-height: 1.4; background: #f3f4f6; color: #374151; border-bottom-left-radius: 4px;">
              ${botResponse}
            </div>
            <div style="font-size: 11px; color: #9ca3af; margin-top: 2px;">
              ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        </div>
      `;
      messagesContainer.insertAdjacentHTML('beforeend', botMessageHTML);
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }, 1000 + Math.random() * 2000); // Random delay between 1-3 seconds
  };

  return (
    <FormContainer
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <FormHeader>
        <div>
          <BackButton onClick={onBack}>
            <ArrowLeft size={16} />
            Back to Bots
          </BackButton>
          <FormTitle>
            <Bot size={20} />
            {isEditing ? 'Edit AI Assistant' : 'Create New AI Assistant'}
          </FormTitle>
        </div>
      </FormHeader>

      {/* Add template selection section after FormHeader */}
      {!isEditing && (
        <FormBody>
          <FormSection>
            <SectionTitle>
              <Bot size={16} />
              Choose a Template (Optional)
            </SectionTitle>
            
            <TemplateGrid>
              <TemplateCard 
                selected={!selectedTemplate}
                onClick={() => {
                  setSelectedTemplate('');
                  reset();
                }}
              >
                <TemplateIcon>✨</TemplateIcon>
                <TemplateTitle>Start from Scratch</TemplateTitle>
                <TemplateDescription>Create a custom bot with your own settings</TemplateDescription>
              </TemplateCard>

              {BOT_TEMPLATES.map(template => (
                <TemplateCard
                  key={template.id}
                  selected={selectedTemplate === template.id}
                  onClick={() => handleTemplateSelect(template.id)}
                >
                  <TemplateIcon>{template.icon}</TemplateIcon>
                  <TemplateTitle>{template.label}</TemplateTitle>
                  <TemplateDescription>{template.description}</TemplateDescription>
                </TemplateCard>
              ))}
            </TemplateGrid>
          </FormSection>
        </FormBody>
      )}

      <form onSubmit={handleSubmit(onSubmit)}>
        <FormBody>
          {/* Basic Configuration */}
          <FormSection>
            <SectionTitle>
              <Bot size={16} />
              Basic Information
            </SectionTitle>

            <FormGroup>
              <Label>Assistant Name *</Label>
              <Input
                type="text"
                placeholder="e.g., Customer Support Bot"
                {...register('name', { required: 'Assistant name is required' })}
                className={errors.name ? 'error' : ''}
              />
              {errors.name && <ErrorText>{errors.name.message}</ErrorText>}
            </FormGroup>

            <FormGroup>
              <Label>Greeting Message *</Label>
              <Textarea
                placeholder="Enter the initial message users will see"
                {...register('greeting', { required: 'Greeting message is required' })}
                className={errors.greeting ? 'error' : ''}
              />
              {errors.greeting && <ErrorText>{errors.greeting.message}</ErrorText>}
            </FormGroup>
          </FormSection>

          {/* AI Configuration */}
          <FormSection>
            <SectionTitle>
              <Key size={16} />
              AI Configuration
            </SectionTitle>
            
            <FormGroup>
              <Label>Gemini API Key</Label>
              <Input
                type="password"
                placeholder="Enter your Gemini API key (optional - uses default if empty)"
                {...register('geminiApiKey')}
              />
              <HelpText>
                Leave empty to use the default API key. Enter your own for custom usage limits.
              </HelpText>
            </FormGroup>
          </FormSection>

          {/* Bot Documentation & Instructions */}
          <FormSection>
            <SectionTitle>
              <Shield size={16} />
              Bot Documentation & Instructions
            </SectionTitle>

            <FormGroup>
              <Label>Custom Instructions (System Prompt)</Label>
              <Textarea
                placeholder="Define how your bot should behave, respond, and interact with users. E.g., 'You are a technical support specialist for a SaaS platform. Be concise, provide step-by-step solutions, and always ask for clarification when needed.'"
                {...register('customInstructions')}
                rows={4}
              />
              <HelpText>
                These instructions will guide how your AI assistant behaves and responds to users.
              </HelpText>
            </FormGroup>

            <FormGroup>
              <Label>Knowledge Base / Documentation</Label>
              <Textarea
                placeholder="Paste your company documentation, FAQ, product information, or any knowledge you want the bot to reference. This could include pricing, features, policies, etc."
                {...register('knowledgeBase')}
                rows={6}
              />
              <HelpText>
                Add specific information about your business, products, or services that the bot should know about.
              </HelpText>
            </FormGroup>

            <FormGroup>
              <Label>Expertise Areas</Label>
              <Input
                type="text"
                placeholder="e.g., Customer Support, Sales, Technical Support, Product Information"
                {...register('expertiseAreas')}
              />
              <HelpText>
                Comma-separated list of areas where this bot specializes.
              </HelpText>
            </FormGroup>
          </FormSection>

          {/* Personality & Behavior Settings */}
          <FormSection>
            <SectionTitle>
              <Brain size={16} />
              Personality & Behavior Settings
            </SectionTitle>
            
            <FormGrid>
              <FormGroup>
                <Label>Response Style</Label>
                <Select {...register('responseStyle')}>
                  <option value="professional">Professional</option>
                  <option value="friendly">Friendly & Casual</option>
                  <option value="formal">Formal</option>
                  <option value="technical">Technical</option>
                  <option value="conversational">Conversational</option>
                </Select>
              </FormGroup>

              <FormGroup>
                <Label>Response Length</Label>
                <Select {...register('responseLength')}>
                  <option value="concise">Concise (Short answers)</option>
                  <option value="balanced">Balanced (Medium)</option>
                  <option value="detailed">Detailed (Comprehensive)</option>
                </Select>
              </FormGroup>
            </FormGrid>

            <FormGroup>
              <Label>Bot Personality</Label>
              <Textarea
                placeholder="Describe your bot's personality. E.g., 'Helpful and patient, uses analogies to explain complex topics, maintains a positive attitude, shows empathy for user frustrations.'"
                {...register('personality')}
                rows={3}
              />
              <HelpText>
                Define the personality traits and communication style of your bot.
              </HelpText>
            </FormGroup>
          </FormSection>

          {/* Advanced Parameters */}
          <FormSection>
            <SectionTitle>
              <Settings size={16} />
              Advanced Parameters
            </SectionTitle>
            
            <FormGrid>
              <FormGroup>
                <Label>Maximum Response Tokens</Label>
                <Input
                  type="number"
                  placeholder="500"
                  min="50"
                  max="4000"
                  {...register('maxTokens', { valueAsNumber: true })}
                />
                <HelpText>
                  Limit response length (50-4000 tokens). Default: 500
                </HelpText>
              </FormGroup>

              <FormGroup>
                <Label>Temperature (Creativity)</Label>
                <Input
                  type="number"
                  step="0.1"
                  min="0"
                  max="1"
                  placeholder="0.7"
                  {...register('temperature', { valueAsNumber: true })}
                />
                <HelpText>
                  0.0 = More focused, 1.0 = More creative. Default: 0.7
                </HelpText>
              </FormGroup>
            </FormGrid>

            <FormGroup>
              <Label>Restricted Topics</Label>
              <Textarea
                placeholder="List topics the bot should avoid or redirect. E.g., 'Competitor pricing, internal company policies, legal advice'"
                {...register('restrictedTopics')}
                rows={2}
              />
              <HelpText>
                Topics the bot should politely decline to discuss.
              </HelpText>
            </FormGroup>

            <FormGroup>
              <Label>Fallback Responses</Label>
              <Textarea
                placeholder="Custom responses when the bot can't help. E.g., 'I'm not sure about that. Would you like me to connect you with a human agent?'"
                {...register('fallbackResponses')}
                rows={2}
              />
              <HelpText>
                What to say when the bot doesn't know how to respond.
              </HelpText>
            </FormGroup>
          </FormSection>

          {/* Contact & Escalation */}
          <FormSection>
            <SectionTitle>
              <Phone size={16} />
              Contact & Escalation
            </SectionTitle>
            
            <FormGrid>
              <FormGroup>
                <Label>Support Contact</Label>
                <Input
                  type="text"
                  placeholder="support@yourcompany.com or +1-800-123-4567"
                  {...register('supportContact')}
                />
                <HelpText>
                  Contact info for when users need human assistance.
                </HelpText>
              </FormGroup>

              <FormGroup>
                <Label>Business Hours</Label>
                <Input
                  type="text"
                  placeholder="Monday-Friday 9 AM - 5 PM EST"
                  {...register('businessHours')}
                />
                <HelpText>
                  When human support is available.
                </HelpText>
              </FormGroup>
            </FormGrid>

            <FormGroup>
              <Label>Escalation Keywords</Label>
              <Input
                type="text"
                placeholder="angry, frustrated, cancel, refund, speak to manager"
                {...register('escalationKeywords')}
              />
              <HelpText>
                Keywords that should trigger offering human assistance.
              </HelpText>
            </FormGroup>

          </FormSection>

          {/* Channel Settings */}
          <FormSection>
            <SectionTitle>
              <MessageCircle size={16} />
              Channel Settings
            </SectionTitle>
            <p style={{ margin: '0 0 24px 0', color: '#6b7280', fontSize: '14px' }}>
              Configure which channels this bot will be available on and their specific settings.
            </p>

            {/* Web Widget Channel */}
            <ChannelCard>
              <ChannelHeader>
                <ChannelIcon enabled={watch('channels.webWidget.enabled')}>
                  <Globe size={20} />
                </ChannelIcon>
                <ChannelInfo>
                  <ChannelName>Web Widget</ChannelName>
                  <ChannelDescription>
                    Embed this bot directly on your website as a chat widget
                  </ChannelDescription>
                </ChannelInfo>
                <ChannelToggle>
                  <ToggleSwitch 
                    enabled={watch('channels.webWidget.enabled')}
                    onClick={() => setValue('channels.webWidget.enabled', !watch('channels.webWidget.enabled'))}
                  >
                    <ToggleKnob enabled={watch('channels.webWidget.enabled')} />
                  </ToggleSwitch>
                </ChannelToggle>
              </ChannelHeader>
              
              {watch('channels.webWidget.enabled') && (
                <ChannelConfig>
                  <FormGrid>
                    <FormGroup>
                      <Label>Widget Position</Label>
                      <Select {...register('channels.webWidget.position')}>
                        <option value="bottom-right">Bottom Right</option>
                        <option value="bottom-left">Bottom Left</option>
                      </Select>
                    </FormGroup>
                    <FormGroup>
                      <Label>Widget Greeting</Label>
                      <Input
                        type="text"
                        placeholder="Hi! How can I help you?"
                        {...register('channels.webWidget.greeting')}
                      />
                    </FormGroup>
                  </FormGrid>
                </ChannelConfig>
              )}
            </ChannelCard>

            {/* WhatsApp Channel */}
            <ChannelCard>
              <ChannelHeader>
                <ChannelIcon enabled={watch('channels.whatsapp.enabled')}>
                  <MessageCircle size={20} />
                </ChannelIcon>
                <ChannelInfo>
                  <ChannelName>WhatsApp Business</ChannelName>
                  <ChannelDescription>
                    Connect to WhatsApp Business API for customer messaging
                  </ChannelDescription>
                </ChannelInfo>
                <ChannelToggle>
                  <ToggleSwitch 
                    enabled={watch('channels.whatsapp.enabled')}
                    onClick={() => setValue('channels.whatsapp.enabled', !watch('channels.whatsapp.enabled'))}
                  >
                    <ToggleKnob enabled={watch('channels.whatsapp.enabled')} />
                  </ToggleSwitch>
                </ChannelToggle>
              </ChannelHeader>
              
              {watch('channels.whatsapp.enabled') && (
                <ChannelConfig>
                  <FormGroup>
                    <Label>Phone Number</Label>
                    <Input
                      type="text"
                      placeholder="+1234567890"
                      {...register('channels.whatsapp.phoneNumber')}
                    />
                    <HelpText>WhatsApp Business phone number</HelpText>
                  </FormGroup>
                  <FormGroup>
                    <Label>Phone Number ID</Label>
                    <Input
                      type="text"
                      placeholder="123456789012345"
                      {...register('channels.whatsapp.phoneNumberId')}
                    />
                    <HelpText>WhatsApp Business API Phone Number ID (from Meta Developer Console)</HelpText>
                  </FormGroup>
                  
                  <FormGroup>
                    <Label>Access Token</Label>
                    <Input
                      type="password"
                      placeholder="Your WhatsApp Business API access token"
                      {...register('channels.whatsapp.accessToken')}
                    />
                    <HelpText>WhatsApp Business API Access Token (from Meta Developer Console)</HelpText>
                  </FormGroup>
                  <FormGroup>
                    <Label>Webhook URL</Label>
                    <Input
                      type="url"
                      placeholder="https://yourserver.com/webhook/whatsapp"
                      {...register('channels.whatsapp.webhookUrl')}
                    />
                    <HelpText>Copy this URL: http://localhost:3001/api/webhooks/whatsapp/{'{'}clientId{'}'}</HelpText>
                  </FormGroup>
                </ChannelConfig>
              )}
            </ChannelCard>

            {/* Telegram Channel */}
            <ChannelCard>
              <ChannelHeader>
                <ChannelIcon enabled={watch('channels.telegram.enabled')}>
                  <Send size={20} />
                </ChannelIcon>
                <ChannelInfo>
                  <ChannelName>Telegram</ChannelName>
                  <ChannelDescription>
                    Deploy as a Telegram bot for instant messaging
                  </ChannelDescription>
                </ChannelInfo>
                <ChannelToggle>
                  <ToggleSwitch 
                    enabled={watch('channels.telegram.enabled')}
                    onClick={() => setValue('channels.telegram.enabled', !watch('channels.telegram.enabled'))}
                  >
                    <ToggleKnob enabled={watch('channels.telegram.enabled')} />
                  </ToggleSwitch>
                </ChannelToggle>
              </ChannelHeader>
              
              {watch('channels.telegram.enabled') && (
                <ChannelConfig>
                  <FormGroup>
                    <Label>Bot Token</Label>
                    <Input
                      type="password"
                      placeholder="123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ"
                      {...register('channels.telegram.botToken')}
                    />
                    <HelpText>Get this token from @BotFather on Telegram</HelpText>
                  </FormGroup>
                  <FormGroup>
                    <Label>Webhook URL</Label>
                    <Input
                      type="url"
                      placeholder="https://yourserver.com/webhook/telegram"
                      {...register('channels.telegram.webhookUrl')}
                    />
                  </FormGroup>
                </ChannelConfig>
              )}
            </ChannelCard>

            {/* Messenger Channel */}
            <ChannelCard>
              <ChannelHeader>
                <ChannelIcon enabled={watch('channels.messenger.enabled')}>
                  <Facebook size={20} />
                </ChannelIcon>
                <ChannelInfo>
                  <ChannelName>Facebook Messenger</ChannelName>
                  <ChannelDescription>
                    Integrate with Facebook Messenger for social media support
                  </ChannelDescription>
                </ChannelInfo>
                <ChannelToggle>
                  <ToggleSwitch 
                    enabled={watch('channels.messenger.enabled')}
                    onClick={() => setValue('channels.messenger.enabled', !watch('channels.messenger.enabled'))}
                  >
                    <ToggleKnob enabled={watch('channels.messenger.enabled')} />
                  </ToggleSwitch>
                </ChannelToggle>
              </ChannelHeader>
              
              {watch('channels.messenger.enabled') && (
                <ChannelConfig>
                  <FormGroup>
                    <Label>Page Access Token</Label>
                    <Input
                      type="password"
                      placeholder="Your Facebook page access token"
                      {...register('channels.messenger.pageAccessToken')}
                    />
                  </FormGroup>
                  <FormGroup>
                    <Label>Verify Token</Label>
                    <Input
                      type="text"
                      placeholder="Custom verification token"
                      {...register('channels.messenger.verifyToken')}
                    />
                  </FormGroup>
                  <FormGroup>
                    <Label>App Secret</Label>
                    <Input
                      type="password"
                      placeholder="Your Facebook app secret"
                      {...register('channels.messenger.appSecret')}
                    />
                  </FormGroup>
                </ChannelConfig>
              )}
            </ChannelCard>
          </FormSection>

          {/* Widget Appearance */}
          <FormSection>
            <SectionTitle>
              <Palette size={16} />
              Widget Appearance
            </SectionTitle>
            <p style={{ margin: '0 0 24px 0', color: '#6b7280', fontSize: '14px' }}>
              Customize how your chat widget looks and behaves on your website.
            </p>

            <FormGrid>
              <FormGroup>
                <Label>Primary Color</Label>
                <ColorInput>
                  <ColorPicker
                    type="color"
                    {...register('primaryColor')}
                  />
                  <Input
                    type="text"
                    {...register('primaryColor')}
                    placeholder="#667eea"
                  />
                </ColorInput>
                <HelpText>
                  Main brand color for the widget header and buttons
                </HelpText>
              </FormGroup>

              <FormGroup>
                <Label>Widget Position</Label>
                <Select {...register('position')}>
                  <option value="bottom-right">Bottom Right</option>
                  <option value="bottom-left">Bottom Left</option>
                  <option value="top-right">Top Right</option>
                  <option value="top-left">Top Left</option>
                </Select>
                <HelpText>
                  Where the widget appears on your website
                </HelpText>
              </FormGroup>
            </FormGrid>

            <FormGrid>
              <FormGroup>
                <Label>Avatar URL</Label>
                <Input
                  type="url"
                  placeholder="https://example.com/avatar.jpg"
                  {...register('avatarUrl')}
                />
                <HelpText>
                  Profile image for your bot (optional)
                </HelpText>
              </FormGroup>

              <FormGroup>
                <Label>Widget Size</Label>
                <Select {...register('widgetSize')}>
                  <option value="small">Small (320x450px)</option>
                  <option value="medium">Medium (380x520px)</option>
                  <option value="large">Large (420x600px)</option>
                </Select>
                <HelpText>
                  Size of the chat window when opened
                </HelpText>
              </FormGroup>
            </FormGrid>

            <FormGrid>
              <FormGroup>
                <Label>Corner Radius</Label>
                <Select {...register('borderRadius')}>
                  <option value="none">Square (0px)</option>
                  <option value="small">Small (8px)</option>
                  <option value="medium">Medium (12px)</option>
                  <option value="large">Large (16px)</option>
                  <option value="full">Rounded (24px)</option>
                </Select>
                <HelpText>
                  Roundness of the widget corners
                </HelpText>
              </FormGroup>

              <FormGroup>
                <Label>Shadow Style</Label>
                <Select {...register('shadowStyle')}>
                  <option value="none">No Shadow</option>
                  <option value="light">Light Shadow</option>
                  <option value="medium">Medium Shadow</option>
                  <option value="strong">Strong Shadow</option>
                </Select>
                <HelpText>
                  Drop shadow around the widget
                </HelpText>
              </FormGroup>
            </FormGrid>

            <FormGrid>
              <FormGroup>
                <Label>Animation Style</Label>
                <Select {...register('animationStyle')}>
                  <option value="fade">Fade In/Out</option>
                  <option value="slide">Slide Up/Down</option>
                  <option value="scale">Scale In/Out</option>
                  <option value="bounce">Bounce</option>
                  <option value="none">No Animation</option>
                </Select>
                <HelpText>
                  How the widget appears and disappears
                </HelpText>
              </FormGroup>

              <FormGroup>
                <Label>Theme Style</Label>
                <Select {...register('themeStyle')}>
                  <option value="modern">Modern</option>
                  <option value="classic">Classic</option>
                  <option value="minimal">Minimal</option>
                  <option value="bubble">Bubble Chat</option>
                </Select>
                <HelpText>
                  Overall visual style of the chat interface
                </HelpText>
              </FormGroup>
            </FormGrid>

            <FormGroup>
              <Label>Custom CSS (Advanced)</Label>
              <Textarea
                placeholder="/* Add custom CSS to further customize the widget appearance */
.chat-widget {
  /* Your custom styles here */
}"
                {...register('customCSS')}
                rows={4}
              />
              <HelpText>
                Advanced customization with custom CSS rules (optional)
              </HelpText>
            </FormGroup>
          </FormSection>

          {/* Bot Preview */}
          <FormSection>
            <SectionTitle>
              <Bot size={16} />
              Bot Preview & Testing
            </SectionTitle>
            <p style={{ margin: '0 0 24px 0', color: '#6b7280', fontSize: '14px' }}>
              Test your bot's responses and behavior before deploying it to your website.
            </p>

            <BotPreviewContainer>
              <PreviewHeader>
                <PreviewTitle>
                  <Bot size={16} />
                  {watch('name') || 'Your Bot Assistant'}
                </PreviewTitle>
                <PreviewSubtitle>Test conversation preview</PreviewSubtitle>
              </PreviewHeader>
              
              <PreviewChatContainer>
                <PreviewMessages id="preview-messages">
                  <PreviewMessage isBot={true}>
                    <MessageAvatar isBot={true} color={watch('primaryColor') || '#667eea'}>
                      <Bot size={14} />
                    </MessageAvatar>
                    <MessageContent isBot={true}>
                      <MessageText>{watch('greeting') || 'Hello! How can I help you today?'}</MessageText>
                      <MessageTime>Just now</MessageTime>
                    </MessageContent>
                  </PreviewMessage>
                </PreviewMessages>
                
                <PreviewInputContainer>
                  <PreviewInput
                    id="preview-input"
                    type="text"
                    placeholder="Type a message to test your bot..."
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleTestMessage(e.target.value, watch());
                        e.target.value = '';
                      }
                    }}
                  />
                  <PreviewSendButton
                    type="button"
                    color={watch('primaryColor') || '#667eea'}
                    onClick={(e) => {
                      const input = document.getElementById('preview-input');
                      if (input.value.trim()) {
                        handleTestMessage(input.value, watch());
                        input.value = '';
                      }
                    }}
                  >
                    <Send size={16} />
                  </PreviewSendButton>
                </PreviewInputContainer>
              </PreviewChatContainer>
              
              <PreviewNote>
                💡 <strong>Tip:</strong> This preview shows how your bot will respond based on your current settings. 
                {!isEditing && ' Save your bot first to enable full AI responses.'}
              </PreviewNote>
            </BotPreviewContainer>
          </FormSection>

          {/* Embed Code */}
          <FormSection>
            <SectionTitle>
              <Code size={16} />
              Embed Code
            </SectionTitle>
            <EmbedCodeSection>
              {isEditing && bot?.id ? (
                <>
                  <p style={{ margin: '0 0 12px 0', color: '#6b7280' }}>
                    Copy this code and paste it into your website where you want the chat widget to appear:
                  </p>
                  <CodeBlock>{generateEmbedCode(bot.id)}</CodeBlock>
                  <CopyButton onClick={handleCopyEmbedCode}>
                    <Copy size={14} />
                    Copy Embed Code
                  </CopyButton>
                </>
              ) : (
                <>
                  <p style={{ margin: '0 0 12px 0', color: '#6b7280' }}>
                    Save your bot first to get the embed code for your website.
                  </p>
                  <CodeBlock style={{ background: '#f3f4f6', color: '#6b7280' }}>
{`<!-- Save your bot to get the embed code -->
<script>
  // Your bot embed code will appear here after saving
</script>`}
                  </CodeBlock>
                  <CopyButton disabled style={{ opacity: 0.5, cursor: 'not-allowed' }}>
                    <Copy size={14} />
                    Save Bot First
                  </CopyButton>
                </>
              )}
            </EmbedCodeSection>
          </FormSection>
        </FormBody>

        <FormActions>
          <Button type="button" onClick={onBack}>
            Cancel
          </Button>
          <Button 
            type="submit" 
            variant="primary"
            disabled={loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Save size={16} />
            {loading ? 'Saving...' : (isEditing ? 'Update Bot' : 'Create Bot')}
          </Button>
        </FormActions>
      </form>
    </FormContainer>
  );
};

export default BotForm;
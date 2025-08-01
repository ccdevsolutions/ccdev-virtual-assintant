import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  MessageCircle, 
  Bot, 
  Clock,
  ExternalLink,
  Tag,
  Briefcase,
  MessageSquare,
  ChevronRight
} from 'lucide-react';
import leadService from '../../services/leadService';
import toast from 'react-hot-toast';

const Overlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
`;

const Modal = styled(motion.div)`
  background: white;
  border-radius: 16px;
  max-width: 1000px;
  width: 100%;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
`;

const Header = styled.div`
  padding: 24px;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f8f9fa;
`;

const Title = styled.h2`
  font-size: 24px;
  font-weight: 700;
  color: #1a202c;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const CloseButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: none;
  background: #f3f4f6;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #e5e7eb;
    color: #374151;
  }
`;

const Content = styled.div`
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 1fr;
  min-height: 0;
`;

const LeftPanel = styled.div`
  padding: 24px;
  border-right: 1px solid #e5e7eb;
  overflow-y: auto;
`;

const RightPanel = styled.div`
  padding: 24px;
  overflow-y: auto;
  background: #f8f9fa;
`;

const Section = styled.div`
  margin-bottom: 32px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const SectionTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const InfoGrid = styled.div`
  display: grid;
  gap: 16px;
`;

const InfoItem = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: #f9fafb;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
`;

const InfoIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  background: ${props => props.color || '#e0e7ff'};
  color: ${props => props.textColor || '#3730a3'};
`;

const InfoContent = styled.div`
  flex: 1;
`;

const InfoLabel = styled.div`
  font-size: 12px;
  font-weight: 500;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 2px;
`;

const InfoValue = styled.div`
  font-size: 14px;
  color: #374151;
  font-weight: 500;
`;

const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  
  ${props => {
    switch (props.status) {
      case 'new':
        return `background: #dbeafe; color: #1e40af;`;
      case 'contacted':
        return `background: #fef3c7; color: #92400e;`;
      case 'qualified':
        return `background: #d1fae5; color: #065f46;`;
      case 'converted':
        return `background: #dcfce7; color: #166534;`;
      case 'lost':
        return `background: #fee2e2; color: #991b1b;`;
      default:
        return `background: #f3f4f6; color: #374151;`;
    }
  }}
`;

const ConversationContainer = styled.div`
  max-height: 500px;
  overflow-y: auto;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: white;
`;

const Message = styled.div`
  padding: 16px;
  border-bottom: 1px solid #f3f4f6;
  
  &:last-child {
    border-bottom: none;
  }
`;

const MessageHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
`;

const MessageSender = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: ${props => props.isBot ? '#667eea' : '#059669'};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const MessageTime = styled.div`
  font-size: 11px;
  color: #9ca3af;
`;

const MessageContent = styled.div`
  font-size: 14px;
  color: #374151;
  line-height: 1.5;
  background: ${props => props.isBot ? '#f0f4ff' : '#f0fdf4'};
  padding: 12px;
  border-radius: 8px;
  border-left: 3px solid ${props => props.isBot ? '#667eea' : '#059669'};
`;

const LoadingState = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  color: #6b7280;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 40px 20px;
  color: #6b7280;
`;

const LeadDetailsModal = ({ leadId, isOpen, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [leadData, setLeadData] = useState(null);
  const [conversationHistory, setConversationHistory] = useState([]);

  useEffect(() => {
    if (isOpen && leadId) {
      loadLeadDetails();
    }
  }, [isOpen, leadId]);

  const loadLeadDetails = async () => {
    try {
      setLoading(true);
      const response = await leadService.getLeadDetails(leadId);
      setLeadData(response.lead);
      setConversationHistory(response.conversationHistory || []);
    } catch (error) {
      console.error('Error loading lead details:', error);
      toast.error('Failed to load lead details');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateInput) => {
    if (!dateInput) return 'N/A';
    
    let date;
    if (typeof dateInput === 'string') {
      date = new Date(dateInput);
    } else if (dateInput instanceof Date) {
      date = dateInput;
    } else if (dateInput.seconds) {
      date = new Date(dateInput.seconds * 1000);
    } else if (dateInput._seconds) {
      date = new Date(dateInput._seconds * 1000);
    } else {
      date = new Date(dateInput);
    }
    
    if (isNaN(date.getTime())) {
      return 'Invalid Date';
    }
    
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <Overlay
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <Modal
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <Header>
              <Title>
                <User size={24} />
                Lead Details
              </Title>
              <CloseButton onClick={onClose}>
                <X size={18} />
              </CloseButton>
            </Header>

            <Content>
              <LeftPanel>
                {loading ? (
                  <LoadingState>
                    <div>Loading lead details...</div>
                  </LoadingState>
                ) : leadData ? (
                  <>
                    <Section>
                      <SectionTitle>
                        <User size={18} />
                        Contact Information
                      </SectionTitle>
                      <InfoGrid>
                        <InfoItem>
                          <InfoIcon color="#e0e7ff" textColor="#3730a3">
                            <User size={16} />
                          </InfoIcon>
                          <InfoContent>
                            <InfoLabel>Name</InfoLabel>
                            <InfoValue>{leadData.name || 'N/A'}</InfoValue>
                          </InfoContent>
                        </InfoItem>

                        <InfoItem>
                          <InfoIcon color="#fef3c7" textColor="#92400e">
                            <Mail size={16} />
                          </InfoIcon>
                          <InfoContent>
                            <InfoLabel>Email</InfoLabel>
                            <InfoValue>{leadData.email}</InfoValue>
                          </InfoContent>
                        </InfoItem>

                        <InfoItem>
                          <InfoIcon color="#d1fae5" textColor="#065f46">
                            <Phone size={16} />
                          </InfoIcon>
                          <InfoContent>
                            <InfoLabel>Phone</InfoLabel>
                            <InfoValue>{leadData.phone || 'N/A'}</InfoValue>
                          </InfoContent>
                        </InfoItem>
                      </InfoGrid>
                    </Section>

                    <Section>
                      <SectionTitle>
                        <Tag size={18} />
                        Lead Information
                      </SectionTitle>
                      <InfoGrid>
                        <InfoItem>
                          <InfoIcon color="#fce7f3" textColor="#be185d">
                            <Tag size={16} />
                          </InfoIcon>
                          <InfoContent>
                            <InfoLabel>Status</InfoLabel>
                            <InfoValue>
                              <StatusBadge status={leadData.status}>
                                {leadData.status || 'new'}
                              </StatusBadge>
                            </InfoValue>
                          </InfoContent>
                        </InfoItem>

                        <InfoItem>
                          <InfoIcon color="#e0f2fe" textColor="#0369a1">
                            <Briefcase size={16} />
                          </InfoIcon>
                          <InfoContent>
                            <InfoLabel>Service Interest</InfoLabel>
                            <InfoValue>{leadData.serviceInterest?.replace('-', ' ') || 'N/A'}</InfoValue>
                          </InfoContent>
                        </InfoItem>

                        <InfoItem>
                          <InfoIcon color="#f3e8ff" textColor="#7c3aed">
                            <Calendar size={16} />
                          </InfoIcon>
                          <InfoContent>
                            <InfoLabel>Created</InfoLabel>
                            <InfoValue>{formatDate(leadData.createdAt)}</InfoValue>
                          </InfoContent>
                        </InfoItem>

                        {leadData.botName && (
                          <InfoItem>
                            <InfoIcon color="#ecfdf5" textColor="#059669">
                              <Bot size={16} />
                            </InfoIcon>
                            <InfoContent>
                              <InfoLabel>Captured By</InfoLabel>
                              <InfoValue>🤖 {leadData.botName}</InfoValue>
                            </InfoContent>
                          </InfoItem>
                        )}
                      </InfoGrid>
                    </Section>

                    {leadData.message && (
                      <Section>
                        <SectionTitle>
                          <MessageSquare size={18} />
                          Original Message
                        </SectionTitle>
                        <MessageContent>
                          {leadData.message}
                        </MessageContent>
                      </Section>
                    )}
                  </>
                ) : (
                  <EmptyState>No lead data available</EmptyState>
                )}
              </LeftPanel>

              <RightPanel>
                <Section>
                  <SectionTitle>
                    <MessageCircle size={18} />
                    Conversation History
                    {conversationHistory.length > 0 && (
                      <span style={{ fontSize: '14px', fontWeight: 'normal', color: '#6b7280' }}>
                        ({conversationHistory.length} messages)
                      </span>
                    )}
                  </SectionTitle>

                  {conversationHistory.length > 0 ? (
                    <ConversationContainer>
                      {conversationHistory.map((message, index) => (
                        <Message key={message.id || index}>
                          <MessageHeader>
                            <MessageSender isBot={message.role === 'model'}>
                              {message.role === 'model' ? (
                                <>
                                  <Bot size={12} />
                                  Assistant
                                </>
                              ) : (
                                <>
                                  <User size={12} />
                                  User
                                </>
                              )}
                            </MessageSender>
                            <ChevronRight size={10} style={{ color: '#d1d5db' }} />
                            <MessageTime>
                              {formatDate(message.timestamp)}
                            </MessageTime>
                          </MessageHeader>
                          <MessageContent isBot={message.role === 'model'}>
                            {message.userMessage || message.assistantResponse || message.content || 'No content available'}
                          </MessageContent>
                        </Message>
                      ))}
                    </ConversationContainer>
                  ) : (
                    <EmptyState>
                      <MessageCircle size={32} style={{ margin: '0 auto 12px', color: '#d1d5db' }} />
                      <div style={{ marginBottom: '8px', fontWeight: '500' }}>No conversation history</div>
                      <div style={{ fontSize: '14px' }}>
                        This lead doesn't have any associated conversation history.
                      </div>
                    </EmptyState>
                  )}
                </Section>
              </RightPanel>
            </Content>
          </Modal>
        </Overlay>
      )}
    </AnimatePresence>
  );
};

export default LeadDetailsModal;
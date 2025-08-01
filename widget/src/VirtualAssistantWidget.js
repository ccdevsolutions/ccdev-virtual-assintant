import React, { useState, useEffect, useRef } from 'react';
import styled, { keyframes, createGlobalStyle, css } from 'styled-components';

// Global styles for the widget
const GlobalStyle = createGlobalStyle`
  .virtual-assistant-widget * {
    box-sizing: border-box;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }
`;

// Animations
const slideUp = keyframes`
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
`;

const pulse = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
`;

const bounce = keyframes`
  0%, 20%, 53%, 80%, 100% { transform: translate3d(0,0,0); }
  40%, 43% { transform: translate3d(0, -8px, 0); }
  70% { transform: translate3d(0, -4px, 0); }
  90% { transform: translate3d(0, -2px, 0); }
`;

// Styled Components
const WidgetContainer = styled.div`
  position: fixed;
  ${props => {
    if (props.layout === 'lateral') {
      return props.position === 'bottom-left' ? 'left: 0;' : 'right: 0;';
    }
    return props.position === 'bottom-left' ? 'left: 20px;' : 'right: 20px;';
  }}
  ${props => props.layout === 'lateral' ? 'top: 0;' : 'bottom: 20px;'}
  z-index: 10000;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  
  @media (max-width: 768px) {
    ${props => {
      if (props.layout === 'lateral') {
        return props.position === 'bottom-left' ? 'left: 0;' : 'right: 0;';
      }
      return props.position === 'bottom-left' ? 'left: 10px;' : 'right: 10px;';
    }}
    ${props => props.layout === 'lateral' ? 'top: 0;' : 'bottom: 10px;'}
  }
`;

const ChatButton = styled.button`
  width: ${props => props.layout === 'lateral' ? '80px' : '60px'};
  height: ${props => props.layout === 'lateral' ? '80px' : '60px'};
  border-radius: ${props => props.layout === 'lateral' ? '0 12px 12px 0' : '50%'};
  background: ${props => props.color || '#007bff'};
  border: none;
  box-shadow: 0 4px 12px rgba(0, 123, 255, 0.3);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  position: relative;
  
  &:hover {
    transform: ${props => props.layout === 'lateral' ? 'scale(1.05)' : 'scale(1.1)'};
    box-shadow: 0 6px 20px rgba(0, 123, 255, 0.4);
  }
  
  &:active {
    transform: scale(0.95);
  }
  
  ${props => props.hasNewMessage && css`
    animation: ${pulse} 2s infinite;
  `}
`;

const ChatWindow = styled.div`
  position: absolute;
  ${props => {
    if (props.layout === 'lateral') {
      return props.position === 'bottom-left' ? 'left: 80px; top: 0;' : 'right: 80px; top: 0;';
    }
    return 'bottom: 80px;';
  }}
  ${props => {
    if (props.layout !== 'lateral') {
      return props.position === 'bottom-left' ? 'left: 0;' : 'right: 0;';
    }
    return '';
  }}
  width: ${props => props.layout === 'lateral' ? '400px' : '350px'};
  height: ${props => props.layout === 'lateral' ? '100vh' : '500px'};
  background: white;
  border-radius: ${props => props.layout === 'lateral' ? '0 16px 16px 0' : '16px'};
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
  display: ${props => props.isOpen ? 'flex' : 'none'};
  flex-direction: column;
  ${css`animation: ${slideUp} 0.3s ease-out;`}
  overflow: hidden;
  
  @media (max-width: 768px) {
    width: ${props => props.layout === 'lateral' ? '100vw' : 'calc(100vw - 20px)'};
    height: ${props => props.layout === 'lateral' ? '100vh' : '450px'};
    ${props => props.position === 'bottom-left' ? 'left: -10px;' : 'right: -10px;'}
  }
`;

const ChatHeader = styled.div`
  background: ${props => props.color || '#007bff'};
  color: white;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const HeaderInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const Avatar = styled.img`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.2);
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  font-size: 20px;
  padding: 4px;
  border-radius: 4px;
  
  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }
`;

const ChatMessages = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const Message = styled.div`
  display: flex;
  ${props => props.isUser ? 'justify-content: flex-end;' : 'justify-content: flex-start;'}
`;

const MessageBubble = styled.div`
  max-width: 80%;
  padding: 12px 16px;
  border-radius: 18px;
  ${props => props.isUser ? `
    background: ${props.color || '#007bff'};
    color: white;
    border-bottom-right-radius: 4px;
  ` : `
    background: #f1f3f5;
    color: #333;
    border-bottom-left-radius: 4px;
  `}
  word-wrap: break-word;
  line-height: 1.4;
  ${css`animation: ${slideUp} 0.3s ease-out;`}
`;

const ChatInput = styled.div`
  padding: 16px 20px;
  border-top: 1px solid #e9ecef;
  display: flex;
  gap: 8px;
  align-items: flex-end;
`;

const InputField = styled.textarea`
  flex: 1;
  border: 1px solid #e9ecef;
  border-radius: 20px;
  padding: 12px 16px;
  resize: none;
  outline: none;
  font-family: inherit;
  font-size: 14px;
  line-height: 1.4;
  max-height: 100px;
  
  &:focus {
    border-color: ${props => props.color || '#007bff'};
  }
  
  &::placeholder {
    color: #6c757d;
  }
`;

const SendButton = styled.button`
  background: ${props => props.color || '#007bff'};
  border: none;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: white;
  transition: all 0.2s ease;
  
  &:hover:not(:disabled) {
    background: ${props => props.hoverColor || '#0056b3'};
    transform: scale(1.05);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const TypingIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  color: #6c757d;
  font-style: italic;
`;

const TypingDots = styled.div`
  display: flex;
  gap: 4px;
  
  span {
    width: 6px;
    height: 6px;
    background: #6c757d;
    border-radius: 50%;
    ${css`animation: ${bounce} 1.4s infinite ease-in-out;`}
    
    &:nth-child(1) { animation-delay: -0.32s; }
    &:nth-child(2) { animation-delay: -0.16s; }
  }
`;

const VirtualAssistantWidget = ({ 
  clientId,
  baseUrl = 'http://localhost:3001',
  position = 'bottom-right',
  layout = 'floating', // 'floating' or 'lateral'
  debug = false 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [config, setConfig] = useState(null);
  const [hasNewMessage, setHasNewMessage] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  
  // Generate ONE conversation ID per session and keep it consistent
  const conversationIdRef = useRef(`widget_${clientId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);

  // Load client configuration
  useEffect(() => {
    const loadConfig = async () => {
      try {
        const response = await fetch(`${baseUrl}/api/client/${clientId}/config`);
        if (response.ok) {
          const configData = await response.json();
          setConfig(configData);
          
          // Add initial greeting message
          if (configData.greeting) {
            setMessages([{
              id: 'greeting',
              text: configData.greeting,
              isUser: false,
              timestamp: new Date()
            }]);
          }
        } else {
          console.error('Failed to load widget config');
        }
      } catch (error) {
        console.error('Error loading widget config:', error);
      }
    };

    if (clientId) {
      loadConfig();
    }
  }, [clientId, baseUrl]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle new message notification
  useEffect(() => {
    if (!isOpen && messages.length > 1) {
      setHasNewMessage(true);
      const timer = setTimeout(() => setHasNewMessage(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [messages, isOpen]);

  const toggleChat = () => {
    setIsOpen(!isOpen);
    setHasNewMessage(false);
    
    if (!isOpen && inputRef.current) {
      setTimeout(() => inputRef.current.focus(), 100);
    }
  };

  const sendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      text: inputValue.trim(),
      isUser: true,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    setIsTyping(true);

    try {
      const response = await fetch(`${baseUrl}/api/chat/${clientId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage.text,
          conversationId: conversationIdRef.current
        }),
      });

      if (response.ok) {
        const data = await response.json();
        
        setTimeout(() => {
          const aiMessage = {
            id: Date.now() + 1,
            text: data.response,
            isUser: false,
            timestamp: new Date()
          };
          
          setMessages(prev => [...prev, aiMessage]);
          setIsTyping(false);
        }, 1000); // Simulate typing delay
      } else {
        throw new Error('Failed to send message');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      
      setTimeout(() => {
        const errorMessage = {
          id: Date.now() + 1,
          text: "Sorry, I'm having trouble responding right now. Please try again.",
          isUser: false,
          timestamp: new Date()
        };
        
        setMessages(prev => [...prev, errorMessage]);
        setIsTyping(false);
      }, 1000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (!config) {
    return null; // Loading state
  }

  const primaryColor = config.primaryColor || '#007bff';
  const avatarUrl = config.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(config.name || 'AI')}&background=${primaryColor.replace('#', '')}&color=fff`;

  // Debug logging
  if (debug) {
    console.log('VirtualAssistantWidget render:', { clientId, baseUrl, position, layout, debug });
  }

  return (
    <div className="virtual-assistant-widget">
      <GlobalStyle />
      <WidgetContainer position={position} layout={layout}>
        <ChatWindow isOpen={isOpen} position={position} layout={layout}>
          <ChatHeader color={primaryColor}>
            <HeaderInfo>
              <Avatar src={avatarUrl} alt={config.name} />
              <div>
                <div style={{ fontWeight: 'bold', fontSize: '14px' }}>
                  {config.name || 'Assistant'}
                </div>
                <div style={{ fontSize: '12px', opacity: 0.8 }}>
                  Online now
                </div>
              </div>
            </HeaderInfo>
            <CloseButton onClick={toggleChat}>
              ×
            </CloseButton>
          </ChatHeader>
          
          <ChatMessages>
            {messages.map((message) => (
              <Message key={message.id} isUser={message.isUser}>
                <MessageBubble isUser={message.isUser} color={primaryColor}>
                  {message.text}
                </MessageBubble>
              </Message>
            ))}
            
            {isTyping && (
              <Message isUser={false}>
                <TypingIndicator>
                  <TypingDots>
                    <span></span>
                    <span></span>
                    <span></span>
                  </TypingDots>
                  Typing...
                </TypingIndicator>
              </Message>
            )}
            
            <div ref={messagesEndRef} />
          </ChatMessages>
          
          <ChatInput>
            <InputField
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              color={primaryColor}
              disabled={isLoading}
              rows={1}
            />
            <SendButton
              onClick={sendMessage}
              disabled={!inputValue.trim() || isLoading}
              color={primaryColor}
              hoverColor={primaryColor === '#007bff' ? '#0056b3' : primaryColor}
            >
              ➤
            </SendButton>
          </ChatInput>
        </ChatWindow>
        
        <ChatButton
          onClick={toggleChat}
          color={primaryColor}
          hasNewMessage={hasNewMessage}
          layout={layout}
          title={isOpen ? 'Close chat' : 'Open chat'}
        >
          {isOpen ? '×' : '💬'}
        </ChatButton>
      </WidgetContainer>
    </div>
  );
};

export default VirtualAssistantWidget; 
import React, { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, 
  Bot, 
  User, 
  X, 
  RefreshCw, 
  MessageCircle,
  Settings
} from 'lucide-react';
import toast from 'react-hot-toast';

const TesterContainer = styled(motion.div)`
  position: fixed;
  top: 0;
  right: 0;
  width: 400px;
  height: 100vh;
  background: white;
  box-shadow: -4px 0 20px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  display: flex;
  flex-direction: column;
`;

const TesterHeader = styled.div`
  padding: 20px;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f8fafc;
`;

const TesterTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #1a202c;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 8px;
  border-radius: 8px;
  transition: all 0.2s;

  &:hover {
    background: #e5e7eb;
    color: #374151;
  }
`;

const BotInfo = styled.div`
  padding: 16px 20px;
  background: #f3f4f6;
  border-bottom: 1px solid #e5e7eb;
`;

const BotName = styled.h4`
  font-size: 16px;
  font-weight: 600;
  color: #1a202c;
  margin-bottom: 4px;
`;

const BotStatus = styled.div`
  font-size: 14px;
  color: #059669;
  display: flex;
  align-items: center;
  gap: 6px;

  &::before {
    content: '';
    width: 8px;
    height: 8px;
    background: #059669;
    border-radius: 50%;
  }
`;

const ChatArea = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const Message = styled(motion.div).withConfig({
  shouldForwardProp: (prop) => prop !== 'isUser'
})`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  ${props => props.isUser && 'flex-direction: row-reverse;'}
`;

const MessageAvatar = styled.div.withConfig({
  shouldForwardProp: (prop) => prop !== 'isUser'
})`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;

  ${props => props.isUser ? `
    background: #667eea;
    color: white;
  ` : `
    background: #f3f4f6;
    color: #6b7280;
  `}
`;

const MessageBubble = styled.div.withConfig({
  shouldForwardProp: (prop) => prop !== 'isUser'
})`
  max-width: 80%;
  padding: 12px 16px;
  border-radius: 16px;
  font-size: 14px;
  line-height: 1.5;

  ${props => props.isUser ? `
    background: #667eea;
    color: white;
    border-bottom-right-radius: 4px;
  ` : `
    background: #f3f4f6;
    color: #374151;
    border-bottom-left-radius: 4px;
  `}
`;

const InputArea = styled.div`
  padding: 20px;
  border-top: 1px solid #e5e7eb;
  background: white;
`;

const InputContainer = styled.div`
  display: flex;
  gap: 12px;
  align-items: flex-end;
`;

const MessageInput = styled.textarea`
  flex: 1;
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 12px;
  resize: none;
  font-size: 14px;
  line-height: 1.5;
  min-height: 44px;
  max-height: 120px;
  font-family: inherit;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }

  &::placeholder {
    color: #9ca3af;
  }
`;

const SendButton = styled.button`
  background: #667eea;
  color: white;
  border: none;
  border-radius: 12px;
  padding: 12px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover:not(:disabled) {
    background: #5a67d8;
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 40px 20px;
  color: #6b7280;
`;

const EmptyIcon = styled.div`
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: #f3f4f6;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
  color: #9ca3af;
`;

const TypingIndicator = styled(motion.div)`
  display: flex;
  align-items: center;
  gap: 8px;
  color: #6b7280;
  font-size: 14px;
  font-style: italic;
`;

const TypingDots = styled.div`
  display: flex;
  gap: 4px;

  span {
    width: 6px;
    height: 6px;
    background: #6b7280;
    border-radius: 50%;
    animation: typing 1.4s infinite ease-in-out;

    &:nth-child(1) { animation-delay: -0.32s; }
    &:nth-child(2) { animation-delay: -0.16s; }
  }

  @keyframes typing {
    0%, 80%, 100% { 
      opacity: 0.3;
      transform: scale(0.8);
    }
    40% { 
      opacity: 1;
      transform: scale(1);
    }
  }
`;

const BotTester = ({ bot, onClose }) => {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatAreaRef = useRef(null);
  const inputRef = useRef(null);
  
  // Generate ONE conversation ID per test session and keep it consistent
  const conversationIdRef = useRef(`test_${bot?.id}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);

  useEffect(() => {
    // Add initial greeting message
    if (bot?.greeting) {
      setMessages([{
        id: 'greeting',
        text: bot.greeting,
        isUser: false,
        timestamp: new Date()
      }]);
    }
  }, [bot]);

  useEffect(() => {
    // Auto-scroll to bottom when new messages are added
    if (chatAreaRef.current) {
      chatAreaRef.current.scrollTop = chatAreaRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    // Focus input when tester opens
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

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

    try {
      const response = await fetch(`http://localhost:3001/api/chat/${bot.id}`, {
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
          const botMessage = {
            id: Date.now() + 1,
            text: data.response,
            isUser: false,
            timestamp: new Date()
          };
          
          setMessages(prev => [...prev, botMessage]);
          setIsLoading(false);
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
        setIsLoading(false);
      }, 1000);
      
      toast.error('Failed to send message');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    // Generate new conversation ID when clearing chat
    conversationIdRef.current = `test_${bot?.id}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    setMessages(bot?.greeting ? [{
      id: 'greeting',
      text: bot.greeting,
      isUser: false,
      timestamp: new Date()
    }] : []);
  };

  return (
    <TesterContainer
      initial={{ x: 400 }}
      animate={{ x: 0 }}
      exit={{ x: 400 }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
    >
      <TesterHeader>
        <TesterTitle>
          <MessageCircle size={20} />
          Test Bot
        </TesterTitle>
        <div style={{ display: 'flex', gap: '8px' }}>
          <CloseButton onClick={clearChat} title="Clear chat">
            <RefreshCw size={16} />
          </CloseButton>
          <CloseButton onClick={onClose} title="Close tester">
            <X size={18} />
          </CloseButton>
        </div>
      </TesterHeader>

      <BotInfo>
        <BotName>{bot?.name || 'Unnamed Bot'}</BotName>
        <BotStatus>Online • Test Mode</BotStatus>
      </BotInfo>

      <ChatArea ref={chatAreaRef}>
        {messages.length === 0 ? (
          <EmptyState>
            <EmptyIcon>
              <Bot size={24} />
            </EmptyIcon>
            <p>Start a conversation to test your bot</p>
          </EmptyState>
        ) : (
          messages.map(message => (
            <Message
              key={message.id}
              isUser={message.isUser}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <MessageAvatar isUser={message.isUser}>
                {message.isUser ? <User size={16} /> : <Bot size={16} />}
              </MessageAvatar>
              <MessageBubble isUser={message.isUser}>
                {message.text}
              </MessageBubble>
            </Message>
          ))
        )}

        {isLoading && (
          <Message isUser={false}>
            <MessageAvatar isUser={false}>
              <Bot size={16} />
            </MessageAvatar>
            <TypingIndicator
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <TypingDots>
                <span></span>
                <span></span>
                <span></span>
              </TypingDots>
              Typing...
            </TypingIndicator>
          </Message>
        )}
      </ChatArea>

      <InputArea>
        <InputContainer>
          <MessageInput
            ref={inputRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            disabled={isLoading}
            rows={1}
            style={{
              height: 'auto',
              minHeight: '44px'
            }}
            onInput={(e) => {
              e.target.style.height = 'auto';
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
            }}
          />
          <SendButton
            onClick={sendMessage}
            disabled={!inputValue.trim() || isLoading}
          >
            <Send size={16} />
          </SendButton>
        </InputContainer>
      </InputArea>
    </TesterContainer>
  );
};

export default BotTester; 
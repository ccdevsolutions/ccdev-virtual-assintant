import React, { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Zap, Bot, Sparkles, ArrowRight, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const Overlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
`;

const Modal = styled(motion.div)`
  background: white;
  border-radius: 20px;
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  overflow: hidden;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15);
`;

const Header = styled.div`
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  padding: 24px;
  text-align: center;
  position: relative;
`;

const CloseButton = styled.button`
  position: absolute;
  top: 16px;
  right: 16px;
  background: rgba(255, 255, 255, 0.2);
  border: none;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: rgba(255, 255, 255, 0.3);
    transform: scale(1.1);
  }
`;

const HeaderIcon = styled.div`
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
`;

const HeaderTitle = styled.h2`
  font-size: 24px;
  font-weight: 700;
  margin: 0 0 8px 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
`;

const HeaderSubtitle = styled.p`
  margin: 0;
  opacity: 0.9;
  font-size: 16px;
`;

const FastBadge = styled.div`
  position: absolute;
  top: 16px;
  left: 16px;
  background: #f59e0b;
  color: white;
  font-size: 12px;
  font-weight: 700;
  padding: 6px 12px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  gap: 4px;
`;

const Content = styled.div`
  padding: 32px;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Label = styled.label`
  font-weight: 600;
  color: #374151;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 6px;
`;

const RequiredMark = styled.span`
  color: #ef4444;
  font-size: 16px;
`;

const Input = styled.input`
  padding: 12px 16px;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  font-size: 16px;
  transition: all 0.2s;
  
  &:focus {
    outline: none;
    border-color: #10b981;
    box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
  }

  &::placeholder {
    color: #9ca3af;
  }
`;

const Textarea = styled.textarea`
  padding: 12px 16px;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  font-size: 16px;
  min-height: 80px;
  resize: vertical;
  font-family: inherit;
  transition: all 0.2s;
  
  &:focus {
    outline: none;
    border-color: #10b981;
    box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
  }

  &::placeholder {
    color: #9ca3af;
  }
`;

const ColorPicker = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
`;

const ColorOption = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: ${props => props.color};
  cursor: pointer;
  border: 3px solid ${props => props.selected ? '#10b981' : 'transparent'};
  transition: all 0.2s;
  position: relative;

  &:hover {
    transform: scale(1.1);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }

  ${props => props.selected && `
    &:after {
      content: '✓';
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      color: white;
      font-weight: bold;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
    }
  `}
`;

const HelpText = styled.div`
  font-size: 12px;
  color: #6b7280;
  line-height: 1.4;
`;

const Features = styled.div`
  background: #f8fafc;
  border-radius: 12px;
  padding: 16px;
  margin: 16px 0;
`;

const FeaturesList = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 12px;
`;

const Feature = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #374151;
`;

const Actions = styled.div`
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding: 0 32px 32px;
`;

const Button = styled(motion.button)`
  padding: 12px 24px;
  border-radius: 12px;
  font-weight: 600;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 8px;
  border: none;
  
  ${props => props.variant === 'secondary' ? `
    background: #f3f4f6;
    color: #374151;
    
    &:hover {
      background: #e5e7eb;
    }
  ` : `
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    
    &:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
    }
  `}

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
  }
`;

const PREDEFINED_COLORS = [
  '#667eea', // Blue Purple
  '#10b981', // Emerald
  '#3b82f6', // Blue
  '#8b5cf6', // Purple
  '#ef4444', // Red
  '#f59e0b', // Amber
  '#06b6d4', // Cyan
  '#84cc16', // Lime
];

const QuickSetupModal = ({ onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    greeting: '',
    expertiseAreas: '',
    customInstructions: '',
    primaryColor: '#667eea'
  });

  const [loading, setLoading] = useState(false);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error('Please enter a name for your assistant');
      return;
    }

    setLoading(true);
    
    try {
      await onSave(formData);
    } catch (error) {
      toast.error('Failed to create bot. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Overlay
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <Modal
        initial={{ scale: 0.9, opacity: 0, y: 50 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 50 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
      >
        <Header>
          <FastBadge>
            <Sparkles size={12} />
            FAST
          </FastBadge>
          
          <CloseButton onClick={onClose}>
            <X size={16} />
          </CloseButton>
          
          <HeaderIcon>
            <Zap size={28} />
          </HeaderIcon>
          
          <HeaderTitle>
            Quick Setup
          </HeaderTitle>
          
          <HeaderSubtitle>
            Create your AI assistant in under 2 minutes
          </HeaderSubtitle>
        </Header>

        <Content>
          <Features>
            <div style={{ fontWeight: 600, color: '#374151', marginBottom: 4 }}>
              What you'll get instantly:
            </div>
            <FeaturesList>
              <Feature>
                <CheckCircle size={14} style={{ color: '#10b981' }} />
                Ready-to-use AI assistant
              </Feature>
              <Feature>
                <CheckCircle size={14} style={{ color: '#10b981' }} />
                Professional appearance
              </Feature>
              <Feature>
                <CheckCircle size={14} style={{ color: '#10b981' }} />
                Smart default settings
              </Feature>
              <Feature>
                <CheckCircle size={14} style={{ color: '#10b981' }} />
                Instant embed code
              </Feature>
            </FeaturesList>
          </Features>

          <Form onSubmit={handleSubmit}>
            <FormGroup>
              <Label>
                <Bot size={14} />
                Assistant Name <RequiredMark>*</RequiredMark>
              </Label>
              <Input
                type="text"
                placeholder="e.g., Support Assistant, Sales Bot, Help Desk"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                required
              />
              <HelpText>This is how your assistant will introduce itself to visitors</HelpText>
            </FormGroup>

            <FormGroup>
              <Label>
                Greeting Message
              </Label>
              <Textarea
                placeholder="Hello! I'm here to help you. What can I assist you with today?"
                value={formData.greeting}
                onChange={(e) => handleInputChange('greeting', e.target.value)}
              />
              <HelpText>
                Leave blank to use: "Hello! I'm [Assistant Name]. How can I help you today?"
              </HelpText>
            </FormGroup>

            <FormGroup>
              <Label>
                What can it help with?
              </Label>
              <Input
                type="text"
                placeholder="e.g., product questions, technical support, general inquiries"
                value={formData.expertiseAreas}
                onChange={(e) => handleInputChange('expertiseAreas', e.target.value)}
              />
              <HelpText>Describe the main topics your assistant can help with</HelpText>
            </FormGroup>

            <FormGroup>
              <Label>
                Widget Color
              </Label>
              <ColorPicker>
                {PREDEFINED_COLORS.map(color => (
                  <ColorOption
                    key={color}
                    color={color}
                    selected={formData.primaryColor === color}
                    onClick={() => handleInputChange('primaryColor', color)}
                  />
                ))}
              </ColorPicker>
              <HelpText>Choose the main color for your chat widget</HelpText>
            </FormGroup>

            <FormGroup>
              <Label>
                Special Instructions (Optional)
              </Label>
              <Textarea
                placeholder="Any specific instructions for how your assistant should behave..."
                value={formData.customInstructions}
                onChange={(e) => handleInputChange('customInstructions', e.target.value)}
                rows={3}
              />
              <HelpText>
                Add specific guidelines or personality traits for your assistant
              </HelpText>
            </FormGroup>
          </Form>
        </Content>

        <Actions>
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            onClick={handleSubmit}
            disabled={loading || !formData.name.trim()}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {loading ? (
              <>Creating...</>
            ) : (
              <>
                <Zap size={16} />
                Create Assistant
                <ArrowRight size={16} />
              </>
            )}
          </Button>
        </Actions>
      </Modal>
    </Overlay>
  );
};

export default QuickSetupModal;
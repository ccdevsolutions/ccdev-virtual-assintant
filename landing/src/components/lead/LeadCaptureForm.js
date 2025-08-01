import React, { useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { 
  User, 
  Mail, 
  Phone, 
  Briefcase, 
  Send, 
  CheckCircle, 
  AlertCircle,
  Loader
} from 'lucide-react';
import toast from 'react-hot-toast';
import leadService from '../../services/leadService';

const FormContainer = styled(motion.div)`
  background: white;
  border-radius: 16px;
  padding: 32px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  max-width: 500px;
  width: 100%;
`;

const FormHeader = styled.div`
  text-align: center;
  margin-bottom: 32px;
`;

const FormTitle = styled.h2`
  font-size: 24px;
  font-weight: 700;
  color: #1a202c;
  margin-bottom: 8px;
`;

const FormSubtitle = styled.p`
  font-size: 16px;
  color: #6b7280;
  line-height: 1.6;
`;

const FormBody = styled.form`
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
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const InputContainer = styled.div`
  position: relative;
`;

const Input = styled.input`
  width: 100%;
  padding: 12px 16px;
  padding-left: 44px;
  border: 2px solid ${props => props.error ? '#ef4444' : props.success ? '#10b981' : '#e5e7eb'};
  border-radius: 12px;
  font-size: 16px;
  transition: all 0.2s ease;
  background: white;

  &:focus {
    outline: none;
    border-color: ${props => props.error ? '#ef4444' : '#667eea'};
    box-shadow: 0 0 0 3px ${props => props.error ? 'rgba(239, 68, 68, 0.1)' : 'rgba(102, 126, 234, 0.1)'};
  }

  &::placeholder {
    color: #9ca3af;
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 12px 16px;
  padding-left: 44px;
  border: 2px solid ${props => props.error ? '#ef4444' : props.success ? '#10b981' : '#e5e7eb'};
  border-radius: 12px;
  font-size: 16px;
  transition: all 0.2s ease;
  background: white;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: ${props => props.error ? '#ef4444' : '#667eea'};
    box-shadow: 0 0 0 3px ${props => props.error ? 'rgba(239, 68, 68, 0.1)' : 'rgba(102, 126, 234, 0.1)'};
  }
`;

const InputIcon = styled.div`
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: ${props => props.error ? '#ef4444' : props.success ? '#10b981' : '#9ca3af'};
  z-index: 1;
`;

const ValidationIcon = styled.div`
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: ${props => props.success ? '#10b981' : '#ef4444'};
`;

const ErrorMessage = styled.div`
  font-size: 12px;
  color: #ef4444;
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 4px;
`;

const SuccessMessage = styled.div`
  font-size: 12px;
  color: #10b981;
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 4px;
`;

const SubmitButton = styled(motion.button)`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 16px 24px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s ease;
  margin-top: 8px;

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(102, 126, 234, 0.3);
  }
`;

const SuccessCard = styled(motion.div)`
  text-align: center;
  padding: 40px 20px;
`;

const SuccessIcon = styled.div`
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 24px;
  color: white;
`;

const SuccessTitle = styled.h3`
  font-size: 24px;
  font-weight: 700;
  color: #1a202c;
  margin-bottom: 8px;
`;

const SuccessText = styled.p`
  font-size: 16px;
  color: #6b7280;
  line-height: 1.6;
`;

const SERVICE_INTERESTS = [
  { value: '', label: 'Select your service interest...' },
  { value: 'ai-chatbot', label: 'AI Chatbot Development' },
  { value: 'customer-support', label: 'Customer Support Automation' },
  { value: 'lead-generation', label: 'Lead Generation' },
  { value: 'e-commerce', label: 'E-commerce Integration' },
  { value: 'appointment-booking', label: 'Appointment Booking' },
  { value: 'faq-automation', label: 'FAQ Automation' },
  { value: 'custom-solution', label: 'Custom AI Solution' },
  { value: 'consultation', label: 'Strategy Consultation' }
];

const LeadCaptureForm = ({ onSuccess, variant = 'default', botId = null, botName = null }) => {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [fieldStates, setFieldStates] = useState({});

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    reset
  } = useForm({
    mode: 'onChange'
  });

  const watchedFields = watch();

  // Real-time validation
  const validateField = (fieldName, value) => {
    let isValid = false;
    
    switch (fieldName) {
      case 'name':
        isValid = value && value.trim().length >= 2;
        break;
      case 'email':
        isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        break;
      case 'phone':
        isValid = /^[\+]?[(]?[\d\s\-\(\)]{10,}$/.test(value);
        break;
      case 'serviceInterest':
        isValid = value && value !== '';
        break;
      default:
        isValid = true;
    }

    setFieldStates(prev => ({
      ...prev,
      [fieldName]: {
        isValid,
        touched: true
      }
    }));

    return isValid;
  };

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      // Add bot information to lead data if available
      const enrichedData = {
        ...data,
        botId: botId,
        source: botId ? 'bot_capture' : 'website_form',
        captureMethod: botId ? 'chatbot' : 'form'
      };

      // Submit lead via API service
      const leadData = await leadService.submitLead(enrichedData);
      
      // Success handling
      setSubmitted(true);
      const successMessage = botId && botName 
        ? `Thank you! Your message has been captured by ${botName}. We'll be in touch soon.`
        : 'Thank you! We\'ll be in touch soon.';
      toast.success(successMessage);
      
      if (onSuccess) {
        onSuccess(leadData);
      }

      // Reset form after delay
      setTimeout(() => {
        setSubmitted(false);
        setFieldStates({});
        reset();
      }, 3000);

    } catch (error) {
      console.error('Error submitting lead:', error);
      toast.error(error.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <FormContainer
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <SuccessCard>
          <SuccessIcon>
            <CheckCircle size={40} />
          </SuccessIcon>
          <SuccessTitle>Thank You!</SuccessTitle>
          <SuccessText>
            We've received your information and will get back to you within 24 hours 
            with a personalized AI solution for your business.
          </SuccessText>
        </SuccessCard>
      </FormContainer>
    );
  }

  return (
    <FormContainer
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <FormHeader>
        <FormTitle>Get Your AI Assistant</FormTitle>
        <FormSubtitle>
          Tell us about your needs and we'll create a custom AI solution for your business.
        </FormSubtitle>
      </FormHeader>

      <FormBody onSubmit={handleSubmit(onSubmit)}>
        <FormGroup>
          <Label>
            <User size={16} />
            Full Name *
          </Label>
          <InputContainer>
            <InputIcon 
              error={errors.name} 
              success={fieldStates.name?.isValid && watchedFields.name}
            >
              <User size={16} />
            </InputIcon>
            <Input
              type="text"
              placeholder="Enter your full name"
              error={errors.name}
              success={fieldStates.name?.isValid && watchedFields.name}
              {...register('name', {
                required: 'Name is required',
                minLength: {
                  value: 2,
                  message: 'Name must be at least 2 characters'
                },
                onChange: (e) => validateField('name', e.target.value)
              })}
            />
            {fieldStates.name?.isValid && watchedFields.name && (
              <ValidationIcon success>
                <CheckCircle size={16} />
              </ValidationIcon>
            )}
          </InputContainer>
          {errors.name && (
            <ErrorMessage>
              <AlertCircle size={12} />
              {errors.name.message}
            </ErrorMessage>
          )}
          {fieldStates.name?.isValid && watchedFields.name && (
            <SuccessMessage>
              <CheckCircle size={12} />
              Looks good!
            </SuccessMessage>
          )}
        </FormGroup>

        <FormGroup>
          <Label>
            <Mail size={16} />
            Email Address *
          </Label>
          <InputContainer>
            <InputIcon 
              error={errors.email} 
              success={fieldStates.email?.isValid && watchedFields.email}
            >
              <Mail size={16} />
            </InputIcon>
            <Input
              type="email"
              placeholder="Enter your email address"
              error={errors.email}
              success={fieldStates.email?.isValid && watchedFields.email}
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Please enter a valid email address'
                },
                onChange: (e) => validateField('email', e.target.value)
              })}
            />
            {fieldStates.email?.isValid && watchedFields.email && (
              <ValidationIcon success>
                <CheckCircle size={16} />
              </ValidationIcon>
            )}
          </InputContainer>
          {errors.email && (
            <ErrorMessage>
              <AlertCircle size={12} />
              {errors.email.message}
            </ErrorMessage>
          )}
          {fieldStates.email?.isValid && watchedFields.email && (
            <SuccessMessage>
              <CheckCircle size={12} />
              Valid email address
            </SuccessMessage>
          )}
        </FormGroup>

        <FormGroup>
          <Label>
            <Phone size={16} />
            Phone Number *
          </Label>
          <InputContainer>
            <InputIcon 
              error={errors.phone} 
              success={fieldStates.phone?.isValid && watchedFields.phone}
            >
              <Phone size={16} />
            </InputIcon>
            <Input
              type="tel"
              placeholder="Enter your phone number"
              error={errors.phone}
              success={fieldStates.phone?.isValid && watchedFields.phone}
              {...register('phone', {
                required: 'Phone number is required',
                pattern: {
                  value: /^[\+]?[(]?[\d\s\-\(\)]{10,}$/,
                  message: 'Please enter a valid phone number'
                },
                onChange: (e) => validateField('phone', e.target.value)
              })}
            />
            {fieldStates.phone?.isValid && watchedFields.phone && (
              <ValidationIcon success>
                <CheckCircle size={16} />
              </ValidationIcon>
            )}
          </InputContainer>
          {errors.phone && (
            <ErrorMessage>
              <AlertCircle size={12} />
              {errors.phone.message}
            </ErrorMessage>
          )}
          {fieldStates.phone?.isValid && watchedFields.phone && (
            <SuccessMessage>
              <CheckCircle size={12} />
              Valid phone number
            </SuccessMessage>
          )}
        </FormGroup>

        <FormGroup>
          <Label>
            <Briefcase size={16} />
            Service Interest *
          </Label>
          <InputContainer>
            <InputIcon 
              error={errors.serviceInterest} 
              success={fieldStates.serviceInterest?.isValid && watchedFields.serviceInterest}
            >
              <Briefcase size={16} />
            </InputIcon>
            <Select
              error={errors.serviceInterest}
              success={fieldStates.serviceInterest?.isValid && watchedFields.serviceInterest}
              {...register('serviceInterest', {
                required: 'Please select a service interest',
                validate: value => value !== '' || 'Please select a service interest',
                onChange: (e) => validateField('serviceInterest', e.target.value)
              })}
            >
              {SERVICE_INTERESTS.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            {fieldStates.serviceInterest?.isValid && watchedFields.serviceInterest && (
              <ValidationIcon success>
                <CheckCircle size={16} />
              </ValidationIcon>
            )}
          </InputContainer>
          {errors.serviceInterest && (
            <ErrorMessage>
              <AlertCircle size={12} />
              {errors.serviceInterest.message}
            </ErrorMessage>
          )}
          {fieldStates.serviceInterest?.isValid && watchedFields.serviceInterest && (
            <SuccessMessage>
              <CheckCircle size={12} />
              Great choice!
            </SuccessMessage>
          )}
        </FormGroup>

        <SubmitButton
          type="submit"
          disabled={loading}
          whileHover={{ scale: loading ? 1 : 1.02 }}
          whileTap={{ scale: loading ? 1 : 0.98 }}
        >
          {loading ? (
            <>
              <Loader size={16} className="animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              <Send size={16} />
              Get Started
            </>
          )}
        </SubmitButton>
      </FormBody>
    </FormContainer>
  );
};

export default LeadCaptureForm;
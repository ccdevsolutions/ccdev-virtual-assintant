import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { User, Mail, Eye, EyeOff, Zap, Shield, CheckCircle, ArrowLeft } from 'lucide-react';
import {
  AuthContainer,
  AuthCard,
  AuthHeader,
  AuthTitle,
  AuthSubtitle,
  AuthForm,
  FormGroup,
  FormLabel,
  FormInput,
  FormError,
  SubmitButton,
  AuthLink,
  FeaturesList,
  FeatureItem,
  NameFieldsContainer,
  InputWrapper,
  formVariants,
  buttonVariants
} from '../components/shared/FormComponents';

const SignupPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting }
  } = useForm();

  const password = watch('password');

  const onSubmit = async (data) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      console.log('Form submitted:', data);
      // Handle successful registration
    } catch (error) {
      console.error('Registration error:', error);
    }
  };

  return (
    <AuthContainer>
      <AuthCard
        initial="hidden"
        animate="visible"
        variants={formVariants}
      >
        <AuthHeader>
          <Link 
            to="/" 
            style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '8px', 
              color: '#667eea', 
              textDecoration: 'none', 
              fontSize: '14px', 
              fontWeight: '500',
              marginBottom: '16px',
              transition: 'color 0.2s ease'
            }}
            onMouseEnter={(e) => e.target.style.color = '#5a67d8'}
            onMouseLeave={(e) => e.target.style.color = '#667eea'}
          >
            <ArrowLeft size={16} />
            Back to Home
          </Link>
          <AuthTitle>Create your account</AuthTitle>
          <AuthSubtitle>Start building AI assistants for your website</AuthSubtitle>
        </AuthHeader>

        <AuthForm onSubmit={handleSubmit(onSubmit)}>
          <NameFieldsContainer>
            <FormGroup>
              <FormLabel htmlFor="firstName">First name</FormLabel>
              <InputWrapper>
                <FormInput
                  id="firstName"
                  type="text"
                  placeholder="John"
                  {...register('firstName', {
                    required: 'First name is required'
                  })}
                />
                <User />
              </InputWrapper>
              {errors.firstName && (
                <FormError>{errors.firstName.message}</FormError>
              )}
            </FormGroup>

            <FormGroup>
              <FormLabel htmlFor="lastName">Last name</FormLabel>
              <InputWrapper>
                <FormInput
                  id="lastName"
                  type="text"
                  placeholder="Doe"
                  {...register('lastName', {
                    required: 'Last name is required'
                  })}
                />
                <User />
              </InputWrapper>
              {errors.lastName && (
                <FormError>{errors.lastName.message}</FormError>
              )}
            </FormGroup>
          </NameFieldsContainer>

          <FormGroup>
            <FormLabel htmlFor="email">Email address</FormLabel>
            <InputWrapper>
              <FormInput
                id="email"
                type="email"
                placeholder="john@example.com"
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email address'
                  }
                })}
              />
              <Mail />
            </InputWrapper>
            {errors.email && (
              <FormError>{errors.email.message}</FormError>
            )}
          </FormGroup>

          <FormGroup>
            <FormLabel htmlFor="password">Password</FormLabel>
            <InputWrapper>
              <FormInput
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Create a secure password"
                {...register('password', {
                  required: 'Password is required',
                  minLength: {
                    value: 8,
                    message: 'Password must be at least 8 characters'
                  }
                })}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </button>
            </InputWrapper>
            {errors.password && (
              <FormError>{errors.password.message}</FormError>
            )}
          </FormGroup>

          <FormGroup>
            <FormLabel htmlFor="confirmPassword">Confirm password</FormLabel>
            <InputWrapper>
              <FormInput
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Confirm your password"
                {...register('confirmPassword', {
                  required: 'Please confirm your password',
                  validate: value =>
                    value === password || 'Passwords do not match'
                })}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <EyeOff /> : <Eye />}
              </button>
            </InputWrapper>
            {errors.confirmPassword && (
              <FormError>{errors.confirmPassword.message}</FormError>
            )}
          </FormGroup>

          <SubmitButton
            type="submit"
            disabled={isSubmitting}
            variants={buttonVariants}
            whileHover="hover"
            whileTap="tap"
          >
            Create Account
          </SubmitButton>
        </AuthForm>

        <AuthLink>
          Already have an account?{' '}
          <Link to="/login">Sign in here</Link>
        </AuthLink>

        <FeaturesList>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <h4 style={{ 
              margin: '0 0 12px 0', 
              color: '#374151', 
              fontSize: '14px', 
              fontWeight: '500' 
            }}>
              What you'll get:
            </h4>
            <FeatureItem>
              <Zap style={{ color: '#f59e0b' }} />
              Free starter plan with 1,000 monthly messages
            </FeatureItem>
            <FeatureItem>
              <Shield style={{ color: '#10b981' }} />
              Enterprise-grade security & privacy
            </FeatureItem>
            <FeatureItem>
              <CheckCircle style={{ color: '#667eea' }} />
              24/7 customer support
            </FeatureItem>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            style={{ 
              marginTop: '16px', 
              color: '#6b7280', 
              fontSize: '12px',
              textAlign: 'center'
            }}
          >
            By creating an account, you agree to our{' '}
            <Link 
              to="/terms" 
              style={{ color: '#667eea', textDecoration: 'none' }}
            >
              Terms of Service
            </Link>
            {' '}and{' '}
            <Link 
              to="/privacy" 
              style={{ color: '#667eea', textDecoration: 'none' }}
            >
              Privacy Policy
            </Link>
            .
          </motion.p>
        </FeaturesList>
      </AuthCard>
    </AuthContainer>
  );
};

export default SignupPage; 
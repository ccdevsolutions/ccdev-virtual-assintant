import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, LogIn, CheckCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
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
  LoadingSpinner,
  AuthLink,
  FeaturesList,
  FeatureItem,
  InputWrapper,
  formVariants,
  buttonVariants
} from '../components/shared/FormComponents';

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { login, loading, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const from = location.state?.from?.pathname || '/dashboard';
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError
  } = useForm();

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  const onSubmit = async (data) => {
    try {
      await login(data.email, data.password);
      navigate(from, { replace: true });
    } catch (error) {
      setError('root', {
        type: 'manual',
        message: error.message || 'Login failed'
      });
    }
  };

  const demoCredentials = [
    { label: 'Admin Account', email: 'admin@demo.com', password: 'admin123' },
    { label: 'Customer Account', email: 'demo@customer.com', password: 'customer123' }
  ];

  const handleDemoLogin = async (email, password) => {
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (error) {
      setError('root', {
        type: 'manual',
        message: error.message || 'Demo login failed'
      });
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
          <AuthTitle>Welcome back</AuthTitle>
          <AuthSubtitle>Sign in to your Virtual Assistant dashboard</AuthSubtitle>
        </AuthHeader>

        <AuthForm onSubmit={handleSubmit(onSubmit)}>
          <FormGroup>
            <FormLabel htmlFor="email">Email address</FormLabel>
            <InputWrapper>
              <FormInput
                id="email"
                type="email"
                placeholder="Enter your email"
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
                placeholder="Enter your password"
                {...register('password', {
                  required: 'Password is required',
                  minLength: {
                    value: 6,
                    message: 'Password must be at least 6 characters'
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

          {errors.root && (
            <FormError style={{ textAlign: 'center' }}>
              {errors.root.message}
            </FormError>
          )}

          <SubmitButton
            type="submit"
            disabled={loading}
            variants={buttonVariants}
            whileHover="hover"
            whileTap="tap"
          >
            {loading ? (
              <>
                <LoadingSpinner />
                Signing in...
              </>
            ) : (
              <>
                <LogIn size={16} />
                Sign In
              </>
            )}
          </SubmitButton>
        </AuthForm>

        <AuthLink>
          Don't have an account?{' '}
          <Link to="/signup">Create one here</Link>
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
              Demo Accounts:
            </h4>
            {demoCredentials.map((demo, index) => (
              <FeatureItem 
                key={index}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 0'
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: '500', color: '#374151', marginBottom: '2px' }}>
                    {demo.label}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>
                    {demo.email} / {demo.password}
                  </div>
                </div>
                <motion.button
                  onClick={() => handleDemoLogin(demo.email, demo.password)}
                  disabled={loading}
                  style={{
                    background: '#667eea',
                    color: 'white',
                    border: 'none',
                    padding: '6px 12px',
                    borderRadius: '6px',
                    fontSize: '13px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    opacity: loading ? 0.7 : 1
                  }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Try Demo
                </motion.button>
              </FeatureItem>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            style={{ 
              marginTop: '24px', 
              paddingTop: '24px', 
              borderTop: '1px solid #e5e7eb' 
            }}
          >
            <h4 style={{ 
              margin: '0 0 12px 0', 
              color: '#374151', 
              fontSize: '14px', 
              fontWeight: '500' 
            }}>
              What you get:
            </h4>
            <FeatureItem>
              <CheckCircle style={{ color: '#10b981' }} />
              AI-powered customer support bots
            </FeatureItem>
            <FeatureItem>
              <CheckCircle style={{ color: '#667eea' }} />
              Easy website integration
            </FeatureItem>
            <FeatureItem>
              <CheckCircle style={{ color: '#8b5cf6' }} />
              Custom branding & personality
            </FeatureItem>
            <FeatureItem>
              <CheckCircle style={{ color: '#f59e0b' }} />
              Real-time analytics
            </FeatureItem>
          </motion.div>
        </FeaturesList>
      </AuthCard>
    </AuthContainer>
  );
};

export default LoginPage; 
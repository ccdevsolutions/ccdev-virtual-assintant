import React from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { 
  Bot, 
  Zap, 
  Palette, 
  Shield, 
  Globe, 
  BarChart3, 
  ArrowRight, 
  CheckCircle,
  Star,
  MessageCircle,
  Code,
  Smartphone
} from 'lucide-react';
import LeadCaptureForm from '../components/lead/LeadCaptureForm';

// Styled Components
const LandingContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow-x: hidden;
`;

const Header = styled.header`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  padding: 20px 0;
`;

const Nav = styled.nav`
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
`;

const Logo = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  color: white;
  font-size: 24px;
  font-weight: 700;
`;

const NavLinks = styled.div`
  display: flex;
  gap: 30px;
  align-items: center;

  @media (max-width: 768px) {
    display: none;
  }
`;

const NavLink = styled(Link)`
  color: rgba(255, 255, 255, 0.9);
  text-decoration: none;
  font-weight: 500;
  transition: color 0.2s ease;

  &:hover {
    color: white;
  }
`;

const AuthButtons = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
`;

const LoginButton = styled(Link)`
  color: white;
  text-decoration: none;
  padding: 8px 16px;
  border-radius: 8px;
  font-weight: 500;
  transition: background 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }
`;

const SignupButton = styled(Link)`
  background: white;
  color: #667eea;
  text-decoration: none;
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 600;
  transition: transform 0.2s ease;

  &:hover {
    transform: translateY(-1px);
  }
`;

const HeroSection = styled.section`
  min-height: 100vh;
  display: flex;
  align-items: center;
  padding: 100px 20px 50px;
`;

const HeroContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 60px;
  align-items: center;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 40px;
    text-align: center;
  }
`;

const HeroText = styled.div`
  color: white;
`;

const HeroTitle = styled(motion.h1)`
  font-size: 48px;
  font-weight: 800;
  line-height: 1.1;
  margin-bottom: 20px;

  @media (max-width: 768px) {
    font-size: 36px;
  }
`;

const HeroSubtitle = styled(motion.p)`
  font-size: 20px;
  line-height: 1.6;
  margin-bottom: 30px;
  opacity: 0.9;

  @media (max-width: 768px) {
    font-size: 18px;
  }
`;

const HeroButtons = styled(motion.div)`
  display: flex;
  gap: 16px;
  margin-bottom: 40px;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: center;
  }
`;

const PrimaryButton = styled(Link)`
  background: white;
  color: #667eea;
  text-decoration: none;
  padding: 16px 32px;
  border-radius: 12px;
  font-weight: 600;
  font-size: 16px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: transform 0.2s ease;

  &:hover {
    transform: translateY(-2px);
  }
`;

const SecondaryButton = styled(Link)`
  background: rgba(255, 255, 255, 0.1);
  color: white;
  text-decoration: none;
  padding: 16px 32px;
  border-radius: 12px;
  font-weight: 600;
  font-size: 16px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: background 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.2);
  }
`;

const HeroStats = styled(motion.div)`
  display: flex;
  gap: 40px;
  opacity: 0.8;

  @media (max-width: 768px) {
    justify-content: center;
  }
`;

const Stat = styled.div`
  text-align: center;
`;

const StatNumber = styled.div`
  font-size: 24px;
  font-weight: 700;
`;

const StatLabel = styled.div`
  font-size: 14px;
  opacity: 0.8;
`;

const HeroVisual = styled(motion.div)`
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
`;

const MockWidget = styled.div`
  background: white;
  border-radius: 20px;
  padding: 24px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
  max-width: 350px;
  width: 100%;
`;

const WidgetHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
`;

const WidgetAvatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
`;

const WidgetInfo = styled.div`
  flex: 1;
`;

const WidgetName = styled.div`
  font-weight: 600;
  color: #1a202c;
`;

const WidgetStatus = styled.div`
  font-size: 12px;
  color: #10b981;
`;

const WidgetMessages = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Message = styled.div.withConfig({
  shouldForwardProp: (prop) => prop !== 'isUser'
})`
  padding: 12px 16px;
  border-radius: 16px;
  max-width: 80%;
  font-size: 14px;
  
  ${props => props.isUser ? `
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    align-self: flex-end;
    margin-left: auto;
  ` : `
    background: #f3f4f6;
    color: #1a202c;
  `}
`;

const LeadCaptureSection = styled.section`
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  padding: 100px 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 90vh;
`;

const LeadCaptureContainer = styled.div`
  max-width: 1200px;
  width: 100%;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 80px;
  align-items: center;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 40px;
    text-align: center;
  }
`;

const LeadCaptureContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const LeadCaptureTitle = styled.h2`
  font-size: 48px;
  font-weight: 800;
  color: #1a202c;
  line-height: 1.2;

  @media (max-width: 768px) {
    font-size: 36px;
  }
`;

const LeadCaptureSubtitle = styled.p`
  font-size: 20px;
  color: #6b7280;
  line-height: 1.6;
`;

const LeadCaptureFeatures = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const LeadCaptureFeature = styled.li`
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 16px;
  color: #374151;
`;

const FeatureCheckIcon = styled.div`
  width: 24px;
  height: 24px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
`;

const FeaturesSection = styled.section`
  background: white;
  padding: 100px 20px;
`;

const FeaturesContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`;

const SectionTitle = styled.h2`
  font-size: 36px;
  font-weight: 700;
  text-align: center;
  margin-bottom: 16px;
  color: #1a202c;
`;

const SectionSubtitle = styled.p`
  font-size: 18px;
  text-align: center;
  color: #6b7280;
  margin-bottom: 60px;
`;

const FeaturesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 40px;
`;

const FeatureCard = styled(motion.div)`
  text-align: center;
  padding: 40px 20px;
  border-radius: 16px;
  background: #f8faff;
  border: 1px solid #e5e7eb;
  transition: transform 0.2s ease;

  &:hover {
    transform: translateY(-4px);
  }
`;

const FeatureIcon = styled.div`
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
  color: white;
`;

const FeatureTitle = styled.h3`
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 12px;
  color: #1a202c;
`;

const FeatureDescription = styled.p`
  color: #6b7280;
  line-height: 1.6;
`;

const CTASection = styled.section`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 80px 20px;
  text-align: center;
  color: white;
`;

const CTAContainer = styled.div`
  max-width: 800px;
  margin: 0 auto;
`;

const CTATitle = styled.h2`
  font-size: 36px;
  font-weight: 700;
  margin-bottom: 16px;
`;

const CTASubtitle = styled.p`
  font-size: 18px;
  margin-bottom: 40px;
  opacity: 0.9;
`;

const LandingPage = () => {
  const features = [
    {
      icon: Bot,
      title: "AI-Powered Conversations",
      description: "Advanced AI that understands context and provides intelligent responses to your customers."
    },
    {
      icon: Zap,
      title: "5-Minute Setup",
      description: "Add our widget to any website with a single line of code. No technical expertise required."
    },
    {
      icon: Palette,
      title: "Full Customization",
      description: "Match your brand with custom colors, avatars, and personality settings."
    },
    {
      icon: Shield,
      title: "Enterprise Security",
      description: "Bank-level security with encryption and privacy compliance built-in."
    },
    {
      icon: BarChart3,
      title: "Analytics & Insights",
      description: "Track conversations, user satisfaction, and optimize your customer experience."
    },
    {
      icon: Globe,
      title: "Multi-Platform",
      description: "Works with WordPress, Shopify, React, Vue, or any website platform."
    }
  ];



  return (
    <LandingContainer>
      <Header>
        <Nav>
          <Logo>
            <Bot size={32} />
            AssistantAI
          </Logo>
          <NavLinks>
            <NavLink to="/pricing">Pricing</NavLink>
            <NavLink to="/about">About</NavLink>
            <NavLink href="#get-started">Get Started</NavLink>
          </NavLinks>
          <AuthButtons>
            <LoginButton to="/login">Sign In</LoginButton>
            <SignupButton to="/signup">Get Started</SignupButton>
          </AuthButtons>
        </Nav>
      </Header>

      <HeroSection>
        <HeroContent>
          <HeroText>
            <HeroTitle
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              Smart AI Assistants
              <br />
              for Your Website
            </HeroTitle>
            <HeroSubtitle
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              Boost customer satisfaction with intelligent chatbots that understand your business. 
              Easy to setup, fully customizable, and powered by advanced AI.
            </HeroSubtitle>
            <HeroButtons
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              <PrimaryButton to="/signup">
                Start Free Trial <ArrowRight size={18} />
              </PrimaryButton>
            </HeroButtons>
            <HeroStats
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              <Stat>
                <StatNumber>10k+</StatNumber>
                <StatLabel>Active Websites</StatLabel>
              </Stat>
              <Stat>
                <StatNumber>500k+</StatNumber>
                <StatLabel>Conversations</StatLabel>
              </Stat>
              <Stat>
                <StatNumber>98%</StatNumber>
                <StatLabel>Satisfaction</StatLabel>
              </Stat>
            </HeroStats>
          </HeroText>

          <HeroVisual
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.4 }}
          >
            <MockWidget>
              <WidgetHeader>
                <WidgetAvatar>
                  <Bot size={20} />
                </WidgetAvatar>
                <WidgetInfo>
                  <WidgetName>Customer Support</WidgetName>
                  <WidgetStatus>● Online now</WidgetStatus>
                </WidgetInfo>
              </WidgetHeader>
              <WidgetMessages>
                <Message>
                  Hi! How can I help you today?
                </Message>
                <Message isUser>
                  What are your pricing plans?
                </Message>
                <Message>
                  I'd be happy to help! We offer three plans: Starter ($19/mo), Pro ($49/mo), and Enterprise (custom). Each includes AI chat, customization, and analytics. Would you like details on any specific plan?
                </Message>
              </WidgetMessages>
            </MockWidget>
          </HeroVisual>
        </HeroContent>
      </HeroSection>

      <LeadCaptureSection id="get-started">
        <LeadCaptureContainer>
          <LeadCaptureContent>
            <LeadCaptureTitle>
              Ready to Transform Your Customer Experience?
            </LeadCaptureTitle>
            <LeadCaptureSubtitle>
              Join hundreds of businesses already using our AI assistants to boost customer satisfaction and increase conversions.
            </LeadCaptureSubtitle>
            <LeadCaptureFeatures>
              <LeadCaptureFeature>
                <FeatureCheckIcon>
                  <CheckCircle size={14} />
                </FeatureCheckIcon>
                Free consultation and custom demo
              </LeadCaptureFeature>
              <LeadCaptureFeature>
                <FeatureCheckIcon>
                  <CheckCircle size={14} />
                </FeatureCheckIcon>
                24/7 customer support included
              </LeadCaptureFeature>
              <LeadCaptureFeature>
                <FeatureCheckIcon>
                  <CheckCircle size={14} />
                </FeatureCheckIcon>
                Setup in under 5 minutes
              </LeadCaptureFeature>
              <LeadCaptureFeature>
                <FeatureCheckIcon>
                  <CheckCircle size={14} />
                </FeatureCheckIcon>
                30-day money-back guarantee
              </LeadCaptureFeature>
            </LeadCaptureFeatures>
          </LeadCaptureContent>
          <LeadCaptureForm onSuccess={(lead) => {
            console.log('Lead captured:', lead);
            // Optional: Track in analytics
          }} />
        </LeadCaptureContainer>
      </LeadCaptureSection>

      <FeaturesSection id="features">
        <FeaturesContainer>
          <SectionTitle>Everything you need to delight customers</SectionTitle>
          <SectionSubtitle>
            From setup to analytics, we've got every aspect of customer engagement covered.
          </SectionSubtitle>
          <FeaturesGrid>
            {features.map((feature, index) => (
              <FeatureCard
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <FeatureIcon>
                  <feature.icon size={24} />
                </FeatureIcon>
                <FeatureTitle>{feature.title}</FeatureTitle>
                <FeatureDescription>{feature.description}</FeatureDescription>
              </FeatureCard>
            ))}
          </FeaturesGrid>
        </FeaturesContainer>
      </FeaturesSection>

      <CTASection>
        <CTAContainer>
          <CTATitle>Ready to transform your customer experience?</CTATitle>
          <CTASubtitle>
            Join thousands of businesses already using our AI assistants to provide better customer support.
          </CTASubtitle>
          <PrimaryButton to="/signup">
            Start Your Free Trial <ArrowRight size={18} />
          </PrimaryButton>
        </CTAContainer>
      </CTASection>
    </LandingContainer>
  );
};

export default LandingPage; 
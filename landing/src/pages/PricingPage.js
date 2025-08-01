import React from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { ArrowRight, Check, Bot, Zap, Users, BarChart, Shield, Headphones } from 'lucide-react';

const PageContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 100px 20px;
`;

const ContentWrapper = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`;

const Header = styled.div`
  text-align: center;
  color: white;
  margin-bottom: 60px;
`;

const Title = styled.h1`
  font-size: 48px;
  font-weight: 800;
  margin-bottom: 16px;
`;

const Subtitle = styled.p`
  font-size: 20px;
  opacity: 0.9;
  max-width: 600px;
  margin: 0 auto;
`;

const PricingGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 30px;
  margin-bottom: 60px;
`;

const PricingCard = styled.div`
  background: white;
  border-radius: 24px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  transition: transform 0.2s ease;
  position: relative;
  overflow: hidden;

  ${props => props.popular && `
    transform: scale(1.05);
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);

    &:before {
      content: 'Most Popular';
      position: absolute;
      top: 12px;
      right: -30px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 8px 40px;
      transform: rotate(45deg);
      font-size: 12px;
      font-weight: 600;
    }
  `}

  &:hover {
    transform: ${props => props.popular ? 'scale(1.07)' : 'scale(1.02)'};
  }
`;

const PlanName = styled.h2`
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 8px;
  color: #1a202c;
`;

const PlanDescription = styled.p`
  color: #6b7280;
  margin-bottom: 24px;
  font-size: 15px;
  line-height: 1.5;
`;

const Price = styled.div`
  margin-bottom: 24px;
`;

const Amount = styled.span`
  font-size: 48px;
  font-weight: 800;
  color: #1a202c;
`;

const Period = styled.span`
  color: #6b7280;
  font-size: 16px;
`;

const FeatureList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0 0 auto;
`;

const Feature = styled.li`
  display: flex;
  align-items: center;
  gap: 12px;
  color: #4a5568;
  font-size: 15px;
  margin-bottom: 16px;

  svg {
    color: #10b981;
    flex-shrink: 0;
  }
`;

const CTAButton = styled(Link)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  background: ${props => props.primary ? 
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 
    'white'};
  color: ${props => props.primary ? 'white' : '#667eea'};
  text-decoration: none;
  padding: 16px 24px;
  border-radius: 12px;
  font-weight: 600;
  margin-top: 32px;
  border: ${props => props.primary ? 'none' : '2px solid #667eea'};
  transition: transform 0.2s ease;

  &:hover {
    transform: translateY(-2px);
  }
`;

const EnterpriseSection = styled.div`
  background: rgba(255, 255, 255, 0.1);
  border-radius: 24px;
  padding: 60px 40px;
  text-align: center;
  color: white;
`;

const EnterpriseTitle = styled.h2`
  font-size: 36px;
  font-weight: 700;
  margin-bottom: 16px;
`;

const EnterpriseDescription = styled.p`
  font-size: 18px;
  opacity: 0.9;
  max-width: 600px;
  margin: 0 auto 32px;
`;

const ContactButton = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: white;
  color: #667eea;
  text-decoration: none;
  padding: 16px 32px;
  border-radius: 12px;
  font-weight: 600;
  transition: transform 0.2s ease;

  &:hover {
    transform: translateY(-2px);
  }
`;

const PricingPage = () => {
  const plans = [
    {
      name: "Starter",
      description: "Perfect for small businesses just getting started with AI assistance.",
      price: "19",
      features: [
        "1,000 AI conversations/month",
        "Basic widget customization",
        "Email support",
        "Basic analytics",
        "1 team member",
        "Standard response time"
      ]
    },
    {
      name: "Professional",
      description: "Ideal for growing businesses needing advanced features and support.",
      price: "49",
      popular: true,
      features: [
        "5,000 AI conversations/month",
        "Advanced widget customization",
        "Priority email & chat support",
        "Advanced analytics & reporting",
        "5 team members",
        "Custom AI training",
        "Knowledge base integration",
        "Faster response time"
      ]
    },
    {
      name: "Business",
      description: "For businesses requiring high volume and premium features.",
      price: "99",
      features: [
        "15,000 AI conversations/month",
        "Full widget customization",
        "24/7 priority support",
        "Custom analytics dashboard",
        "Unlimited team members",
        "Advanced AI training",
        "Full API access",
        "Multiple knowledge bases",
        "Fastest response time"
      ]
    }
  ];

  return (
    <PageContainer>
      <ContentWrapper>
        <Header>
          <Title>Simple, transparent pricing</Title>
          <Subtitle>
            Choose the perfect plan for your business. All plans include a 14-day free trial.
          </Subtitle>
        </Header>

        <PricingGrid>
          {plans.map((plan, index) => (
            <PricingCard key={index} popular={plan.popular}>
              <PlanName>{plan.name}</PlanName>
              <PlanDescription>{plan.description}</PlanDescription>
              <Price>
                <Amount>${plan.price}</Amount>
                <Period>/month</Period>
              </Price>
              <FeatureList>
                {plan.features.map((feature, featureIndex) => (
                  <Feature key={featureIndex}>
                    <Check size={20} />
                    {feature}
                  </Feature>
                ))}
              </FeatureList>
              <CTAButton 
                to="/signup" 
                primary={plan.popular}
              >
                Start Free Trial
                <ArrowRight size={18} />
              </CTAButton>
            </PricingCard>
          ))}
        </PricingGrid>

        <EnterpriseSection>
          <EnterpriseTitle>Enterprise Plan</EnterpriseTitle>
          <EnterpriseDescription>
            Need a custom solution? Our enterprise plan includes custom AI training,
            dedicated support, SLA guarantees, and unlimited conversations.
          </EnterpriseDescription>
          <ContactButton to="/contact">
            <Headphones size={20} />
            Contact Sales
          </ContactButton>
        </EnterpriseSection>
      </ContentWrapper>
    </PageContainer>
  );
};

export default PricingPage; 
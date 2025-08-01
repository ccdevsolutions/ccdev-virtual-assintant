import React from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { ArrowLeft } from 'lucide-react';

const PageContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
`;

const Card = styled.div`
  background: white;
  border-radius: 20px;
  padding: 40px;
  max-width: 600px;
  width: 100%;
  text-align: center;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
`;

const Title = styled.h1`
  font-size: 36px;
  font-weight: 700;
  color: #1a202c;
  margin-bottom: 16px;
`;

const Subtitle = styled.p`
  font-size: 18px;
  color: #6b7280;
  margin-bottom: 30px;
`;

const BackButton = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  text-decoration: none;
  padding: 12px 24px;
  border-radius: 10px;
  font-weight: 600;
  transition: transform 0.2s ease;

  &:hover {
    transform: translateY(-2px);
  }
`;

const AboutPage = () => {
  return (
    <PageContainer>
      <Card>
        <Title>About AssistantAI</Title>
        <Subtitle>
          We're building the future of customer engagement with intelligent AI assistants 
          that integrate seamlessly into any website. Our mission is to make powerful 
          AI accessible to businesses of all sizes.
        </Subtitle>
        <BackButton to="/">
          <ArrowLeft size={18} />
          Back to Home
        </BackButton>
      </Card>
    </PageContainer>
  );
};

export default AboutPage; 
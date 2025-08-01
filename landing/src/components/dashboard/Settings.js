import React from 'react';
import styled from 'styled-components';
import { Server, Key, Database, Globe } from 'lucide-react';

const Container = styled.div`
  max-width: 800px;
  margin: 0 auto;
`;

const Title = styled.h1`
  font-size: 24px;
  font-weight: 600;
  color: #212529;
  margin: 0 0 32px 0;
`;

const Card = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  margin-bottom: 24px;
`;

const CardHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
`;

const CardIcon = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: ${props => props.bgColor || '#e5e7eb'};
  color: ${props => props.color || '#6b7280'};
  display: flex;
  align-items: center;
  justify-content: center;
`;

const CardTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #1a202c;
  margin: 0;
`;

const CardDescription = styled.p`
  color: #6b7280;
  margin: 0;
  font-size: 14px;
`;

const SettingsGrid = styled.div`
  display: grid;
  gap: 16px;
`;

const SettingItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
`;

const SettingInfo = styled.div`
  flex: 1;
`;

const SettingLabel = styled.div`
  font-weight: 500;
  color: #1a202c;
  margin-bottom: 4px;
`;

const SettingValue = styled.div`
  font-size: 14px;
  color: #6b7280;
  font-family: ${props => props.mono ? 'monospace' : 'inherit'};
`;

const Status = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  font-size: 12px;
  font-weight: 500;
  border-radius: 4px;
  background: ${props => props.success ? '#d1fae5' : '#fee2e2'};
  color: ${props => props.success ? '#065f46' : '#991b1b'};

  &::before {
    content: '';
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
  }
`;

const InfoBox = styled.div`
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  border-radius: 8px;
  padding: 16px;
  margin-top: 16px;
`;

const InfoText = styled.p`
  margin: 0;
  color: #1e40af;
  font-size: 14px;
  line-height: 1.4;
`;

const LinkText = styled.a`
  color: #667eea;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`;

const Settings = () => {
  // Mock settings data - in a real app, this would come from an API
  const systemSettings = {
    nodeEnv: process.env.NODE_ENV || 'development',
    serverStatus: 'running',
    apiVersion: '2.0.0',
    geminiConfigured: !!process.env.REACT_APP_GEMINI_API_KEY,
    firebaseConfigured: false, // This would be determined by backend
    storageMode: 'mock'
  };

  return (
    <Container>
      <Title>System Settings</Title>

      <Card>
        <CardHeader>
          <CardIcon bgColor="#e0f2fe" color="#0277bd">
            <Server size={20} />
          </CardIcon>
          <div>
            <CardTitle>Server Status</CardTitle>
            <CardDescription>Current system status and configuration</CardDescription>
          </div>
        </CardHeader>

        <SettingsGrid>
          <SettingItem>
            <SettingInfo>
              <SettingLabel>Environment</SettingLabel>
              <SettingValue>{systemSettings.nodeEnv}</SettingValue>
            </SettingInfo>
            <Status success={systemSettings.nodeEnv === 'development'}>
              {systemSettings.nodeEnv}
            </Status>
          </SettingItem>

          <SettingItem>
            <SettingInfo>
              <SettingLabel>Server Status</SettingLabel>
              <SettingValue>Backend API connection</SettingValue>
            </SettingInfo>
            <Status success={true}>
              Connected
            </Status>
          </SettingItem>

          <SettingItem>
            <SettingInfo>
              <SettingLabel>API Version</SettingLabel>
              <SettingValue mono>{systemSettings.apiVersion}</SettingValue>
            </SettingInfo>
          </SettingItem>
        </SettingsGrid>
      </Card>

      <Card>
        <CardHeader>
          <CardIcon bgColor="#f0fdf4" color="#15803d">
            <Key size={20} />
          </CardIcon>
          <div>
            <CardTitle>AI Configuration</CardTitle>
            <CardDescription>Gemini API and AI service settings</CardDescription>
          </div>
        </CardHeader>

        <SettingsGrid>
          <SettingItem>
            <SettingInfo>
              <SettingLabel>Gemini API</SettingLabel>
              <SettingValue>Google Generative AI service</SettingValue>
            </SettingInfo>
            <Status success={systemSettings.geminiConfigured}>
              {systemSettings.geminiConfigured ? 'Configured' : 'Not Configured'}
            </Status>
          </SettingItem>

          <SettingItem>
            <SettingInfo>
              <SettingLabel>Default Model</SettingLabel>
              <SettingValue mono>gemini-1.5-flash</SettingValue>
            </SettingInfo>
          </SettingItem>
        </SettingsGrid>

        {!systemSettings.geminiConfigured && (
          <InfoBox>
            <InfoText>
              To enable AI functionality, configure the GEMINI_API_KEY environment variable in your backend. 
              Get your API key from{' '}
              <LinkText href="https://makersuite.google.com/app/apikey" target="_blank" rel="noopener noreferrer">
                Google AI Studio
              </LinkText>.
            </InfoText>
          </InfoBox>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardIcon bgColor="#fef3c7" color="#d97706">
            <Database size={20} />
          </CardIcon>
          <div>
            <CardTitle>Data Storage</CardTitle>
            <CardDescription>Database and data persistence configuration</CardDescription>
          </div>
        </CardHeader>

        <SettingsGrid>
          <SettingItem>
            <SettingInfo>
              <SettingLabel>Storage Mode</SettingLabel>
              <SettingValue>{systemSettings.firebaseConfigured ? 'Firebase Firestore' : 'Mock Data (In-Memory)'}</SettingValue>
            </SettingInfo>
            <Status success={systemSettings.firebaseConfigured}>
              {systemSettings.firebaseConfigured ? 'Production' : 'Development'}
            </Status>
          </SettingItem>

          <SettingItem>
            <SettingInfo>
              <SettingLabel>Firebase Configuration</SettingLabel>
              <SettingValue>Cloud Firestore for production data</SettingValue>
            </SettingInfo>
            <Status success={systemSettings.firebaseConfigured}>
              {systemSettings.firebaseConfigured ? 'Connected' : 'Not Configured'}
            </Status>
          </SettingItem>

          <SettingItem>
            <SettingInfo>
              <SettingLabel>User Authentication</SettingLabel>
              <SettingValue>JWT-based user authentication system</SettingValue>
            </SettingInfo>
            <Status success={true}>
              Active
            </Status>
          </SettingItem>
        </SettingsGrid>

        {!systemSettings.firebaseConfigured && (
          <InfoBox>
            <InfoText>
              Currently using in-memory mock data for development. To enable production data persistence, 
              configure Firebase Firestore by setting the FIREBASE_SERVICE_ACCOUNT_KEY environment variable 
              in your backend.
            </InfoText>
          </InfoBox>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardIcon bgColor="#fce7f3" color="#be185d">
            <Globe size={20} />
          </CardIcon>
          <div>
            <CardTitle>Widget Configuration</CardTitle>
            <CardDescription>Global widget settings and deployment</CardDescription>
          </div>
        </CardHeader>

        <SettingsGrid>
          <SettingItem>
            <SettingInfo>
              <SettingLabel>Widget Loader URL</SettingLabel>
              <SettingValue mono>{window.location.origin}/loader.js</SettingValue>
            </SettingInfo>
          </SettingItem>

          <SettingItem>
            <SettingInfo>
              <SettingLabel>Backend API URL</SettingLabel>
              <SettingValue mono>http://localhost:3001</SettingValue>
            </SettingInfo>
          </SettingItem>

          <SettingItem>
            <SettingInfo>
              <SettingLabel>CORS Configuration</SettingLabel>
              <SettingValue>Allow all origins for widget embedding</SettingValue>
            </SettingInfo>
            <Status success={true}>
              Enabled
            </Status>
          </SettingItem>

          <SettingItem>
            <SettingInfo>
              <SettingLabel>Cache Policy</SettingLabel>
              <SettingValue>Loader: 1 hour, Widget: 5 minutes</SettingValue>
            </SettingInfo>
          </SettingItem>

          <SettingItem>
            <SettingInfo>
              <SettingLabel>Rate Limiting</SettingLabel>
              <SettingValue>API requests limited for security</SettingValue>
            </SettingInfo>
            <Status success={true}>
              Active
            </Status>
          </SettingItem>
        </SettingsGrid>

        <InfoBox>
          <InfoText>
            For production deployment, ensure HTTPS is configured for secure widget delivery and consider 
            implementing additional security measures for the admin panel.
          </InfoText>
        </InfoBox>
      </Card>
    </Container>
  );
};

export default Settings; 
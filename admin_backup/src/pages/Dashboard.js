import React from 'react';
import styled from 'styled-components';
import { useClients } from '../context/ClientContext';
import { 
  Users, 
  MessageSquare, 
  TrendingUp, 
  Globe,
  Plus,
  ExternalLink
} from 'lucide-react';
import { Link } from 'react-router-dom';

const DashboardContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 24px;
  margin-bottom: 32px;
`;

const StatCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border: 1px solid #e9ecef;
`;

const StatHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
`;

const StatIcon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: ${props => props.bgColor || '#e9ecef'};
  color: ${props => props.color || '#495057'};
  display: flex;
  align-items: center;
  justify-content: center;
`;

const StatValue = styled.div`
  font-size: 32px;
  font-weight: 700;
  color: #212529;
  margin-bottom: 8px;
`;

const StatLabel = styled.div`
  font-size: 14px;
  color: #6c757d;
  font-weight: 500;
`;

const ContentGrid = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
  margin-bottom: 32px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const Card = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border: 1px solid #e9ecef;
`;

const CardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
`;

const CardTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #212529;
  margin: 0;
`;

const QuickActions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const ActionButton = styled(Link)`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  text-decoration: none;
  color: #495057;
  transition: all 0.2s;

  &:hover {
    background: #e9ecef;
    transform: translateY(-1px);
  }
`;

const ActionText = styled.div`
  flex: 1;
`;

const ActionTitle = styled.div`
  font-weight: 600;
  margin-bottom: 4px;
`;

const ActionDesc = styled.div`
  font-size: 14px;
  color: #6c757d;
`;

const ClientsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const ClientItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: between;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e9ecef;
`;

const ClientInfo = styled.div`
  flex: 1;
`;

const ClientName = styled.div`
  font-weight: 600;
  margin-bottom: 4px;
`;

const ClientStatus = styled.div`
  font-size: 14px;
  color: #6c757d;
`;

const ViewAllButton = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #007bff;
  text-decoration: none;
  font-weight: 500;
  padding: 8px 0;

  &:hover {
    text-decoration: underline;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 40px 20px;
  color: #6c757d;
`;

const Dashboard = () => {
  const { clients, loading } = useClients();

  const stats = {
    totalClients: clients.length,
    activeClients: clients.filter(client => client.status !== 'disabled').length,
    totalConversations: clients.reduce((acc, client) => acc + (client.conversationCount || 0), 0),
    avgResponseTime: '1.2s' // Mock data
  };

  const recentClients = clients.slice(0, 3);

  return (
    <DashboardContainer>
      <StatsGrid>
        <StatCard>
          <StatHeader>
            <StatIcon bgColor="#e3f2fd" color="#1976d2">
              <Users size={24} />
            </StatIcon>
          </StatHeader>
          <StatValue>{stats.totalClients}</StatValue>
          <StatLabel>Total Clients</StatLabel>
        </StatCard>

        <StatCard>
          <StatHeader>
            <StatIcon bgColor="#e8f5e8" color="#2e7d32">
              <Globe size={24} />
            </StatIcon>
          </StatHeader>
          <StatValue>{stats.activeClients}</StatValue>
          <StatLabel>Active Clients</StatLabel>
        </StatCard>

        <StatCard>
          <StatHeader>
            <StatIcon bgColor="#fff3e0" color="#f57c00">
              <MessageSquare size={24} />
            </StatIcon>
          </StatHeader>
          <StatValue>{stats.totalConversations}</StatValue>
          <StatLabel>Conversations</StatLabel>
        </StatCard>

        <StatCard>
          <StatHeader>
            <StatIcon bgColor="#fce4ec" color="#c2185b">
              <TrendingUp size={24} />
            </StatIcon>
          </StatHeader>
          <StatValue>{stats.avgResponseTime}</StatValue>
          <StatLabel>Avg Response Time</StatLabel>
        </StatCard>
      </StatsGrid>

      <ContentGrid>
        <Card>
          <CardHeader>
            <CardTitle>Recent Clients</CardTitle>
            <ViewAllButton to="/clients">
              View All <ExternalLink size={16} />
            </ViewAllButton>
          </CardHeader>
          
          {loading ? (
            <EmptyState>Loading clients...</EmptyState>
          ) : recentClients.length > 0 ? (
            <ClientsList>
              {recentClients.map((client) => (
                <ClientItem key={client.id}>
                  <ClientInfo>
                    <ClientName>{client.name}</ClientName>
                    <ClientStatus>
                      Created {new Date(client.createdAt).toLocaleDateString()}
                    </ClientStatus>
                  </ClientInfo>
                </ClientItem>
              ))}
            </ClientsList>
          ) : (
            <EmptyState>No clients created yet</EmptyState>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          
          <QuickActions>
            <ActionButton to="/clients/new">
              <Plus size={20} />
              <ActionText>
                <ActionTitle>Create New Client</ActionTitle>
                <ActionDesc>Set up a new virtual assistant</ActionDesc>
              </ActionText>
            </ActionButton>

            <ActionButton to="/clients">
              <Users size={20} />
              <ActionText>
                <ActionTitle>Manage Clients</ActionTitle>
                <ActionDesc>View and edit existing clients</ActionDesc>
              </ActionText>
            </ActionButton>

            <ActionButton to="/settings">
              <Globe size={20} />
              <ActionText>
                <ActionTitle>System Settings</ActionTitle>
                <ActionDesc>Configure global settings</ActionDesc>
              </ActionText>
            </ActionButton>
          </QuickActions>
        </Card>
      </ContentGrid>
    </DashboardContainer>
  );
};

export default Dashboard; 
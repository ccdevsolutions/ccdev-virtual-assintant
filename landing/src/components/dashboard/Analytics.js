import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  MessageCircle, 
  Users, 
  TrendingUp, 
  Clock,
  Star,
  Calendar,
  Activity
} from 'lucide-react';

const AnalyticsContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const Header = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
`;

const Title = styled.h2`
  font-size: 24px;
  font-weight: 700;
  color: #1a202c;
  margin-bottom: 8px;
`;

const Subtitle = styled.p`
  color: #6b7280;
  font-size: 16px;
`;

const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
`;

const MetricCard = styled(motion.div)`
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border-left: 4px solid ${props => props.color || '#667eea'};
`;

const MetricIcon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: ${props => props.color || '#667eea'}15;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.color || '#667eea'};
  margin-bottom: 16px;
`;

const MetricValue = styled.div`
  font-size: 32px;
  font-weight: 700;
  color: #1a202c;
  line-height: 1;
  margin-bottom: 8px;
`;

const MetricLabel = styled.div`
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 8px;
`;

const MetricChange = styled.div`
  font-size: 12px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 4px;
  color: ${props => props.positive ? '#059669' : '#dc2626'};
`;

const ChartsSection = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;

  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
`;

const ChartCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
`;

const ChartTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #1a202c;
  margin-bottom: 16px;
`;

const PlaceholderChart = styled.div`
  height: 300px;
  background: #f8fafc;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
  border: 2px dashed #d1d5db;
`;

const RecentActivity = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
`;

const ActivityItem = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #f3f4f6;

  &:last-child {
    border-bottom: none;
  }
`;

const ActivityIcon = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: ${props => props.color || '#667eea'}15;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.color || '#667eea'};
  flex-shrink: 0;
`;

const ActivityContent = styled.div`
  flex: 1;
`;

const ActivityText = styled.div`
  font-size: 14px;
  color: #374151;
  margin-bottom: 2px;
`;

const ActivityTime = styled.div`
  font-size: 12px;
  color: #9ca3af;
`;

const Analytics = () => {
  const [timeRange, setTimeRange] = useState('7d');
  const [metrics, setMetrics] = useState({
    totalConversations: 0,
    totalUsers: 0,
    avgSatisfaction: 0,
    avgResponseTime: 0
  });

  useEffect(() => {
    // Simulate loading analytics data
    setMetrics({
      totalConversations: 1247,
      totalUsers: 892,
      avgSatisfaction: 4.6,
      avgResponseTime: 1.2
    });
  }, [timeRange]);

  const metricCards = [
    {
      icon: MessageCircle,
      value: metrics.totalConversations.toLocaleString(),
      label: 'Total Conversations',
      change: '+12%',
      positive: true,
      color: '#667eea'
    },
    {
      icon: Users,
      value: metrics.totalUsers.toLocaleString(),
      label: 'Unique Users',
      change: '+8%',
      positive: true,
      color: '#059669'
    },
    {
      icon: Star,
      value: metrics.avgSatisfaction.toFixed(1),
      label: 'Avg. Satisfaction',
      change: '+0.3',
      positive: true,
      color: '#f59e0b'
    },
    {
      icon: Clock,
      value: `${metrics.avgResponseTime}s`,
      label: 'Avg. Response Time',
      change: '-0.2s',
      positive: true,
      color: '#8b5cf6'
    }
  ];

  const recentActivity = [
    {
      icon: MessageCircle,
      text: 'New conversation started on Support Bot 4',
      time: '2 minutes ago',
      color: '#667eea'
    },
    {
      icon: Users,
      text: 'New user signed up via Demo Widget',
      time: '15 minutes ago',
      color: '#059669'
    },
    {
      icon: TrendingUp,
      text: 'Demo Widget reached 100 conversations',
      time: '1 hour ago',
      color: '#f59e0b'
    },
    {
      icon: Activity,
      text: 'Test bot was updated',
      time: '2 hours ago',
      color: '#8b5cf6'
    },
    {
      icon: Star,
      text: 'Received 5-star rating on Support Bot 4',
      time: '3 hours ago',
      color: '#f59e0b'
    }
  ];

  return (
    <AnalyticsContainer>
      <Header>
        <Title>Analytics Dashboard</Title>
        <Subtitle>
          Track your AI assistants' performance and user engagement metrics.
        </Subtitle>
      </Header>

      <MetricsGrid>
        {metricCards.map((metric, index) => (
          <MetricCard
            key={index}
            color={metric.color}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <MetricIcon color={metric.color}>
              <metric.icon size={20} />
            </MetricIcon>
            <MetricValue>{metric.value}</MetricValue>
            <MetricLabel>{metric.label}</MetricLabel>
            <MetricChange positive={metric.positive}>
              <TrendingUp size={12} />
              {metric.change} from last week
            </MetricChange>
          </MetricCard>
        ))}
      </MetricsGrid>

      <ChartsSection>
        <ChartCard>
          <ChartTitle>Conversation Volume</ChartTitle>
          <PlaceholderChart>
            <div style={{ textAlign: 'center' }}>
              <BarChart3 size={48} style={{ marginBottom: '12px' }} />
              <div>Interactive charts coming soon</div>
              <div style={{ fontSize: '14px', color: '#9ca3af', marginTop: '8px' }}>
                Will show conversation trends, peak hours, and bot performance
              </div>
            </div>
          </PlaceholderChart>
        </ChartCard>

        <RecentActivity>
          <ChartTitle>Recent Activity</ChartTitle>
          {recentActivity.map((activity, index) => (
            <ActivityItem key={index}>
              <ActivityIcon color={activity.color}>
                <activity.icon size={14} />
              </ActivityIcon>
              <ActivityContent>
                <ActivityText>{activity.text}</ActivityText>
                <ActivityTime>{activity.time}</ActivityTime>
              </ActivityContent>
            </ActivityItem>
          ))}
        </RecentActivity>
      </ChartsSection>
    </AnalyticsContainer>
  );
};

export default Analytics; 
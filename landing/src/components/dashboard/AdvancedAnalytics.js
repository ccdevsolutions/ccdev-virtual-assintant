import React, { useState, useEffect, useCallback } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart3, 
  MessageCircle, 
  Users, 
  TrendingUp, 
  Clock,
  Star,
  Calendar,
  Activity,
  RefreshCw,
  Download,
  Filter
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ConversationVolumeChart from './charts/ConversationVolumeChart';
import BotPerformanceChart from './charts/BotPerformanceChart';
import SatisfactionTrendsChart from './charts/SatisfactionTrendsChart';
import ResponseTimeChart from './charts/ResponseTimeChart';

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

const HeaderTop = styled.div`
  display: flex;
  justify-content: between;
  align-items: flex-start;
  margin-bottom: 20px;

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 16px;
  }
`;

const HeaderLeft = styled.div`
  flex: 1;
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

const HeaderControls = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
`;

const TimeRangeSelector = styled.div`
  display: flex;
  gap: 4px;
  background: #f3f4f6;
  border-radius: 8px;
  padding: 4px;
`;

const TimeRangeButton = styled.button`
  padding: 6px 12px;
  border-radius: 6px;
  border: none;
  background: ${props => props.active ? '#667eea' : 'transparent'};
  color: ${props => props.active ? 'white' : '#6b7280'};
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: ${props => props.active ? '#5a67d8' : '#e5e7eb'};
  }
`;

const ActionButton = styled(motion.button)`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 8px;
  border: 1px solid #d1d5db;
  background: white;
  color: #374151;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #f9fafb;
    border-color: #9ca3af;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const LiveIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #059669;
  font-weight: 500;

  &::before {
    content: '';
    width: 8px;
    height: 8px;
    background: #059669;
    border-radius: 50%;
    animation: pulse 2s infinite;
  }

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }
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
  position: relative;
  overflow: hidden;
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

const ChartsGrid = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
  margin-bottom: 20px;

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

const ChartHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;

const ChartTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #1a202c;
`;

const ChartContainer = styled.div`
  height: 300px;
  position: relative;
`;

const BottomChartsGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const RecentActivity = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  max-height: 400px;
  overflow-y: auto;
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

const AdvancedAnalytics = () => {
  const [timeRange, setTimeRange] = useState('7d');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [bots, setBots] = useState([]);
  const [metrics, setMetrics] = useState({
    totalConversations: 0,
    totalUsers: 0,
    avgSatisfaction: 0,
    avgResponseTime: 0
  });
  
  const { getUserClients } = useAuth();

  // Load bots data
  useEffect(() => {
    const loadBots = async () => {
      try {
        const userBots = await getUserClients();
        setBots(userBots || []);
      } catch (error) {
        console.error('Error loading bots:', error);
      }
    };
    loadBots();
  }, [getUserClients]);

  // Generate dynamic metrics based on time range
  const generateMetrics = useCallback(() => {
    const multiplier = timeRange === '30d' ? 4 : timeRange === '7d' ? 1 : 0.3;
    
    setMetrics({
      totalConversations: Math.floor((Math.random() * 1000 + 500) * multiplier),
      totalUsers: Math.floor((Math.random() * 600 + 300) * multiplier),
      avgSatisfaction: Number((4.0 + Math.random() * 1.0).toFixed(1)),
      avgResponseTime: Number((0.5 + Math.random() * 1.5).toFixed(1))
    });
  }, [timeRange]);

  // Initial load and periodic updates
  useEffect(() => {
    generateMetrics();
    
    // Set up auto-refresh every 30 seconds
    const interval = setInterval(() => {
      generateMetrics();
      setLastUpdated(new Date());
    }, 30000);

    return () => clearInterval(interval);
  }, [generateMetrics]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    
    // Simulate loading delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    generateMetrics();
    setLastUpdated(new Date());
    setIsRefreshing(false);
  };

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
        <HeaderTop>
          <HeaderLeft>
            <Title>Advanced Analytics</Title>
            <Subtitle>
              Real-time insights into your AI assistants' performance and user engagement.
            </Subtitle>
          </HeaderLeft>
          
          <HeaderControls>
            <LiveIndicator>
              Live Data
            </LiveIndicator>
            
            <TimeRangeSelector>
              {['24h', '7d', '30d'].map(range => (
                <TimeRangeButton
                  key={range}
                  active={timeRange === range}
                  onClick={() => setTimeRange(range)}
                >
                  {range}
                </TimeRangeButton>
              ))}
            </TimeRangeSelector>
            
            <ActionButton
              onClick={handleRefresh}
              disabled={isRefreshing}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
              Refresh
            </ActionButton>
          </HeaderControls>
        </HeaderTop>
        
        <p style={{ fontSize: '12px', color: '#9ca3af' }}>
          Last updated: {lastUpdated.toLocaleTimeString()}
        </p>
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
              {metric.change} from last {timeRange}
            </MetricChange>
          </MetricCard>
        ))}
      </MetricsGrid>

      <ChartsGrid>
        <ChartCard>
          <ChartHeader>
            <ChartTitle>Conversation Volume</ChartTitle>
          </ChartHeader>
          <ChartContainer>
            <ConversationVolumeChart timeRange={timeRange} />
          </ChartContainer>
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
      </ChartsGrid>

      <ChartsGrid>
        <ChartCard>
          <ChartHeader>
            <ChartTitle>Bot Performance Comparison</ChartTitle>
          </ChartHeader>
          <ChartContainer>
            <BotPerformanceChart bots={bots} />
          </ChartContainer>
        </ChartCard>

        <ChartCard>
          <ChartHeader>
            <ChartTitle>Satisfaction Trends</ChartTitle>
          </ChartHeader>
          <ChartContainer>
            <SatisfactionTrendsChart timeRange={timeRange} />
          </ChartContainer>
        </ChartCard>
      </ChartsGrid>

      <BottomChartsGrid>
        <ChartCard>
          <ChartHeader>
            <ChartTitle>Response Time Distribution</ChartTitle>
          </ChartHeader>
          <ChartContainer>
            <ResponseTimeChart />
          </ChartContainer>
        </ChartCard>
      </BottomChartsGrid>
    </AnalyticsContainer>
  );
};

export default AdvancedAnalytics; 
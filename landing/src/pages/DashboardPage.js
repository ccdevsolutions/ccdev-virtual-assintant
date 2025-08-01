import React, { useState } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styled from 'styled-components';
import { LogOut, Plus, Bot, BarChart3, Settings as SettingsIcon, User } from 'lucide-react';
import BotList from '../components/dashboard/BotList';
import BotForm from '../components/dashboard/BotForm';
import Sidebar from '../components/dashboard/Sidebar';
import Settings from '../components/dashboard/Settings';
import Profile from '../components/dashboard/Profile';
import AdvancedAnalytics from '../components/dashboard/AdvancedAnalytics';
import LeadsManagement from '../components/dashboard/LeadsManagement';
import AppointmentsManagement from '../components/dashboard/AppointmentsManagement';
import FAQManagement from '../components/dashboard/FAQManagement';
import BookingAssistant from '../components/utilities/BookingAssistant';
import ProductRecommender from '../components/utilities/ProductRecommender';


const DashboardContainer = styled.div`
  min-height: 100vh;
  background: #f8fafc;
  display: flex;
`;

const MainContent = styled.main`
  flex: 1;
  margin-left: 250px;
  padding: 40px;
  max-width: none;
  width: calc(100% - 250px);
`;

const Welcome = styled.div`
  background: white;
  border-radius: 12px;
  padding: 32px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-bottom: 32px;
`;

const WelcomeTitle = styled.h1`
  font-size: 28px;
  font-weight: 700;
  color: #1a202c;
  margin-bottom: 8px;
`;

const WelcomeSubtitle = styled.p`
  color: #718096;
  font-size: 16px;
  margin-bottom: 24px;
`;

const QuickActions = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
`;

const ActionCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: transform 0.2s;

  &:hover {
    transform: translateY(-2px);
  }
`;

const ActionIcon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  margin-bottom: 16px;
`;

const ActionTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #1a202c;
  margin-bottom: 8px;
`;

const ActionDescription = styled.p`
  color: #718096;
  font-size: 14px;
  line-height: 1.5;
`;

const ComingSoon = styled.div`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 12px;
  padding: 32px;
  text-align: center;
`;

const ComingSoonTitle = styled.h2`
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 16px;
`;

const ComingSoonText = styled.p`
  font-size: 16px;
  opacity: 0.9;
  margin-bottom: 24px;
`;

const TempNote = styled.div`
  background: #fef3cd;
  border: 1px solid #f6e05e;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 24px;
  color: #744210;
`;

// Dashboard Home Component
const DashboardHome = ({ user, quickActions }) => (
  <>
    <Welcome>
      <WelcomeTitle>Welcome back, {user?.firstName}! 👋</WelcomeTitle>
      <WelcomeSubtitle>
        Manage your AI bots, view analytics, and customize your customer experience.
      </WelcomeSubtitle>
    </Welcome>

    <QuickActions>
      {quickActions.map((action, index) => (
        <ActionCard key={index} onClick={action.action}>
          <ActionIcon>
            <action.icon size={20} />
          </ActionIcon>
          <ActionTitle>{action.title}</ActionTitle>
          <ActionDescription>{action.description}</ActionDescription>
        </ActionCard>
      ))}
    </QuickActions>
  </>
);

const DashboardPage = () => {
  const { user, logout } = useAuth();
  const [editingBot, setEditingBot] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
  };

  // Get active section from URL
  const getActiveSection = () => {
    const path = location.pathname;
    if (path === '/dashboard' || path === '/dashboard/') return 'dashboard';
    if (path.includes('/bots/create') || path.includes('/bots/edit')) return 'bot-form';
    if (path.includes('/bots')) return 'bots';
    if (path.includes('/analytics')) return 'analytics';
    if (path.includes('/leads')) return 'leads';
    if (path.includes('/appointments')) return 'appointments';
    if (path.includes('/faqs')) return 'faqs';
    if (path.includes('/booking')) return 'booking';
    if (path.includes('/products')) return 'products';
    if (path.includes('/profile')) return 'profile';
    if (path.includes('/settings')) return 'settings';
    return 'dashboard';
  };

  const quickActions = [
    {
      icon: Plus,
      title: "Create New Bot",
      description: "Set up a new AI assistant for your website with custom configuration.",
      action: () => navigate('/dashboard/bots/create')
    },
    {
      icon: Bot,
      title: "Manage Bots",
      description: "View and edit your existing AI assistants and their settings.",
      action: () => navigate('/dashboard/bots')
    },
    {
      icon: BarChart3,
      title: "Analytics",
      description: "Track conversations, user satisfaction, and performance metrics.",
      action: () => navigate('/dashboard/analytics')
    },
    {
      icon: SettingsIcon,
      title: "Account Settings",
      description: "Update your profile, billing information, and preferences.",
      action: () => navigate('/dashboard/settings')
    }
  ];

  return (
    <DashboardContainer>
      <Sidebar
        activeSection={getActiveSection()}
        user={user}
        onLogout={handleLogout}
      />
      
      <MainContent>
        <Routes>
          {/* Main Dashboard */}
          <Route path="/" element={<DashboardHome user={user} quickActions={quickActions} />} />
          
          {/* Bot Management */}
          <Route path="/bots" element={
            <BotList 
              onCreateBot={() => navigate('/dashboard/bots/create')}
              onEditBot={(bot) => {
                setEditingBot(bot);
                navigate(`/dashboard/bots/edit/${bot.id}`);
              }}
            />
          } />
          <Route path="/bots/create" element={
            <BotForm
              bot={null}
              onSave={() => navigate('/dashboard/bots')}
              onBack={() => navigate('/dashboard/bots')}
            />
          } />
          <Route path="/bots/edit/:id" element={
            <BotForm
              bot={editingBot}
              onSave={() => navigate('/dashboard/bots')}
              onBack={() => navigate('/dashboard/bots')}
            />
          } />
          
          {/* Analytics */}
          <Route path="/analytics" element={<AdvancedAnalytics />} />
          
          {/* Lead Management */}
          <Route path="/leads" element={<LeadsManagement />} />
          <Route path="/appointments" element={<AppointmentsManagement />} />
          
          {/* Content Management */}
          <Route path="/faqs" element={<FAQManagement />} />
          
          {/* AI Utilities */}
          <Route path="/booking" element={<BookingAssistant />} />
          <Route path="/products" element={<ProductRecommender />} />
          
          {/* Account */}
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
          
          {/* Catch-all redirect to main dashboard */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </MainContent>
    </DashboardContainer>
  );
};

export default DashboardPage; 
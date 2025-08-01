import React from 'react';
import { useLocation, NavLink } from 'react-router-dom';
import styled from 'styled-components';
import { 
  LayoutDashboard, 
  Bot, 
  Settings, 
  BarChart3,
  Plus,
  User,
  MessageSquare,
  Users,
  HelpCircle,
  Calendar,
  Sparkles
} from 'lucide-react';

const SidebarContainer = styled.nav`
  width: 250px;
  background: #2c3e50;
  color: white;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  position: fixed;
  left: 0;
  top: 0;
  z-index: 100;
`;

const Logo = styled.div`
  padding: 24px;
  border-bottom: 1px solid #34495e;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const LogoIcon = styled.div`
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const LogoText = styled.h2`
  font-size: 18px;
  font-weight: 600;
  margin: 0;
`;

const Navigation = styled.div`
  flex: 1;
  padding: 24px 0;
`;

const NavSection = styled.div`
  margin-bottom: 32px;
`;

const SectionTitle = styled.h3`
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  color: #95a5a6;
  margin: 0 24px 12px;
  letter-spacing: 0.5px;
`;

const NavList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
`;

const NavItem = styled.li`
  margin: 4px 0;
`;

const NavLinkStyled = styled(NavLink)`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 24px;
  color: #bdc3c7;
  background: transparent;
  border-right: 3px solid transparent;
  width: 100%;
  text-align: left;
  cursor: pointer;
  transition: all 0.2s;
  text-decoration: none;

  &:hover {
    background: #34495e;
    color: #fff;
  }

  &.active {
    color: #fff;
    background: #34495e;
    border-right: 3px solid #667eea;
    
    svg {
      opacity: 1;
    }
  }

  svg {
    opacity: 0.7;
  }
`;

const LogoutButton = styled.button`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 24px;
  color: #bdc3c7;
  background: transparent;
  border: none;
  border-right: 3px solid transparent;
  width: 100%;
  text-align: left;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #34495e;
    color: #fff;
  }

  svg {
    opacity: 0.7;
  }
`;

const NavText = styled.span`
  font-size: 14px;
  font-weight: 500;
`;

const UserSection = styled.div`
  padding: 16px 24px;
  border-top: 1px solid #34495e;
  border-bottom: 1px solid #34495e;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const UserAvatar = styled.div`
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
`;

const UserInfo = styled.div`
  flex: 1;
`;

const UserName = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: #fff;
`;

const UserRole = styled.div`
  font-size: 12px;
  color: #95a5a6;
  text-transform: capitalize;
`;

const Footer = styled.div`
  padding: 24px;
  border-top: 1px solid #34495e;
  text-align: center;
`;

const FooterText = styled.p`
  font-size: 12px;
  color: #95a5a6;
  margin: 0;
`;

const Sidebar = ({ activeSection, user, onLogout }) => {
  const navigationItems = [
    {
      section: 'dashboard',
      title: 'Main',
      items: [
        { id: 'dashboard', path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' }
      ]
    },
    {
      section: 'bots',
      title: 'AI Assistants',
      items: [
        { id: 'bots', path: '/dashboard/bots', icon: Bot, label: 'All Bots' },
        { id: 'create-bot', path: '/dashboard/bots/create', icon: Plus, label: 'Create Bot' }
      ]
    },
    {
      section: 'analytics',
      title: 'Analytics',
      items: [
        { id: 'analytics', path: '/dashboard/analytics', icon: BarChart3, label: 'Analytics' }
      ]
    },
    {
      section: 'leads',
      title: 'Lead Management',
      items: [
        { id: 'leads', path: '/dashboard/leads', icon: Users, label: 'All Leads' },
        { id: 'appointments', path: '/dashboard/appointments', icon: Calendar, label: 'Appointments' }
      ]
    },
    {
      section: 'content',
      title: 'Content Management',
      items: [
        { id: 'faqs', path: '/dashboard/faqs', icon: HelpCircle, label: 'FAQ Management' }
      ]
    },
    {
      section: 'utilities',
      title: 'AI Utilities',
      items: [
        { id: 'booking', path: '/dashboard/booking', icon: Calendar, label: 'Booking Assistant' },
        { id: 'products', path: '/dashboard/products', icon: Sparkles, label: 'Product Recommender' }
      ]
    },

    {
      section: 'settings',
      title: 'Account',
      items: [
        { id: 'profile', path: '/dashboard/profile', icon: User, label: 'Profile' },
        { id: 'settings', path: '/dashboard/settings', icon: Settings, label: 'Settings' }
      ]
    }
  ];

  return (
    <SidebarContainer>
      <Logo>
        <LogoIcon>
          <MessageSquare size={20} />
        </LogoIcon>
        <LogoText>AssistantAI</LogoText>
      </Logo>

      <UserSection>
        <UserAvatar>
          <User size={18} />
        </UserAvatar>
        <UserInfo>
          <UserName>{user?.firstName} {user?.lastName}</UserName>
          <UserRole>{user?.role || 'User'}</UserRole>
        </UserInfo>
      </UserSection>

      <Navigation>
        {navigationItems.map((section) => (
          <NavSection key={section.section}>
            <SectionTitle>{section.title}</SectionTitle>
            <NavList>
              {section.items.map((item) => (
                <NavItem key={item.id}>
                  <NavLinkStyled
                    to={item.path}
                    className={({ isActive }) => isActive ? 'active' : ''}
                  >
                    <item.icon size={20} />
                    <NavText>{item.label}</NavText>
                  </NavLinkStyled>
                </NavItem>
              ))}
            </NavList>
          </NavSection>
        ))}

        <NavSection>
          <SectionTitle>Session</SectionTitle>
          <NavList>
            <NavItem>
              <LogoutButton onClick={onLogout}>
                <Settings size={20} />
                <NavText>Logout</NavText>
              </LogoutButton>
            </NavItem>
          </NavList>
        </NavSection>
      </Navigation>

      <Footer>
        <FooterText>AssistantAI v2.0</FooterText>
      </Footer>
    </SidebarContainer>
  );
};

export default Sidebar; 
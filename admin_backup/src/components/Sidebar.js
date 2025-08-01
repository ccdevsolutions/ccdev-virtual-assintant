import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { 
  LayoutDashboard, 
  Users, 
  Settings, 
  MessageSquare,
  Plus
} from 'lucide-react';

const SidebarContainer = styled.nav`
  width: 250px;
  background: #2c3e50;
  color: white;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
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
  background: #3498db;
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

const NavLink = styled(Link).withConfig({
  shouldForwardProp: (prop) => prop !== 'active'
})`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 24px;
  color: ${props => props.active ? '#fff' : '#bdc3c7'};
  text-decoration: none;
  transition: all 0.2s;
  background: ${props => props.active ? '#34495e' : 'transparent'};
  border-right: ${props => props.active ? '3px solid #3498db' : '3px solid transparent'};

  &:hover {
    background: #34495e;
    color: #fff;
  }

  svg {
    opacity: ${props => props.active ? '1' : '0.7'};
  }
`;

const NavText = styled.span`
  font-size: 14px;
  font-weight: 500;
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

const Sidebar = () => {
  const location = useLocation();

  const isActive = (path) => {
    if (path === '/' || path === '') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <SidebarContainer>
      <Logo>
        <LogoIcon>
          <MessageSquare size={20} />
        </LogoIcon>
        <LogoText>VA Admin</LogoText>
      </Logo>

      <Navigation>
        <NavSection>
          <SectionTitle>Main</SectionTitle>
          <NavList>
            <NavItem>
              <NavLink to="/" active={isActive('/') && !isActive('/clients') && !isActive('/settings')}>
                <LayoutDashboard size={20} />
                <NavText>Dashboard</NavText>
              </NavLink>
            </NavItem>
          </NavList>
        </NavSection>

        <NavSection>
          <SectionTitle>Clients</SectionTitle>
          <NavList>
            <NavItem>
              <NavLink to="/clients" active={isActive('/clients')}>
                <Users size={20} />
                <NavText>All Clients</NavText>
              </NavLink>
            </NavItem>
            <NavItem>
              <NavLink to="/clients/new" active={location.pathname === '/clients/new'}>
                <Plus size={20} />
                <NavText>Create Client</NavText>
              </NavLink>
            </NavItem>
          </NavList>
        </NavSection>

        <NavSection>
          <SectionTitle>System</SectionTitle>
          <NavList>
            <NavItem>
              <NavLink to="/settings" active={isActive('/settings')}>
                <Settings size={20} />
                <NavText>Settings</NavText>
              </NavLink>
            </NavItem>
          </NavList>
        </NavSection>
      </Navigation>

      <Footer>
        <FooterText>Virtual Assistant v1.0</FooterText>
      </Footer>
    </SidebarContainer>
  );
};

export default Sidebar; 
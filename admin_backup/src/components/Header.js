import React from 'react';
import styled from 'styled-components';
import { useLocation } from 'react-router-dom';
import { Settings, User } from 'lucide-react';

const HeaderContainer = styled.header`
  background: white;
  border-bottom: 1px solid #e9ecef;
  padding: 0 24px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
`;

const PageTitle = styled.h1`
  font-size: 24px;
  font-weight: 600;
  color: #343a40;
  margin: 0;
`;

const UserSection = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const UserProfile = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 8px;
  background: #f8f9fa;
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background: #e9ecef;
  }
`;

const UserName = styled.span`
  font-size: 14px;
  font-weight: 500;
  color: #495057;
`;

const getPageTitle = (pathname) => {
  switch (pathname) {
    case '/':
      return 'Dashboard';
    case '/clients':
      return 'Clients';
    case '/clients/new':
      return 'Create Client';
    case '/settings':
      return 'Settings';
    default:
      if (pathname.includes('/clients/') && pathname.includes('/edit')) {
        return 'Edit Client';
      }
      return 'Virtual Assistant Admin';
  }
};

const Header = () => {
  const location = useLocation();
  const pageTitle = getPageTitle(location.pathname);

  return (
    <HeaderContainer>
      <PageTitle>{pageTitle}</PageTitle>
      
      <UserSection>
        <UserProfile>
          <User size={20} />
          <UserName>Admin</UserName>
        </UserProfile>
      </UserSection>
    </HeaderContainer>
  );
};

export default Header; 
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import styled from 'styled-components';
import { ClientProvider } from './context/ClientContext';

// Components
import Header from './components/Header';
import Sidebar from './components/Sidebar';

// Pages
import Dashboard from './pages/Dashboard';
import ClientList from './pages/ClientList';
import ClientEdit from './pages/ClientEdit';
import ClientCreate from './pages/ClientCreate';
import Settings from './pages/Settings';

const AppContainer = styled.div`
  display: flex;
  min-height: 100vh;
  background-color: #f8f9fa;
`;

const MainContent = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
`;

const ContentWrapper = styled.div`
  flex: 1;
  padding: 24px;
  overflow-y: auto;
`;

function App() {
  return (
    <ClientProvider>
      <AppContainer>
        <Sidebar />
        <MainContent>
          <Header />
          <ContentWrapper>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/clients" element={<ClientList />} />
              <Route path="/clients/new" element={<ClientCreate />} />
              <Route path="/clients/:clientId/edit" element={<ClientEdit />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<Dashboard />} />
            </Routes>
          </ContentWrapper>
        </MainContent>
      </AppContainer>
    </ClientProvider>
  );
}

export default App; 
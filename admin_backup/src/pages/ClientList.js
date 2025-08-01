import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useClients } from '../context/ClientContext';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  Copy,
  Search,
  MoreVertical
} from 'lucide-react';
import toast from 'react-hot-toast';

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
`;

const Title = styled.h1`
  font-size: 24px;
  font-weight: 600;
  color: #212529;
  margin: 0;
`;

const CreateButton = styled(Link)`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: #007bff;
  color: white;
  text-decoration: none;
  border-radius: 8px;
  font-weight: 500;
  transition: background-color 0.2s;

  &:hover {
    background: #0056b3;
  }
`;

const SearchBar = styled.div`
  position: relative;
  margin-bottom: 24px;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 12px 16px 12px 44px;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  font-size: 14px;
  background: white;

  &:focus {
    outline: none;
    border-color: #007bff;
    box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.1);
  }
`;

const SearchIcon = styled.div`
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  color: #6c757d;
`;

const ClientGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 24px;
`;

const ClientCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border: 1px solid #e9ecef;
  position: relative;
  transition: all 0.2s;

  &:hover {
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
    transform: translateY(-2px);
  }
`;

const CardHeader = styled.div`
  display: flex;
  align-items: start;
  justify-content: space-between;
  margin-bottom: 16px;
`;

const ClientInfo = styled.div`
  flex: 1;
`;

const ClientName = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #212529;
  margin: 0 0 8px 0;
`;

const ClientId = styled.div`
  font-size: 12px;
  color: #6c757d;
  font-family: monospace;
  margin-bottom: 8px;
`;

const ClientStatus = styled.span`
  display: inline-block;
  padding: 4px 8px;
  font-size: 12px;
  font-weight: 500;
  border-radius: 4px;
  background: ${props => props.active ? '#d4edda' : '#f8d7da'};
  color: ${props => props.active ? '#155724' : '#721c24'};
`;

const MenuButton = styled.button`
  padding: 8px;
  background: none;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  color: #6c757d;
  transition: all 0.2s;

  &:hover {
    background: #f8f9fa;
    color: #495057;
  }
`;

const ClientGreeting = styled.p`
  color: #6c757d;
  font-size: 14px;
  margin: 12px 0;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const ClientMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  margin: 16px 0;
  font-size: 12px;
  color: #6c757d;
`;

const ColorDot = styled.div`
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: ${props => props.color || '#007bff'};
  display: inline-block;
  margin-right: 4px;
`;

const Actions = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #e9ecef;
`;

const ActionButton = styled.button`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border: 1px solid #e9ecef;
  background: white;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
  color: #495057;

  &:hover {
    background: #f8f9fa;
  }

  &.edit {
    color: #007bff;
    border-color: #007bff;

    &:hover {
      background: #e7f3ff;
    }
  }

  &.delete {
    color: #dc3545;
    border-color: #dc3545;

    &:hover {
      background: #f8d7da;
    }
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 20px;
  grid-column: 1 / -1;
`;

const EmptyStateIcon = styled.div`
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.3;
`;

const EmptyStateText = styled.p`
  color: #6c757d;
  margin-bottom: 20px;
`;

const ClientList = () => {
  const navigate = useNavigate();
  const { clients, loading, deleteClient, generateEmbedCode } = useClients();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredClients = clients.filter(client =>
    client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (clientId, clientName) => {
    if (window.confirm(`Are you sure you want to delete "${clientName}"? This action cannot be undone.`)) {
      try {
        await deleteClient(clientId);
      } catch (error) {
        console.error('Error deleting client:', error);
      }
    }
  };

  const handleCopyEmbedCode = (clientId) => {
    const embedCode = generateEmbedCode(clientId);
    navigator.clipboard.writeText(embedCode);
    toast.success('Embed code copied to clipboard!');
  };

  if (loading) {
    return (
      <Container>
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          Loading clients...
        </div>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>Clients ({clients.length})</Title>
        <CreateButton to="/clients/new">
          <Plus size={16} />
          Create Client
        </CreateButton>
      </Header>

      <SearchBar>
        <SearchIcon>
          <Search size={20} />
        </SearchIcon>
        <SearchInput
          type="text"
          placeholder="Search clients..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </SearchBar>

      <ClientGrid>
        {filteredClients.length === 0 ? (
          <EmptyState>
            <EmptyStateIcon>🤖</EmptyStateIcon>
            <EmptyStateText>
              {searchTerm ? 'No clients match your search.' : 'No clients created yet.'}
            </EmptyStateText>
            {!searchTerm && (
              <CreateButton to="/clients/new">
                <Plus size={16} />
                Create Your First Client
              </CreateButton>
            )}
          </EmptyState>
        ) : (
          filteredClients.map((client) => (
            <ClientCard key={client.id}>
              <CardHeader>
                <ClientInfo>
                  <ClientName>{client.name}</ClientName>
                  <ClientId>ID: {client.id}</ClientId>
                  <ClientStatus active={client.status !== 'disabled'}>
                    {client.status === 'disabled' ? 'Inactive' : 'Active'}
                  </ClientStatus>
                </ClientInfo>
                <MenuButton>
                  <MoreVertical size={16} />
                </MenuButton>
              </CardHeader>

              <ClientGreeting>{client.greeting}</ClientGreeting>

              <ClientMeta>
                <div>
                  <ColorDot color={client.primaryColor} />
                  {client.primaryColor}
                </div>
                <div>Position: {client.position}</div>
              </ClientMeta>

              <Actions>
                <ActionButton
                  className="edit"
                  onClick={() => navigate(`/clients/${client.id}/edit`)}
                >
                  <Edit size={14} />
                  Edit
                </ActionButton>
                
                <ActionButton onClick={() => handleCopyEmbedCode(client.id)}>
                  <Copy size={14} />
                  Copy Code
                </ActionButton>

                <ActionButton
                  className="delete"
                  onClick={() => handleDelete(client.id, client.name)}
                >
                  <Trash2 size={14} />
                  Delete
                </ActionButton>
              </Actions>
            </ClientCard>
          ))
        )}
      </ClientGrid>
    </Container>
  );
};

export default ClientList; 
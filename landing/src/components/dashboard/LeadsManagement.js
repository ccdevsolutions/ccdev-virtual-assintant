import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { 
  Users, 
  Search, 
  Filter, 
  Download, 
  Eye, 
  Edit, 
  Trash2, 
  Calendar,
  Mail,
  Phone,
  Briefcase,
  ExternalLink,
  RefreshCw,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import leadService from '../../services/leadService';
import toast from 'react-hot-toast';
import LeadDetailsModal from './LeadDetailsModal';

const Container = styled.div`
  padding: 32px;
  max-width: 1400px;
  margin: 0 auto;
`;

const Header = styled.div`
  display: flex;
  justify-content: between;
  align-items: center;
  margin-bottom: 32px;
  flex-wrap: wrap;
  gap: 16px;
`;

const Title = styled.h1`
  font-size: 28px;
  font-weight: 700;
  color: #1a202c;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
`;

const Button = styled(motion.button)`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;

  ${props => props.variant === 'primary' ? `
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    &:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3); }
  ` : props.variant === 'secondary' ? `
    background: white;
    color: #374151;
    border: 1px solid #d1d5db;
    &:hover { background: #f9fafb; }
  ` : `
    background: #10b981;
    color: white;
    &:hover { background: #059669; transform: translateY(-1px); }
  `}

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
`;

const StatCard = styled(motion.div)`
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  border-left: 4px solid ${props => props.color || '#667eea'};
`;

const StatValue = styled.div`
  font-size: 32px;
  font-weight: 700;
  color: #1a202c;
  margin-bottom: 4px;
`;

const StatLabel = styled.div`
  font-size: 14px;
  color: #6b7280;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const FiltersContainer = styled.div`
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  margin-bottom: 24px;
`;

const FiltersGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  align-items: end;
`;

const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const FilterLabel = styled.label`
  font-size: 12px;
  font-weight: 500;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const FilterInput = styled.input`
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const FilterSelect = styled.select`
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  background: white;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const TableContainer = styled.div`
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  overflow: hidden;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const TableHeader = styled.thead`
  background: #f8f9fa;
`;

const TableRow = styled.tr`
  border-bottom: 1px solid #e5e7eb;
  
  &:hover {
    background: #f9fafb;
  }
`;

const TableCell = styled.td`
  padding: 16px;
  font-size: 14px;
  color: #374151;
`;

const TableHeaderCell = styled.th`
  padding: 16px;
  text-align: left;
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  
  ${props => {
    switch (props.status) {
      case 'new':
        return `background: #dbeafe; color: #1e40af;`;
      case 'contacted':
        return `background: #fef3c7; color: #92400e;`;
      case 'qualified':
        return `background: #d1fae5; color: #065f46;`;
      case 'converted':
        return `background: #dcfce7; color: #166534;`;
      case 'lost':
        return `background: #fee2e2; color: #991b1b;`;
      default:
        return `background: #f3f4f6; color: #374151;`;
    }
  }}
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 8px;
`;

const ActionButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
  
  ${props => props.variant === 'view' ? `
    background: #e0e7ff;
    color: #3730a3;
    &:hover { background: #c7d2fe; }
  ` : props.variant === 'edit' ? `
    background: #fef3c7;
    color: #92400e;
    &:hover { background: #fde68a; }
  ` : `
    background: #fee2e2;
    color: #991b1b;
    &:hover { background: #fecaca; }
  `}
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: #6b7280;
`;

const EmptyIcon = styled.div`
  width: 80px;
  height: 80px;
  background: #f3f4f6;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
  color: #9ca3af;
`;

const LoadingState = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #6b7280;
`;

const LeadsManagement = () => {
  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    source: '',
    serviceInterest: '',
    startDate: '',
    endDate: ''
  });
  const [selectedLeadId, setSelectedLeadId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { user } = useAuth();

  useEffect(() => {
    loadLeads();
    loadStats();
  }, []);

  useEffect(() => {
    const delayedFilter = setTimeout(() => {
      loadLeads();
    }, 500);

    return () => clearTimeout(delayedFilter);
  }, [filters]);

  const loadLeads = async () => {
    try {
      setLoading(true);
      const response = await leadService.getLeads(filters);
      setLeads(response.leads || []);
    } catch (error) {
      console.error('Error loading leads:', error);
      toast.error('Failed to load leads');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await leadService.getLeadStats();
      setStats(response.stats || {});
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleExportCSV = async () => {
    try {
      const blob = await leadService.exportLeadsCSV(filters);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `leads-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Leads exported successfully!');
    } catch (error) {
      console.error('Error exporting leads:', error);
      toast.error('Failed to export leads');
    }
  };

  const handleDeleteLead = async (leadId) => {
    if (!window.confirm('Are you sure you want to delete this lead?')) {
      return;
    }

    try {
      await leadService.deleteLead(leadId);
      setLeads(leads.filter(lead => lead.id !== leadId));
      toast.success('Lead deleted successfully');
      loadStats(); // Refresh stats
    } catch (error) {
      console.error('Error deleting lead:', error);
      toast.error('Failed to delete lead');
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleViewLead = (leadId) => {
    setSelectedLeadId(leadId);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedLeadId(null);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'new':
        return <Clock size={12} />;
      case 'contacted':
        return <Mail size={12} />;
      case 'qualified':
        return <TrendingUp size={12} />;
      case 'converted':
        return <CheckCircle size={12} />;
      case 'lost':
        return <AlertTriangle size={12} />;
      default:
        return <Clock size={12} />;
    }
  };

  const formatDate = (dateInput) => {
    if (!dateInput) return 'N/A';
    
    let date;
    
    // Handle different date formats
    if (typeof dateInput === 'string') {
      date = new Date(dateInput);
    } else if (dateInput instanceof Date) {
      date = dateInput;
    } else if (dateInput.seconds) {
      // Firestore timestamp format
      date = new Date(dateInput.seconds * 1000);
    } else if (dateInput._seconds) {
      // Alternative Firestore timestamp format
      date = new Date(dateInput._seconds * 1000);
    } else {
      // Try to parse as-is
      date = new Date(dateInput);
    }
    
    // Check if the date is valid
    if (isNaN(date.getTime())) {
      return 'Invalid Date';
    }
    
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <Container>
      <Header>
        <Title>
          <Users size={28} />
          Leads Management
        </Title>
        <HeaderActions>
          <Button variant="secondary" onClick={loadLeads}>
            <RefreshCw size={16} />
            Refresh
          </Button>
          <Button onClick={handleExportCSV}>
            <Download size={16} />
            Export CSV
          </Button>
        </HeaderActions>
      </Header>

      <StatsGrid>
        <StatCard color="#667eea">
          <StatValue>{stats.total || 0}</StatValue>
          <StatLabel>
            <Users size={16} />
            Total Leads
          </StatLabel>
        </StatCard>
        
        <StatCard color="#10b981">
          <StatValue>{stats.new || 0}</StatValue>
          <StatLabel>
            <Clock size={16} />
            New Leads
          </StatLabel>
        </StatCard>
        
        <StatCard color="#f59e0b">
          <StatValue>{stats.contacted || 0}</StatValue>
          <StatLabel>
            <Mail size={16} />
            Contacted
          </StatLabel>
        </StatCard>
        
        <StatCard color="#059669">
          <StatValue>{stats.converted || 0}</StatValue>
          <StatLabel>
            <CheckCircle size={16} />
            Converted
          </StatLabel>
        </StatCard>
      </StatsGrid>

      <FiltersContainer>
        <FiltersGrid>
          <FilterGroup>
            <FilterLabel>Search</FilterLabel>
            <FilterInput
              type="text"
              placeholder="Search by name or email..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />
          </FilterGroup>

          <FilterGroup>
            <FilterLabel>Status</FilterLabel>
            <FilterSelect
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="qualified">Qualified</option>
              <option value="converted">Converted</option>
              <option value="lost">Lost</option>
            </FilterSelect>
          </FilterGroup>

          <FilterGroup>
            <FilterLabel>Source</FilterLabel>
            <FilterSelect
              value={filters.source}
              onChange={(e) => handleFilterChange('source', e.target.value)}
            >
              <option value="">All Sources</option>
              <option value="website_form">Website Form</option>
              <option value="widget">Widget</option>
              <option value="landing_page">Landing Page</option>
            </FilterSelect>
          </FilterGroup>

          <FilterGroup>
            <FilterLabel>Service Interest</FilterLabel>
            <FilterSelect
              value={filters.serviceInterest}
              onChange={(e) => handleFilterChange('serviceInterest', e.target.value)}
            >
              <option value="">All Services</option>
              <option value="ai-chatbot">AI Chatbot</option>
              <option value="customer-support">Customer Support</option>
              <option value="lead-generation">Lead Generation</option>
              <option value="e-commerce">E-commerce</option>
              <option value="appointment-booking">Appointment Booking</option>
              <option value="faq-automation">FAQ Automation</option>
              <option value="custom-solution">Custom Solution</option>
              <option value="consultation">Consultation</option>
            </FilterSelect>
          </FilterGroup>

          <FilterGroup>
            <FilterLabel>Start Date</FilterLabel>
            <FilterInput
              type="date"
              value={filters.startDate}
              onChange={(e) => handleFilterChange('startDate', e.target.value)}
            />
          </FilterGroup>

          <FilterGroup>
            <FilterLabel>End Date</FilterLabel>
            <FilterInput
              type="date"
              value={filters.endDate}
              onChange={(e) => handleFilterChange('endDate', e.target.value)}
            />
          </FilterGroup>
        </FiltersGrid>
      </FiltersContainer>

      <TableContainer>
        {loading ? (
          <LoadingState>
            <RefreshCw size={24} className="animate-spin" />
            <span style={{ marginLeft: '12px' }}>Loading leads...</span>
          </LoadingState>
        ) : leads.length === 0 ? (
          <EmptyState>
            <EmptyIcon>
              <Users size={32} />
            </EmptyIcon>
            <h3>No leads found</h3>
            <p>No leads match your current filters. Try adjusting your search criteria.</p>
          </EmptyState>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHeaderCell>Name</TableHeaderCell>
                <TableHeaderCell>Contact</TableHeaderCell>
                <TableHeaderCell>Service Interest</TableHeaderCell>
                <TableHeaderCell>Bot/Source</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell>Created</TableHeaderCell>
                <TableHeaderCell>Actions</TableHeaderCell>
              </TableRow>
            </TableHeader>
            <tbody>
              {leads.map((lead) => (
                <TableRow key={lead.id}>
                  <TableCell>
                    <strong>{lead.name}</strong>
                  </TableCell>
                  <TableCell>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Mail size={12} />
                        {lead.email}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Phone size={12} />
                        {lead.phone}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Briefcase size={12} />
                      {lead.serviceInterest?.replace('-', ' ') || 'N/A'}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      {lead.botName ? (
                        <>
                          <div style={{ fontWeight: '600', color: '#667eea', fontSize: '14px' }}>
                            🤖 {lead.botName}
                          </div>
                          <div style={{ fontSize: '12px', color: '#6b7280' }}>
                            {lead.botInfo?.botOwner ? `by ${lead.botInfo.botOwner}` : 'Bot Capture'}
                          </div>
                        </>
                      ) : (
                        <div style={{ fontSize: '14px', color: '#6b7280' }}>
                          📝 {lead.capturedBy || lead.source || 'Direct Form'}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={lead.status}>
                      {getStatusIcon(lead.status)}
                      {lead.status || 'new'}
                    </StatusBadge>
                  </TableCell>
                  <TableCell>{formatDate(lead.createdAt)}</TableCell>
                  <TableCell>
                    <ActionButtons>
                      <ActionButton 
                        variant="view" 
                        title="View Details & Conversation History"
                        onClick={() => handleViewLead(lead.id)}
                      >
                        <Eye size={14} />
                      </ActionButton>
                      <ActionButton variant="edit" title="Edit Lead">
                        <Edit size={14} />
                      </ActionButton>
                      <ActionButton 
                        variant="delete" 
                        title="Delete Lead"
                        onClick={() => handleDeleteLead(lead.id)}
                      >
                        <Trash2 size={14} />
                      </ActionButton>
                    </ActionButtons>
                  </TableCell>
                </TableRow>
              ))}
            </tbody>
          </Table>
        )}
      </TableContainer>

      <LeadDetailsModal
        leadId={selectedLeadId}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </Container>
  );
};

export default LeadsManagement;
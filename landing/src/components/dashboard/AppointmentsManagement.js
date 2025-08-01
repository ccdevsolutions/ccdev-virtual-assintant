import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { Calendar, Clock, User, Phone, Video, MapPin, Filter, Download, Eye, X, CheckCircle, AlertCircle, Calendar as CalendarIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
`;

const Header = styled.div`
  display: flex;
  justify-content: between;
  align-items: center;
  margin-bottom: 30px;
  flex-wrap: wrap;
  gap: 20px;
`;

const Title = styled.h1`
  color: #1f2937;
  font-size: 28px;
  font-weight: bold;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
`;

const StatCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
`;

const StatValue = styled.div`
  font-size: 32px;
  font-weight: bold;
  color: #1f2937;
  margin-bottom: 8px;
`;

const StatLabel = styled.div`
  color: #6b7280;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const FilterSection = styled.div`
  background: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
`;

const FilterRow = styled.div`
  display: flex;
  gap: 20px;
  align-items: center;
  flex-wrap: wrap;
`;

const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const FilterLabel = styled.label`
  font-size: 14px;
  font-weight: 500;
  color: #374151;
`;

const FilterSelect = styled.select`
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  background: white;
  color: #374151;
  min-width: 120px;
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const FilterInput = styled.input`
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  color: #374151;
  background: white;
  min-width: 120px;
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const ClearFiltersButton = styled.button`
  padding: 8px 16px;
  background: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s;
  
  &:hover {
    background: #e5e7eb;
  }
`;

const ExportButton = styled.button`
  padding: 10px 20px;
  background: #10b981;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s;
  
  &:hover {
    background: #059669;
  }
`;

const TableContainer = styled.div`
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const TableHeader = styled.thead`
  background: #f9fafb;
`;

const TableRow = styled.tr`
  &:nth-child(even) {
    background: #f9fafb;
  }
  
  &:hover {
    background: #f3f4f6;
  }
`;

const TableHeaderCell = styled.th`
  padding: 16px 12px;
  text-align: left;
  font-weight: 600;
  color: #374151;
  font-size: 14px;
  border-bottom: 1px solid #e5e7eb;
`;

const TableCell = styled.td`
  padding: 16px 12px;
  border-bottom: 1px solid #e5e7eb;
  font-size: 14px;
  color: #6b7280;
  vertical-align: top;
`;

const CustomerInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const CustomerName = styled.div`
  font-weight: 600;
  color: #1f2937;
`;

const CustomerContact = styled.div`
  font-size: 12px;
  color: #6b7280;
`;

const DateTimeInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const AppointmentDate = styled.div`
  font-weight: 500;
  color: #1f2937;
  display: flex;
  align-items: center;
  gap: 6px;
`;

const AppointmentTime = styled.div`
  font-size: 12px;
  color: #6b7280;
  display: flex;
  align-items: center;
  gap: 6px;
`;

const BotInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const BotName = styled.div`
  font-weight: 500;
  color: #1f2937;
  display: flex;
  align-items: center;
  gap: 6px;
`;

const BotOwner = styled.div`
  font-size: 12px;
  color: #6b7280;
`;

const StatusBadge = styled.span`
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  text-transform: capitalize;
  
  ${props => {
    switch(props.status) {
      case 'scheduled':
        return 'background: #dcfce7; color: #166534;';
      case 'completed':
        return 'background: #dbeafe; color: #1d4ed8;';
      case 'cancelled':
        return 'background: #fee2e2; color: #dc2626;';
      case 'pending':
        return 'background: #fef3c7; color: #d97706;';
      case 'no-show':
        return 'background: #f3f4f6; color: #374151;';
      default:
        return 'background: #f3f4f6; color: #374151;';
    }
  }}
`;

const MeetingTypeIcon = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #6b7280;
  text-transform: capitalize;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 8px;
`;

const ActionButton = styled.button`
  padding: 6px 8px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  
  ${props => {
    switch(props.variant) {
      case 'view':
        return 'background: #dbeafe; color: #1d4ed8; &:hover { background: #bfdbfe; }';
      case 'cancel':
        return 'background: #fee2e2; color: #dc2626; &:hover { background: #fecaca; }';
      case 'complete':
        return 'background: #dcfce7; color: #166534; &:hover { background: #bbf7d0; }';
      default:
        return 'background: #f3f4f6; color: #374151; &:hover { background: #e5e7eb; }';
    }
  }}
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: #6b7280;
`;

const EmptyIcon = styled.div`
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.5;
`;

const EmptyText = styled.div`
  font-size: 18px;
  font-weight: 500;
  margin-bottom: 8px;
`;

const EmptySubtext = styled.div`
  font-size: 14px;
`;

const ResultsInfo = styled.div`
  padding: 16px;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
  font-size: 14px;
  color: #6b7280;
`;

const LoadingState = styled.div`
  text-align: center;
  padding: 40px 20px;
  color: #6b7280;
`;

const AppointmentsManagement = () => {
  const { makeAuthenticatedRequest, user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    meetingType: '',
    startDate: '',
    endDate: '',
    search: ''
  });

  // Load appointments and stats
  const loadAppointments = async () => {
    try {
      setLoading(true);
      
      // Build query parameters
      const queryParams = new URLSearchParams();
      Object.keys(filters).forEach(key => {
        if (filters[key]) {
          queryParams.append(key, filters[key]);
        }
      });

      const [appointmentsResponse, statsResponse] = await Promise.all([
        makeAuthenticatedRequest(`/api/appointments?${queryParams}`),
        makeAuthenticatedRequest('/api/appointments/stats')
      ]);

      if (appointmentsResponse.data.success) {
        let appointmentsList = appointmentsResponse.data.appointments || [];
        
        // Apply search filter on frontend (for name/email search)
        if (filters.search) {
          const searchTerm = filters.search.toLowerCase();
          appointmentsList = appointmentsList.filter(apt => 
            apt.customerName?.toLowerCase().includes(searchTerm) ||
            apt.customerEmail?.toLowerCase().includes(searchTerm) ||
            apt.botName?.toLowerCase().includes(searchTerm)
          );
        }
        
        setAppointments(appointmentsList);
      }

      if (statsResponse.data.success) {
        setStats(statsResponse.data.stats);
      }
    } catch (error) {
      console.error('Error loading appointments:', error);
      toast.error('Failed to load appointments');
      setAppointments([]);
      setStats(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, [filters]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      status: '',
      meetingType: '',
      startDate: '',
      endDate: '',
      search: ''
    });
  };

  const updateAppointmentStatus = async (appointmentId, status) => {
    try {
      await makeAuthenticatedRequest(`/api/appointments/${appointmentId}`, {
        method: 'PUT',
        data: { status }
      });
      
      toast.success(`Appointment ${status} successfully`);
      loadAppointments();
    } catch (error) {
      console.error('Error updating appointment:', error);
      toast.error('Failed to update appointment');
    }
  };

  const exportAppointments = async () => {
    try {
      // This would be implemented similar to leads export
      toast.success('Export feature coming soon!');
    } catch (error) {
      console.error('Error exporting appointments:', error);
      toast.error('Failed to export appointments');
    }
  };

  const formatDate = (dateInput) => {
    if (!dateInput) return 'Not set';
    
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
      console.warn('Invalid date received:', dateInput);
      return 'Invalid Date';
    }
    
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    if (!timeString) return 'Not set';
    return timeString;
  };

  const getMeetingTypeIcon = (type) => {
    switch(type) {
      case 'video': return <Video size={14} />;
      case 'phone': return <Phone size={14} />;
      case 'in-person': return <MapPin size={14} />;
      default: return <Phone size={14} />;
    }
  };

  if (loading) {
    return (
      <Container>
        <LoadingState>
          <CalendarIcon size={48} style={{ opacity: 0.3, marginBottom: '16px' }} />
          <div>Loading appointments...</div>
        </LoadingState>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>
          <Calendar size={32} />
          Appointments Management
        </Title>
        <ExportButton onClick={exportAppointments}>
          <Download size={16} />
          Export Appointments
        </ExportButton>
      </Header>

      {/* Statistics */}
      {stats && (
        <StatsGrid>
          <StatCard>
            <StatValue>{stats.total}</StatValue>
            <StatLabel>
              <Calendar size={16} />
              Total Appointments
            </StatLabel>
          </StatCard>
          <StatCard>
            <StatValue>{stats.scheduled}</StatValue>
            <StatLabel>
              <CheckCircle size={16} />
              Scheduled
            </StatLabel>
          </StatCard>
          <StatCard>
            <StatValue>{stats.upcomingThisWeek}</StatValue>
            <StatLabel>
              <Clock size={16} />
              This Week
            </StatLabel>
          </StatCard>
          <StatCard>
            <StatValue>{stats.upcomingToday}</StatValue>
            <StatLabel>
              <AlertCircle size={16} />
              Today
            </StatLabel>
          </StatCard>
        </StatsGrid>
      )}

      {/* Filters */}
      <FilterSection>
        <FilterRow>
          <FilterGroup>
            <FilterLabel>Status</FilterLabel>
            <FilterSelect
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="scheduled">Scheduled</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
              <option value="pending">Pending</option>
              <option value="no-show">No Show</option>
            </FilterSelect>
          </FilterGroup>

          <FilterGroup>
            <FilterLabel>Meeting Type</FilterLabel>
            <FilterSelect
              value={filters.meetingType}
              onChange={(e) => handleFilterChange('meetingType', e.target.value)}
            >
              <option value="">All Types</option>
              <option value="phone">Phone</option>
              <option value="video">Video</option>
              <option value="in-person">In Person</option>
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

          <FilterGroup>
            <FilterLabel>Search</FilterLabel>
            <FilterInput
              type="text"
              placeholder="Name, email, bot..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />
          </FilterGroup>

          <FilterGroup>
            <FilterLabel>&nbsp;</FilterLabel>
            <ClearFiltersButton onClick={clearFilters}>
              <X size={14} />
              Clear
            </ClearFiltersButton>
          </FilterGroup>
        </FilterRow>
      </FilterSection>

      {/* Appointments Table */}
      <TableContainer>
        {appointments.length > 0 && (
          <ResultsInfo>
            Showing {appointments.length} appointment{appointments.length !== 1 ? 's' : ''}
          </ResultsInfo>
        )}

        {appointments.length === 0 ? (
          <EmptyState>
            <EmptyIcon>📅</EmptyIcon>
            <EmptyText>No appointments found</EmptyText>
            <EmptySubtext>
              {Object.values(filters).some(filter => filter) 
                ? 'Try adjusting your filters or search terms'
                : 'When customers book appointments through your bots, they will appear here'
              }
            </EmptySubtext>
          </EmptyState>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHeaderCell>Customer</TableHeaderCell>
                <TableHeaderCell>Date & Time</TableHeaderCell>
                <TableHeaderCell>Bot/Source</TableHeaderCell>
                <TableHeaderCell>Meeting Type</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell>Created</TableHeaderCell>
                <TableHeaderCell>Actions</TableHeaderCell>
              </TableRow>
            </TableHeader>
            <tbody>
              {appointments.map((appointment) => (
                <TableRow key={appointment.id}>
                  <TableCell>
                    <CustomerInfo>
                      <CustomerName>{appointment.customerName || 'Unknown'}</CustomerName>
                      <CustomerContact>{appointment.customerEmail}</CustomerContact>
                      {appointment.customerPhone && (
                        <CustomerContact>{appointment.customerPhone}</CustomerContact>
                      )}
                    </CustomerInfo>
                  </TableCell>
                  
                  <TableCell>
                    <DateTimeInfo>
                      <AppointmentDate>
                        <Calendar size={14} />
                        {formatDate(appointment.appointmentDate)}
                      </AppointmentDate>
                      <AppointmentTime>
                        <Clock size={14} />
                        {formatTime(appointment.appointmentTime)} ({appointment.duration || 30} min)
                      </AppointmentTime>
                    </DateTimeInfo>
                  </TableCell>

                  <TableCell>
                    <BotInfo>
                      {appointment.botName ? (
                        <>
                          <BotName>
                            🤖 {appointment.botName}
                          </BotName>
                          {appointment.botInfo?.botOwner && (
                            <BotOwner>Owner: {appointment.botInfo.botOwner}</BotOwner>
                          )}
                        </>
                      ) : (
                        <BotName>📝 Direct Booking</BotName>
                      )}
                    </BotInfo>
                  </TableCell>

                  <TableCell>
                    <MeetingTypeIcon>
                      {getMeetingTypeIcon(appointment.meetingType)}
                      {appointment.meetingType || 'phone'}
                    </MeetingTypeIcon>
                  </TableCell>

                  <TableCell>
                    <StatusBadge status={appointment.status}>
                      {appointment.status || 'scheduled'}
                    </StatusBadge>
                  </TableCell>

                  <TableCell>
                    {(() => {
                      console.log('Appointment data:', {
                        createdAt: appointment.createdAt,
                        timestamp: appointment.timestamp,
                        createdAtType: typeof appointment.createdAt,
                        timestampType: typeof appointment.timestamp
                      });
                      // Use createdAt if available, otherwise fall back to timestamp
                      const dateToFormat = appointment.createdAt || appointment.timestamp;
                      return formatDate(dateToFormat);
                    })()}
                  </TableCell>

                  <TableCell>
                    <ActionButtons>
                      <ActionButton 
                        variant="view"
                        title="View details"
                        onClick={() => toast.success('View details coming soon!')}
                      >
                        <Eye size={14} />
                      </ActionButton>
                      
                      {appointment.status === 'scheduled' && (
                        <>
                          <ActionButton
                            variant="complete"
                            title="Mark as completed"
                            onClick={() => updateAppointmentStatus(appointment.id, 'completed')}
                          >
                            <CheckCircle size={14} />
                          </ActionButton>
                          
                          <ActionButton
                            variant="cancel"
                            title="Cancel appointment"
                            onClick={() => updateAppointmentStatus(appointment.id, 'cancelled')}
                          >
                            <X size={14} />
                          </ActionButton>
                        </>
                      )}
                    </ActionButtons>
                  </TableCell>
                </TableRow>
              ))}
            </tbody>
          </Table>
        )}
      </TableContainer>
    </Container>
  );
};

export default AppointmentsManagement;
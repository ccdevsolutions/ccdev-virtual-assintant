import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { 
  Calendar,
  Clock,
  User,
  Mail,
  Phone,
  Check,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Send,
  MapPin,
  Video,
  Users,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Container = styled.div`
  max-width: 800px;
  margin: 0 auto;
  padding: 32px;
`;

const Header = styled.div`
  text-align: center;
  margin-bottom: 40px;
`;

const Title = styled.h1`
  font-size: 32px;
  font-weight: 700;
  color: #1a202c;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
`;

const Subtitle = styled.p`
  font-size: 18px;
  color: #6b7280;
  line-height: 1.6;
`;

const BookingSteps = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  margin-bottom: 40px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const StepCard = styled(motion.div)`
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  text-align: center;
  border: 2px solid ${props => props.active ? '#667eea' : '#e5e7eb'};
  position: relative;

  ${props => props.completed && `
    border-color: #10b981;
    background: linear-gradient(135deg, #ecfdf5 0%, #f0fdf4 100%);
  `}
`;

const StepNumber = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: ${props => props.completed ? '#10b981' : props.active ? '#667eea' : '#e5e7eb'};
  color: ${props => props.completed || props.active ? 'white' : '#6b7280'};
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  margin: 0 auto 16px;
  font-size: 18px;
`;

const StepTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: #1a202c;
  margin-bottom: 8px;
`;

const StepDescription = styled.p`
  font-size: 14px;
  color: #6b7280;
  line-height: 1.5;
`;

const BookingContainer = styled(motion.div)`
  background: white;
  border-radius: 16px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  overflow: hidden;
`;

const BookingSection = styled.div`
  padding: 32px;
  border-bottom: ${props => props.noBorder ? 'none' : '1px solid #e5e7eb'};
`;

const SectionTitle = styled.h2`
  font-size: 20px;
  font-weight: 600;
  color: #1a202c;
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const CalendarContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 32px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const CalendarHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
`;

const MonthYear = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #1a202c;
`;

const NavButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background: #f3f4f6;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #e5e7eb;
    color: #374151;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const CalendarGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;
  margin-bottom: 24px;
`;

const DayHeader = styled.div`
  text-align: center;
  font-size: 12px;
  font-weight: 500;
  color: #6b7280;
  padding: 8px 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const DayCell = styled.button`
  aspect-ratio: 1;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  background: ${props => {
    if (props.selected) return '#667eea';
    if (props.available) return 'white';
    return '#f3f4f6';
  }};
  color: ${props => {
    if (props.selected) return 'white';
    if (props.available) return '#1a202c';
    return '#9ca3af';
  }};
  border: 1px solid ${props => {
    if (props.selected) return '#667eea';
    if (props.available) return '#e5e7eb';
    return 'transparent';
  }};

  &:hover:not(:disabled) {
    background: ${props => props.selected ? '#5a67d8' : '#f8fafc'};
    border-color: #667eea;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.3;
  }
`;

const TimeSlotsContainer = styled.div``;

const TimeSlotGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 12px;
`;

const TimeSlot = styled.button`
  padding: 12px 16px;
  border: 1px solid ${props => props.selected ? '#667eea' : '#e5e7eb'};
  border-radius: 8px;
  background: ${props => props.selected ? '#667eea' : 'white'};
  color: ${props => props.selected ? 'white' : '#374151'};
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover:not(:disabled) {
    border-color: #667eea;
    background: ${props => props.selected ? '#5a67d8' : '#f8fafc'};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    background: #f3f4f6;
  }
`;

const ContactForm = styled.div`
  display: grid;
  gap: 20px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const FormLabel = styled.label`
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const FormInput = styled.input`
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.2s;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }

  &.error {
    border-color: #ef4444;
  }
`;

const FormSelect = styled.select`
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  background: white;
  transition: all 0.2s;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const FormTextarea = styled.textarea`
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  min-height: 80px;
  resize: vertical;
  font-family: inherit;
  transition: all 0.2s;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const BookingActions = styled.div`
  display: flex;
  gap: 16px;
  justify-content: flex-end;
  margin-top: 24px;
`;

const Button = styled(motion.button)`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;

  ${props => props.variant === 'primary' ? `
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    &:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3); }
  ` : `
    background: white;
    color: #374151;
    border: 1px solid #d1d5db;
    &:hover { background: #f9fafb; }
  `}

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

const ConfirmationCard = styled(motion.div)`
  text-align: center;
  padding: 40px 20px;
`;

const ConfirmationIcon = styled.div`
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 24px;
  color: white;
`;

const ConfirmationTitle = styled.h3`
  font-size: 24px;
  font-weight: 700;
  color: #1a202c;
  margin-bottom: 12px;
`;

const ConfirmationText = styled.p`
  font-size: 16px;
  color: #6b7280;
  line-height: 1.6;
  margin-bottom: 24px;
`;

const BookingDetails = styled.div`
  background: #f8fafc;
  border-radius: 12px;
  padding: 24px;
  text-align: left;
  margin: 24px 0;
`;

const DetailRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
  font-size: 14px;
  color: #374151;

  &:last-child {
    margin-bottom: 0;
  }
`;

const DetailIcon = styled.div`
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #667eea;
`;

const MEETING_TYPES = [
  { value: 'consultation', label: 'Strategy Consultation', duration: 30 },
  { value: 'demo', label: 'Product Demo', duration: 45 },
  { value: 'onboarding', label: 'Onboarding Session', duration: 60 },
  { value: 'support', label: 'Technical Support', duration: 30 },
  { value: 'custom', label: 'Custom Meeting', duration: 60 }
];

const BookingAssistant = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    meetingType: 'consultation',
    notes: ''
  });

  const { user, makeAuthenticatedRequest } = useAuth();

  // Generate available dates (next 30 days, excluding weekends)
  const generateAvailableDates = () => {
    const dates = [];
    const today = new Date();
    
    for (let i = 1; i <= 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      // Skip weekends
      if (date.getDay() !== 0 && date.getDay() !== 6) {
        dates.push(date);
      }
    }
    
    return dates;
  };

  // Generate time slots for selected date
  const generateTimeSlots = (date) => {
    const slots = [];
    const startHour = 9; // 9 AM
    const endHour = 17; // 5 PM
    
    for (let hour = startHour; hour < endHour; hour++) {
      for (let minute of [0, 30]) {
        const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        const timeDate = new Date(date);
        timeDate.setHours(hour, minute, 0, 0);
        
        // Skip past times for today
        if (timeDate > new Date()) {
          slots.push(time);
        }
      }
    }
    
    return slots;
  };

  const availableDates = generateAvailableDates();
  const timeSlots = selectedDate ? generateTimeSlots(selectedDate) : [];

  const handleDateSelect = (date) => {
    setSelectedDate(date);
    setSelectedTime(null);
    setCurrentStep(2);
  };

  const handleTimeSelect = (time) => {
    setSelectedTime(time);
    setCurrentStep(3);
  };

  const handleBookingSubmit = async () => {
    if (!formData.name || !formData.email || !selectedDate || !selectedTime) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);

      const selectedMeetingType = MEETING_TYPES.find(type => type.value === formData.meetingType);

      // Prepare data for the appointment API
      const appointmentData = {
        customerName: formData.name,
        customerEmail: formData.email,
        customerPhone: formData.phone || '',
        appointmentDate: selectedDate.toISOString().split('T')[0], // YYYY-MM-DD format
        appointmentTime: selectedTime, // HH:MM format
        duration: selectedMeetingType.duration,
        meetingType: 'video', // Default to video for booking assistant
        notes: formData.notes || '',
        botId: null, // Direct booking, not via bot
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
      };

      // Call the actual appointment API with authentication
      const result = await makeAuthenticatedRequest('/api/appointments', {
        method: 'POST',
        data: appointmentData
      });
      
      // Create booking data for UI display
      const bookingData = {
        ...formData,
        date: selectedDate.toISOString().split('T')[0],
        time: selectedTime,
        meetingType: selectedMeetingType,
        id: result.appointment.id,
        status: 'confirmed',
        createdAt: result.appointment.timestamp
      };

      setBooking(bookingData);
      setCurrentStep(4);
      toast.success('Appointment booked successfully!');

    } catch (error) {
      console.error('Error creating appointment:', error);
      toast.error(error.message || 'Failed to create appointment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderCalendar = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const days = [];
    const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    // Day headers
    dayHeaders.forEach(day => {
      days.push(<DayHeader key={day}>{day}</DayHeader>);
    });
    
    // Empty cells for first week
    for (let i = 0; i < firstDay; i++) {
      days.push(<DayCell key={`empty-${i}`} disabled />);
    }
    
    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const isAvailable = availableDates.some(availableDate => 
        availableDate.toDateString() === date.toDateString()
      );
      const isSelected = selectedDate && selectedDate.toDateString() === date.toDateString();
      
      days.push(
        <DayCell
          key={day}
          available={isAvailable}
          selected={isSelected}
          disabled={!isAvailable}
          onClick={() => isAvailable && handleDateSelect(date)}
        >
          {day}
        </DayCell>
      );
    }
    
    return days;
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const steps = [
    { number: 1, title: 'Select Date', description: 'Choose your preferred date' },
    { number: 2, title: 'Pick Time', description: 'Select an available time slot' },
    { number: 3, title: 'Your Details', description: 'Provide contact information' }
  ];

  return (
    <Container>
      <Header>
        <Title>
          <Calendar size={32} />
          Book Your Consultation
        </Title>
        <Subtitle>
          Schedule a personalized consultation to discuss your AI assistant needs
        </Subtitle>
      </Header>

      <BookingSteps>
        {steps.map((step) => (
          <StepCard
            key={step.number}
            active={currentStep === step.number}
            completed={currentStep > step.number}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: step.number * 0.1 }}
          >
            <StepNumber
              active={currentStep === step.number}
              completed={currentStep > step.number}
            >
              {currentStep > step.number ? <Check size={20} /> : step.number}
            </StepNumber>
            <StepTitle>{step.title}</StepTitle>
            <StepDescription>{step.description}</StepDescription>
          </StepCard>
        ))}
      </BookingSteps>

      <BookingContainer
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {currentStep === 1 && (
          <BookingSection>
            <SectionTitle>
              <Calendar size={20} />
              Select Your Preferred Date
            </SectionTitle>
            
            <CalendarContainer>
              <div>
                <CalendarHeader>
                  <NavButton
                    onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() - 1)))}
                    disabled={currentMonth.getMonth() === new Date().getMonth()}
                  >
                    <ChevronLeft size={20} />
                  </NavButton>
                  
                  <MonthYear>
                    {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </MonthYear>
                  
                  <NavButton
                    onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() + 1)))}
                  >
                    <ChevronRight size={20} />
                  </NavButton>
                </CalendarHeader>
                
                <CalendarGrid>
                  {renderCalendar()}
                </CalendarGrid>
              </div>
              
              <div>
                <h4 style={{ marginBottom: '16px', color: '#374151' }}>Available Dates</h4>
                <div style={{ fontSize: '14px', color: '#6b7280', lineHeight: '1.6' }}>
                  <p>• Consultations are available Monday through Friday</p>
                  <p>• Sessions run from 9:00 AM to 5:00 PM EST</p>
                  <p>• All times are displayed in your local timezone</p>
                  <p>• You'll receive a confirmation email after booking</p>
                </div>
              </div>
            </CalendarContainer>
          </BookingSection>
        )}

        {currentStep === 2 && selectedDate && (
          <BookingSection>
            <SectionTitle>
              <Clock size={20} />
              Available Times for {formatDate(selectedDate)}
            </SectionTitle>
            
            <TimeSlotsContainer>
              <TimeSlotGrid>
                {timeSlots.map((time) => (
                  <TimeSlot
                    key={time}
                    selected={selectedTime === time}
                    onClick={() => handleTimeSelect(time)}
                  >
                    {time}
                  </TimeSlot>
                ))}
              </TimeSlotGrid>
              
              {timeSlots.length === 0 && (
                <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
                  <AlertCircle size={24} style={{ marginBottom: '12px' }} />
                  <p>No available time slots for this date. Please select another date.</p>
                </div>
              )}
            </TimeSlotsContainer>
          </BookingSection>
        )}

        {currentStep === 3 && selectedDate && selectedTime && (
          <BookingSection noBorder>
            <SectionTitle>
              <User size={20} />
              Contact Information
            </SectionTitle>
            
            <ContactForm>
              <FormGroup>
                <FormLabel>
                  <User size={16} />
                  Full Name *
                </FormLabel>
                <FormInput
                  type="text"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </FormGroup>

              <FormGroup>
                <FormLabel>
                  <Mail size={16} />
                  Email Address *
                </FormLabel>
                <FormInput
                  type="email"
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </FormGroup>

              <FormGroup>
                <FormLabel>
                  <Phone size={16} />
                  Phone Number
                </FormLabel>
                <FormInput
                  type="tel"
                  placeholder="Enter your phone number"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </FormGroup>

              <FormGroup>
                <FormLabel>
                  <MessageSquare size={16} />
                  Meeting Type
                </FormLabel>
                <FormSelect
                  value={formData.meetingType}
                  onChange={(e) => setFormData({ ...formData, meetingType: e.target.value })}
                >
                  {MEETING_TYPES.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label} ({type.duration} min)
                    </option>
                  ))}
                </FormSelect>
              </FormGroup>

              <FormGroup>
                <FormLabel>
                  <MessageSquare size={16} />
                  Additional Notes
                </FormLabel>
                <FormTextarea
                  placeholder="Tell us about your specific needs or questions..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </FormGroup>
            </ContactForm>

            <BookingActions>
              <Button onClick={() => setCurrentStep(2)}>
                Back
              </Button>
              <Button 
                variant="primary" 
                onClick={handleBookingSubmit}
                disabled={loading || !formData.name || !formData.email}
              >
                {loading ? (
                  <>
                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                    Booking...
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    Confirm Booking
                  </>
                )}
              </Button>
            </BookingActions>
          </BookingSection>
        )}

        {currentStep === 4 && booking && (
          <BookingSection noBorder>
            <ConfirmationCard>
              <ConfirmationIcon>
                <Check size={40} />
              </ConfirmationIcon>
              <ConfirmationTitle>Booking Confirmed!</ConfirmationTitle>
              <ConfirmationText>
                Thank you for scheduling your consultation. We've sent a confirmation email with meeting details and a calendar invite.
              </ConfirmationText>
              
              <BookingDetails>
                <DetailRow>
                  <DetailIcon><Calendar size={20} /></DetailIcon>
                  <span>{formatDate(selectedDate)} at {selectedTime}</span>
                </DetailRow>
                <DetailRow>
                  <DetailIcon><Users size={20} /></DetailIcon>
                  <span>{booking.meetingType.label} ({booking.meetingType.duration} minutes)</span>
                </DetailRow>
                <DetailRow>
                  <DetailIcon><User size={20} /></DetailIcon>
                  <span>{booking.name}</span>
                </DetailRow>
                <DetailRow>
                  <DetailIcon><Mail size={20} /></DetailIcon>
                  <span>{booking.email}</span>
                </DetailRow>
                {booking.phone && (
                  <DetailRow>
                    <DetailIcon><Phone size={20} /></DetailIcon>
                    <span>{booking.phone}</span>
                  </DetailRow>
                )}
                <DetailRow>
                  <DetailIcon><Video size={20} /></DetailIcon>
                  <span>Meeting link will be sent 1 hour before the session</span>
                </DetailRow>
              </BookingDetails>

              <Button variant="primary" onClick={() => window.location.reload()}>
                Book Another Session
              </Button>
            </ConfirmationCard>
          </BookingSection>
        )}
      </BookingContainer>
    </Container>
  );
};

export default BookingAssistant;
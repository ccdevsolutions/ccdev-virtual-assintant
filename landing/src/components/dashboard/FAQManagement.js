import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { 
  HelpCircle, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Save, 
  X, 
  ChevronDown,
  ChevronUp,
  Tags,
  MessageSquare,
  Filter,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Container = styled.div`
  padding: 32px;
  max-width: 1400px;
  margin: 0 auto;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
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
  ` : props.variant === 'danger' ? `
    background: #ef4444;
    color: white;
    &:hover { background: #dc2626; transform: translateY(-1px); }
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

const FiltersContainer = styled.div`
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  margin-bottom: 24px;
`;

const FiltersGrid = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr 1fr auto;
  gap: 16px;
  align-items: end;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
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

const SearchInput = styled.input`
  padding: 12px 16px;
  padding-left: 44px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  position: relative;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const SearchContainer = styled.div`
  position: relative;
`;

const SearchIcon = styled.div`
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
`;

const CategorySelect = styled.select`
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  background: white;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const FAQGrid = styled.div`
  display: grid;
  gap: 16px;
`;

const FAQCard = styled(motion.div)`
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  border: 1px solid ${props => props.expanded ? '#667eea' : '#e5e7eb'};
`;

const FAQHeader = styled.div`
  padding: 20px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: ${props => props.expanded ? '#f8fafc' : 'white'};
  border-bottom: ${props => props.expanded ? '1px solid #e5e7eb' : 'none'};

  &:hover {
    background: #f8fafc;
  }
`;

const FAQQuestion = styled.div`
  font-size: 16px;
  font-weight: 600;
  color: #1a202c;
  flex: 1;
  margin-right: 16px;
`;

const FAQMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  margin-right: 16px;
`;

const CategoryBadge = styled.span`
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  background: #e0e7ff;
  color: #3730a3;
`;

const FAQActions = styled.div`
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
  
  ${props => props.variant === 'edit' ? `
    background: #fef3c7;
    color: #92400e;
    &:hover { background: #fde68a; }
  ` : props.variant === 'delete' ? `
    background: #fee2e2;
    color: #991b1b;
    &:hover { background: #fecaca; }
  ` : `
    background: #f3f4f6;
    color: #6b7280;
    &:hover { background: #e5e7eb; }
  `}
`;

const ExpandIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  color: #6b7280;
`;

const FAQContent = styled.div`
  padding: 20px;
  background: white;
`;

const FAQAnswer = styled.div`
  font-size: 14px;
  line-height: 1.6;
  color: #374151;
  white-space: pre-wrap;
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

const Modal = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
`;

const ModalContent = styled(motion.div)`
  background: white;
  border-radius: 16px;
  padding: 32px;
  max-width: 600px;
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
`;

const ModalTitle = styled.h2`
  font-size: 20px;
  font-weight: 600;
  color: #1a202c;
`;

const CloseButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  border: none;
  background: #f3f4f6;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #e5e7eb;
  }
`;

const FormGroup = styled.div`
  margin-bottom: 20px;
`;

const FormLabel = styled.label`
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 6px;
`;

const FormInput = styled.input`
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const FormTextarea = styled.textarea`
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  min-height: 120px;
  resize: vertical;
  font-family: inherit;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const FormSelect = styled.select`
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  background: white;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const ModalActions = styled.div`
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 24px;
`;

const FAQ_CATEGORIES = [
  { value: 'general', label: 'General' },
  { value: 'pricing', label: 'Pricing' },
  { value: 'features', label: 'Features' },
  { value: 'technical', label: 'Technical' },
  { value: 'billing', label: 'Billing' },
  { value: 'support', label: 'Support' },
  { value: 'integrations', label: 'Integrations' },
  { value: 'security', label: 'Security' }
];

const FAQManagement = () => {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedFAQs, setExpandedFAQs] = useState(new Set());
  const [showModal, setShowModal] = useState(false);
  const [editingFAQ, setEditingFAQ] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    sortBy: 'createdAt'
  });
  const [formData, setFormData] = useState({
    question: '',
    answer: '',
    category: 'general',
    tags: '',
    isActive: true
  });

  const { user } = useAuth();

  useEffect(() => {
    loadFAQs();
  }, []);

  useEffect(() => {
    const delayedFilter = setTimeout(() => {
      filterFAQs();
    }, 300);

    return () => clearTimeout(delayedFilter);
  }, [filters]);

  // Mock data - replace with actual API calls
  const loadFAQs = async () => {
    try {
      setLoading(true);
      
      // Mock FAQs data
      const mockFAQs = [
        {
          id: '1',
          question: 'How do I integrate the AI assistant into my website?',
          answer: 'You can integrate the AI assistant by copying the provided embed code and pasting it into your website\'s HTML. The process takes less than 5 minutes and requires no technical expertise.',
          category: 'technical',
          tags: 'integration, embed, setup',
          isActive: true,
          createdAt: new Date('2024-01-15'),
          updatedAt: new Date('2024-01-15')
        },
        {
          id: '2',
          question: 'What are the pricing plans available?',
          answer: 'We offer three main pricing plans:\n\n1. Starter Plan ($19/month) - Perfect for small websites\n2. Pro Plan ($49/month) - Ideal for growing businesses\n3. Enterprise Plan (Custom pricing) - For large organizations\n\nAll plans include 24/7 support and customization options.',
          category: 'pricing',
          tags: 'pricing, plans, cost',
          isActive: true,
          createdAt: new Date('2024-01-14'),
          updatedAt: new Date('2024-01-14')
        },
        {
          id: '3',
          question: 'Can I customize the appearance of the AI assistant?',
          answer: 'Yes! You can fully customize the appearance including colors, avatar, position, and messaging. The customization can be done through our user-friendly dashboard without any coding required.',
          category: 'features',
          tags: 'customization, appearance, design',
          isActive: true,
          createdAt: new Date('2024-01-13'),
          updatedAt: new Date('2024-01-13')
        },
        {
          id: '4',
          question: 'Is there a free trial available?',
          answer: 'Yes, we offer a 14-day free trial for all new users. No credit card required to start. You can test all features and see how the AI assistant works for your business.',
          category: 'pricing',
          tags: 'trial, free, testing',
          isActive: true,
          createdAt: new Date('2024-01-12'),
          updatedAt: new Date('2024-01-12')
        },
        {
          id: '5',
          question: 'How secure is the AI assistant?',
          answer: 'Security is our top priority. We use bank-level encryption, secure data storage, and comply with GDPR and other privacy regulations. Your data is never shared with third parties.',
          category: 'security',
          tags: 'security, privacy, gdpr, encryption',
          isActive: true,
          createdAt: new Date('2024-01-11'),
          updatedAt: new Date('2024-01-11')
        }
      ];

      setFaqs(mockFAQs);
    } catch (error) {
      console.error('Error loading FAQs:', error);
      toast.error('Failed to load FAQs');
    } finally {
      setLoading(false);
    }
  };

  const filterFAQs = () => {
    let filtered = [...faqs];

    // Search filter
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(faq => 
        faq.question.toLowerCase().includes(searchTerm) ||
        faq.answer.toLowerCase().includes(searchTerm) ||
        faq.tags.toLowerCase().includes(searchTerm)
      );
    }

    // Category filter
    if (filters.category) {
      filtered = filtered.filter(faq => faq.category === filters.category);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'question':
          return a.question.localeCompare(b.question);
        case 'category':
          return a.category.localeCompare(b.category);
        case 'updatedAt':
          return new Date(b.updatedAt) - new Date(a.updatedAt);
        default: // createdAt
          return new Date(b.createdAt) - new Date(a.createdAt);
      }
    });

    return filtered;
  };

  const handleToggleExpand = (faqId) => {
    const newExpanded = new Set(expandedFAQs);
    if (newExpanded.has(faqId)) {
      newExpanded.delete(faqId);
    } else {
      newExpanded.add(faqId);
    }
    setExpandedFAQs(newExpanded);
  };

  const handleCreateFAQ = () => {
    setEditingFAQ(null);
    setFormData({
      question: '',
      answer: '',
      category: 'general',
      tags: '',
      isActive: true
    });
    setShowModal(true);
  };

  const handleEditFAQ = (faq) => {
    setEditingFAQ(faq);
    setFormData({
      question: faq.question,
      answer: faq.answer,
      category: faq.category,
      tags: faq.tags,
      isActive: faq.isActive
    });
    setShowModal(true);
  };

  const handleSaveFAQ = async () => {
    try {
      if (!formData.question.trim() || !formData.answer.trim()) {
        toast.error('Question and answer are required');
        return;
      }

      const faqData = {
        ...formData,
        id: editingFAQ ? editingFAQ.id : Date.now().toString(),
        createdAt: editingFAQ ? editingFAQ.createdAt : new Date(),
        updatedAt: new Date()
      };

      if (editingFAQ) {
        // Update existing FAQ
        setFaqs(faqs.map(faq => faq.id === editingFAQ.id ? faqData : faq));
        toast.success('FAQ updated successfully');
      } else {
        // Create new FAQ
        setFaqs([faqData, ...faqs]);
        toast.success('FAQ created successfully');
      }

      setShowModal(false);
      setEditingFAQ(null);
      setFormData({
        question: '',
        answer: '',
        category: 'general',
        tags: '',
        isActive: true
      });
    } catch (error) {
      console.error('Error saving FAQ:', error);
      toast.error('Failed to save FAQ');
    }
  };

  const handleDeleteFAQ = async (faqId) => {
    if (!window.confirm('Are you sure you want to delete this FAQ?')) {
      return;
    }

    try {
      setFaqs(faqs.filter(faq => faq.id !== faqId));
      toast.success('FAQ deleted successfully');
    } catch (error) {
      console.error('Error deleting FAQ:', error);
      toast.error('Failed to delete FAQ');
    }
  };

  const filteredFAQs = filterFAQs();

  return (
    <Container>
      <Header>
        <Title>
          <HelpCircle size={28} />
          FAQ Management
        </Title>
        <HeaderActions>
          <Button variant="secondary" onClick={loadFAQs}>
            <RefreshCw size={16} />
            Refresh
          </Button>
          <Button variant="primary" onClick={handleCreateFAQ}>
            <Plus size={16} />
            Add FAQ
          </Button>
        </HeaderActions>
      </Header>

      <FiltersContainer>
        <FiltersGrid>
          <FilterGroup>
            <FilterLabel>Search FAQs</FilterLabel>
            <SearchContainer>
              <SearchIcon>
                <Search size={16} />
              </SearchIcon>
              <SearchInput
                type="text"
                placeholder="Search questions, answers, or tags..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              />
            </SearchContainer>
          </FilterGroup>

          <FilterGroup>
            <FilterLabel>Category</FilterLabel>
            <CategorySelect
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            >
              <option value="">All Categories</option>
              {FAQ_CATEGORIES.map(category => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </CategorySelect>
          </FilterGroup>

          <FilterGroup>
            <FilterLabel>Sort By</FilterLabel>
            <CategorySelect
              value={filters.sortBy}
              onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
            >
              <option value="createdAt">Date Created</option>
              <option value="updatedAt">Date Modified</option>
              <option value="question">Question A-Z</option>
              <option value="category">Category</option>
            </CategorySelect>
          </FilterGroup>

          <Button variant="secondary">
            <Filter size={16} />
            Filter
          </Button>
        </FiltersGrid>
      </FiltersContainer>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#6b7280' }}>
          <RefreshCw size={24} className="animate-spin" />
          <p style={{ marginTop: '12px' }}>Loading FAQs...</p>
        </div>
      ) : filteredFAQs.length === 0 ? (
        <EmptyState>
          <EmptyIcon>
            <HelpCircle size={32} />
          </EmptyIcon>
          <h3>No FAQs found</h3>
          <p>No FAQs match your current filters. Try adjusting your search or create a new FAQ.</p>
          <Button variant="primary" onClick={handleCreateFAQ} style={{ marginTop: '16px' }}>
            <Plus size={16} />
            Create Your First FAQ
          </Button>
        </EmptyState>
      ) : (
        <FAQGrid>
          {filteredFAQs.map((faq) => (
            <FAQCard
              key={faq.id}
              expanded={expandedFAQs.has(faq.id)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <FAQHeader
                expanded={expandedFAQs.has(faq.id)}
                onClick={() => handleToggleExpand(faq.id)}
              >
                <FAQQuestion>{faq.question}</FAQQuestion>
                <FAQMeta>
                  <CategoryBadge>
                    {FAQ_CATEGORIES.find(cat => cat.value === faq.category)?.label || faq.category}
                  </CategoryBadge>
                </FAQMeta>
                <FAQActions onClick={(e) => e.stopPropagation()}>
                  <ActionButton variant="edit" onClick={() => handleEditFAQ(faq)}>
                    <Edit size={14} />
                  </ActionButton>
                  <ActionButton variant="delete" onClick={() => handleDeleteFAQ(faq.id)}>
                    <Trash2 size={14} />
                  </ActionButton>
                </FAQActions>
                <ExpandIcon>
                  {expandedFAQs.has(faq.id) ? (
                    <ChevronUp size={20} />
                  ) : (
                    <ChevronDown size={20} />
                  )}
                </ExpandIcon>
              </FAQHeader>
              
              {expandedFAQs.has(faq.id) && (
                <FAQContent>
                  <FAQAnswer>{faq.answer}</FAQAnswer>
                  {faq.tags && (
                    <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Tags size={14} color="#6b7280" />
                      <span style={{ fontSize: '12px', color: '#6b7280' }}>
                        {faq.tags}
                      </span>
                    </div>
                  )}
                </FAQContent>
              )}
            </FAQCard>
          ))}
        </FAQGrid>
      )}

      {showModal && (
        <Modal
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setShowModal(false)}
        >
          <ModalContent
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <ModalHeader>
              <ModalTitle>
                {editingFAQ ? 'Edit FAQ' : 'Create New FAQ'}
              </ModalTitle>
              <CloseButton onClick={() => setShowModal(false)}>
                <X size={16} />
              </CloseButton>
            </ModalHeader>

            <FormGroup>
              <FormLabel>Question *</FormLabel>
              <FormInput
                type="text"
                placeholder="Enter the question..."
                value={formData.question}
                onChange={(e) => setFormData({ ...formData, question: e.target.value })}
              />
            </FormGroup>

            <FormGroup>
              <FormLabel>Answer *</FormLabel>
              <FormTextarea
                placeholder="Enter the detailed answer..."
                value={formData.answer}
                onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
              />
            </FormGroup>

            <FormGroup>
              <FormLabel>Category</FormLabel>
              <FormSelect
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                {FAQ_CATEGORIES.map(category => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </FormSelect>
            </FormGroup>

            <FormGroup>
              <FormLabel>Tags (comma-separated)</FormLabel>
              <FormInput
                type="text"
                placeholder="e.g., pricing, integration, setup"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              />
            </FormGroup>

            <ModalActions>
              <Button variant="secondary" onClick={() => setShowModal(false)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={handleSaveFAQ}>
                <Save size={16} />
                {editingFAQ ? 'Update FAQ' : 'Create FAQ'}
              </Button>
            </ModalActions>
          </ModalContent>
        </Modal>
      )}
    </Container>
  );
};

export default FAQManagement;
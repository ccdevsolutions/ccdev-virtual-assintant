import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search,
  Sparkles,
  Star,
  ShoppingCart,
  ExternalLink,
  Filter,
  TrendingUp,
  Heart,
  Eye,
  Check,
  Zap,
  Award,
  Clock,
  DollarSign
} from 'lucide-react';
import toast from 'react-hot-toast';

const Container = styled.div`
  max-width: 1200px;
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
  max-width: 600px;
  margin: 0 auto;
`;

const SearchContainer = styled.div`
  position: relative;
  max-width: 600px;
  margin: 0 auto 40px;
`;

const SearchInputWrapper = styled.div`
  position: relative;
  background: white;
  border-radius: 16px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  border: 2px solid #e5e7eb;
  transition: all 0.3s ease;

  &:focus-within {
    border-color: #667eea;
    box-shadow: 0 10px 40px rgba(102, 126, 234, 0.2);
  }
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 20px 60px 20px 24px;
  border: none;
  border-radius: 16px;
  font-size: 18px;
  background: transparent;
  color: #1a202c;

  &:focus {
    outline: none;
  }

  &::placeholder {
    color: #9ca3af;
  }
`;

const SearchButton = styled(motion.button)`
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  width: 44px;
  height: 44px;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;

  &:hover {
    transform: translateY(-50%) scale(1.05);
  }
`;

const AutocompleteDropdown = styled(motion.div)`
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  border: 1px solid #e5e7eb;
  margin-top: 8px;
  z-index: 1000;
  max-height: 300px;
  overflow-y: auto;
`;

const AutocompleteItem = styled.div`
  padding: 16px 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 12px;
  transition: all 0.2s;
  border-bottom: 1px solid #f3f4f6;

  &:hover {
    background: #f8fafc;
  }

  &:last-child {
    border-bottom: none;
  }
`;

const AutocompleteIcon = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
`;

const AutocompleteText = styled.div`
  flex: 1;
`;

const AutocompleteTitle = styled.div`
  font-size: 14px;
  font-weight: 500;
  color: #1a202c;
`;

const AutocompleteCategory = styled.div`
  font-size: 12px;
  color: #6b7280;
`;

const FiltersContainer = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  margin-bottom: 32px;
`;

const FiltersGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  align-items: center;
`;

const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const FilterLabel = styled.label`
  font-size: 12px;
  font-weight: 500;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const FilterSelect = styled.select`
  padding: 10px 12px;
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

const RecommendationsHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
`;

const RecommendationsTitle = styled.h2`
  font-size: 24px;
  font-weight: 600;
  color: #1a202c;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const ResultsCount = styled.span`
  font-size: 14px;
  color: #6b7280;
`;

const ProductGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 24px;
`;

const ProductCard = styled(motion.div)`
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: all 0.3s ease;
  border: 1px solid #e5e7eb;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  }
`;

const ProductImage = styled.div`
  height: 200px;
  background: ${props => props.gradient || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'};
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 48px;
`;

const ProductBadge = styled.div`
  position: absolute;
  top: 12px;
  right: 12px;
  background: rgba(255, 255, 255, 0.9);
  color: #1a202c;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 4px;
`;

const ProductContent = styled.div`
  padding: 24px;
`;

const ProductHeader = styled.div`
  margin-bottom: 16px;
`;

const ProductTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #1a202c;
  margin-bottom: 8px;
  line-height: 1.3;
`;

const ProductCategory = styled.span`
  font-size: 12px;
  color: #667eea;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const ProductDescription = styled.p`
  font-size: 14px;
  color: #6b7280;
  line-height: 1.6;
  margin-bottom: 16px;
`;

const ProductFeatures = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
`;

const FeatureTag = styled.span`
  padding: 4px 8px;
  background: #f0f9ff;
  color: #0369a1;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
`;

const ProductFooter = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e5e7eb;
`;

const ProductPrice = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const Price = styled.span`
  font-size: 20px;
  font-weight: 700;
  color: #1a202c;
`;

const PriceNote = styled.span`
  font-size: 12px;
  color: #6b7280;
`;

const ProductActions = styled.div`
  display: flex;
  gap: 8px;
`;

const ActionButton = styled(motion.button)`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;

  ${props => props.variant === 'primary' ? `
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    &:hover { background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%); }
  ` : `
    background: #f3f4f6;
    color: #6b7280;
    &:hover { background: #e5e7eb; color: #374151; }
  `}
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 80px 20px;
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

const PopularSearches = styled.div`
  margin-top: 20px;
`;

const PopularTitle = styled.h4`
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 12px;
`;

const PopularTags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const PopularTag = styled.button`
  padding: 6px 12px;
  background: #f0f9ff;
  color: #0369a1;
  border: 1px solid #e0f2fe;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #e0f2fe;
    border-color: #bae6fd;
  }
`;

// Mock product data
const MOCK_PRODUCTS = [
  {
    id: 1,
    title: "AI Customer Support Bot",
    category: "Customer Service",
    description: "24/7 automated customer support with natural language processing. Handles common inquiries, escalates complex issues, and learns from interactions.",
    features: ["24/7 Support", "Multi-language", "CRM Integration", "Analytics"],
    price: "$49",
    priceNote: "/month",
    gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    icon: "🤖",
    badge: "Popular",
    rating: 4.9,
    keywords: ["customer support", "chatbot", "automation", "service"]
  },
  {
    id: 2,
    title: "E-commerce Sales Assistant",
    category: "Sales & Marketing",
    description: "Boost conversions with personalized product recommendations, cart abandonment recovery, and intelligent upselling strategies.",
    features: ["Product Recommendations", "Cart Recovery", "Upselling", "Analytics"],
    price: "$79",
    priceNote: "/month",
    gradient: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    icon: "🛒",
    badge: "Best Seller",
    rating: 4.8,
    keywords: ["ecommerce", "sales", "recommendations", "conversion"]
  },
  {
    id: 3,
    title: "Lead Generation Specialist",
    category: "Lead Generation",
    description: "Capture and qualify leads automatically. Smart forms, lead scoring, and seamless CRM integration to grow your pipeline.",
    features: ["Lead Capture", "Qualification", "CRM Sync", "Lead Scoring"],
    price: "$69",
    priceNote: "/month",
    gradient: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
    icon: "📈",
    badge: "Trending",
    rating: 4.7,
    keywords: ["lead generation", "capture", "qualification", "crm"]
  },
  {
    id: 4,
    title: "Appointment Booking Bot",
    category: "Scheduling",
    description: "Streamline appointment booking with calendar integration, automated reminders, and rescheduling capabilities.",
    features: ["Calendar Sync", "Reminders", "Rescheduling", "Time Zones"],
    price: "$39",
    priceNote: "/month",
    gradient: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
    icon: "📅",
    badge: "New",
    rating: 4.6,
    keywords: ["booking", "appointment", "calendar", "scheduling"]
  },
  {
    id: 5,
    title: "FAQ & Knowledge Base",
    category: "Support",
    description: "Intelligent FAQ system that learns from your documentation and provides instant answers to customer questions.",
    features: ["Smart Search", "Auto-learning", "Multi-format", "Updates"],
    price: "$29",
    priceNote: "/month",
    gradient: "linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)",
    icon: "❓",
    badge: "Essential",
    rating: 4.5,
    keywords: ["faq", "knowledge base", "documentation", "search"]
  },
  {
    id: 6,
    title: "Multi-channel Integration",
    category: "Integration",
    description: "Connect your AI assistant across website, WhatsApp, Telegram, and Messenger for unified customer experience.",
    features: ["Multi-platform", "Unified Inbox", "Message Sync", "Analytics"],
    price: "$99",
    priceNote: "/month",
    gradient: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
    icon: "🔗",
    badge: "Enterprise",
    rating: 4.9,
    keywords: ["integration", "multi-channel", "whatsapp", "telegram", "messenger"]
  }
];

const POPULAR_SEARCHES = [
  "customer support", "sales bot", "lead generation", "booking system", 
  "ecommerce", "FAQ automation", "multi-channel", "integration"
];

const CATEGORIES = [
  { value: "", label: "All Categories" },
  { value: "Customer Service", label: "Customer Service" },
  { value: "Sales & Marketing", label: "Sales & Marketing" },
  { value: "Lead Generation", label: "Lead Generation" },
  { value: "Scheduling", label: "Scheduling" },
  { value: "Support", label: "Support" },
  { value: "Integration", label: "Integration" }
];

const PRICE_RANGES = [
  { value: "", label: "Any Price" },
  { value: "0-50", label: "Under $50" },
  { value: "50-100", label: "$50 - $100" },
  { value: "100+", label: "$100+" }
];

const ProductRecommender = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const [filteredProducts, setFilteredProducts] = useState(MOCK_PRODUCTS);
  const [filters, setFilters] = useState({
    category: '',
    priceRange: '',
    sortBy: 'popular'
  });
  const searchRef = useRef(null);

  useEffect(() => {
    applyFilters();
  }, [searchTerm, filters]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowAutocomplete(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const applyFilters = () => {
    let filtered = [...MOCK_PRODUCTS];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.keywords.some(keyword => 
          keyword.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    // Category filter
    if (filters.category) {
      filtered = filtered.filter(product => product.category === filters.category);
    }

    // Price filter
    if (filters.priceRange) {
      const [min, max] = filters.priceRange.split('-').map(p => p.replace('+', ''));
      filtered = filtered.filter(product => {
        const price = parseInt(product.price.replace('$', ''));
        if (max) {
          return price >= parseInt(min) && price <= parseInt(max);
        } else {
          return price >= parseInt(min);
        }
      });
    }

    // Sort
    switch (filters.sortBy) {
      case 'price-low':
        filtered.sort((a, b) => parseInt(a.price.replace('$', '')) - parseInt(b.price.replace('$', '')));
        break;
      case 'price-high':
        filtered.sort((a, b) => parseInt(b.price.replace('$', '')) - parseInt(a.price.replace('$', '')));
        break;
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      default: // popular
        // Keep original order (already sorted by popularity)
        break;
    }

    setFilteredProducts(filtered);
  };

  const getAutocompleteItems = () => {
    if (!searchTerm) return [];
    
    const items = [];
    
    // Add matching products
    MOCK_PRODUCTS.forEach(product => {
      if (product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.keywords.some(keyword => 
            keyword.toLowerCase().includes(searchTerm.toLowerCase())
          )) {
        items.push({
          type: 'product',
          title: product.title,
          category: product.category,
          icon: product.icon
        });
      }
    });

    // Add matching categories
    CATEGORIES.forEach(category => {
      if (category.value && category.label.toLowerCase().includes(searchTerm.toLowerCase())) {
        items.push({
          type: 'category',
          title: category.label,
          category: 'Category',
          icon: '📁'
        });
      }
    });

    return items.slice(0, 5);
  };

  const handleSearch = (term = searchTerm) => {
    setSearchTerm(term);
    setShowAutocomplete(false);
    if (term && !POPULAR_SEARCHES.includes(term.toLowerCase())) {
      // Could track popular searches here
    }
  };

  const handlePopularSearch = (term) => {
    setSearchTerm(term);
    handleSearch(term);
  };

  const handleProductAction = (product, action) => {
    switch (action) {
      case 'view':
        toast.success(`Viewing ${product.title}`);
        break;
      case 'demo':
        toast.success(`Demo requested for ${product.title}`);
        break;
      case 'buy':
        toast.success(`Added ${product.title} to cart`);
        break;
      default:
        break;
    }
  };

  const autocompleteItems = getAutocompleteItems();

  return (
    <Container>
      <Header>
        <Title>
          <Sparkles size={32} />
          AI Product Recommender
        </Title>
        <Subtitle>
          Discover the perfect AI solution for your business needs. Get personalized recommendations based on your requirements.
        </Subtitle>
      </Header>

      <SearchContainer ref={searchRef}>
        <SearchInputWrapper>
          <SearchInput
            type="text"
            placeholder="Search for AI solutions, features, or use cases..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setShowAutocomplete(true);
            }}
            onFocus={() => setShowAutocomplete(true)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
          <SearchButton
            onClick={() => handleSearch()}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Search size={20} />
          </SearchButton>
        </SearchInputWrapper>

        <AnimatePresence>
          {showAutocomplete && autocompleteItems.length > 0 && (
            <AutocompleteDropdown
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {autocompleteItems.map((item, index) => (
                <AutocompleteItem
                  key={index}
                  onClick={() => handleSearch(item.title)}
                >
                  <AutocompleteIcon>
                    {item.icon}
                  </AutocompleteIcon>
                  <AutocompleteText>
                    <AutocompleteTitle>{item.title}</AutocompleteTitle>
                    <AutocompleteCategory>{item.category}</AutocompleteCategory>
                  </AutocompleteText>
                </AutocompleteItem>
              ))}
            </AutocompleteDropdown>
          )}
        </AnimatePresence>

        {!searchTerm && (
          <PopularSearches>
            <PopularTitle>Popular searches:</PopularTitle>
            <PopularTags>
              {POPULAR_SEARCHES.map((tag) => (
                <PopularTag
                  key={tag}
                  onClick={() => handlePopularSearch(tag)}
                >
                  {tag}
                </PopularTag>
              ))}
            </PopularTags>
          </PopularSearches>
        )}
      </SearchContainer>

      <FiltersContainer>
        <FiltersGrid>
          <FilterGroup>
            <FilterLabel>Category</FilterLabel>
            <FilterSelect
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            >
              {CATEGORIES.map(category => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </FilterSelect>
          </FilterGroup>

          <FilterGroup>
            <FilterLabel>Price Range</FilterLabel>
            <FilterSelect
              value={filters.priceRange}
              onChange={(e) => setFilters({ ...filters, priceRange: e.target.value })}
            >
              {PRICE_RANGES.map(range => (
                <option key={range.value} value={range.value}>
                  {range.label}
                </option>
              ))}
            </FilterSelect>
          </FilterGroup>

          <FilterGroup>
            <FilterLabel>Sort By</FilterLabel>
            <FilterSelect
              value={filters.sortBy}
              onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
            >
              <option value="popular">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </FilterSelect>
          </FilterGroup>
        </FiltersGrid>
      </FiltersContainer>

      <RecommendationsHeader>
        <RecommendationsTitle>
          <TrendingUp size={24} />
          Recommended for You
        </RecommendationsTitle>
        <ResultsCount>
          {filteredProducts.length} solution{filteredProducts.length !== 1 ? 's' : ''} found
        </ResultsCount>
      </RecommendationsHeader>

      {filteredProducts.length === 0 ? (
        <EmptyState>
          <EmptyIcon>
            <Search size={32} />
          </EmptyIcon>
          <h3>No products found</h3>
          <p>Try adjusting your search terms or filters to find what you're looking for.</p>
        </EmptyState>
      ) : (
        <ProductGrid>
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <ProductImage gradient={product.gradient}>
                <span style={{ fontSize: '48px' }}>{product.icon}</span>
                <ProductBadge>
                  <Award size={12} />
                  {product.badge}
                </ProductBadge>
              </ProductImage>
              
              <ProductContent>
                <ProductHeader>
                  <ProductCategory>{product.category}</ProductCategory>
                  <ProductTitle>{product.title}</ProductTitle>
                </ProductHeader>
                
                <ProductDescription>
                  {product.description}
                </ProductDescription>
                
                <ProductFeatures>
                  {product.features.map((feature) => (
                    <FeatureTag key={feature}>
                      {feature}
                    </FeatureTag>
                  ))}
                </ProductFeatures>
                
                <ProductFooter>
                  <ProductPrice>
                    <DollarSign size={16} color="#6b7280" />
                    <Price>{product.price}</Price>
                    <PriceNote>{product.priceNote}</PriceNote>
                  </ProductPrice>
                  
                  <ProductActions>
                    <ActionButton
                      onClick={() => handleProductAction(product, 'view')}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Eye size={14} />
                      View
                    </ActionButton>
                    <ActionButton
                      variant="primary"
                      onClick={() => handleProductAction(product, 'demo')}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Zap size={14} />
                      Try Demo
                    </ActionButton>
                  </ProductActions>
                </ProductFooter>
              </ProductContent>
            </ProductCard>
          ))}
        </ProductGrid>
      )}
    </Container>
  );
};

export default ProductRecommender;
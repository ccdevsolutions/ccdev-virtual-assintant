import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import styled from 'styled-components';
import { useClients } from '../context/ClientContext';
import { Save, ArrowLeft, Copy, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

const Container = styled.div`
  max-width: 800px;
  margin: 0 auto;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 32px;
`;

const BackButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  color: #495057;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #e9ecef;
  }
`;

const Title = styled.h1`
  font-size: 24px;
  font-weight: 600;
  color: #212529;
  margin: 0;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const Card = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border: 1px solid #e9ecef;
`;

const CardTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #212529;
  margin: 0 0 20px 0;
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Label = styled.label`
  font-size: 14px;
  font-weight: 500;
  color: #495057;
`;

const Input = styled.input`
  padding: 12px;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  font-size: 14px;
  transition: border-color 0.2s;

  &:focus {
    outline: none;
    border-color: #007bff;
    box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.1);
  }

  &.error {
    border-color: #dc3545;
  }
`;

const Textarea = styled.textarea`
  padding: 12px;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  font-size: 14px;
  min-height: 100px;
  resize: vertical;
  font-family: inherit;
  transition: border-color 0.2s;

  &:focus {
    outline: none;
    border-color: #007bff;
    box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.1);
  }

  &.error {
    border-color: #dc3545;
  }
`;

const Select = styled.select`
  padding: 12px;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  font-size: 14px;
  background: white;
  transition: border-color 0.2s;

  &:focus {
    outline: none;
    border-color: #007bff;
    box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.1);
  }
`;

const ColorInput = styled.input`
  padding: 4px;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  width: 60px;
  height: 40px;
  cursor: pointer;
`;

const ErrorText = styled.span`
  color: #dc3545;
  font-size: 12px;
`;

const Preview = styled.div`
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 16px;
  background: #f8f9fa;
`;

const PreviewTitle = styled.h4`
  margin: 0 0 12px 0;
  color: #495057;
  font-size: 14px;
  font-weight: 600;
`;

const WidgetPreview = styled.div`
  position: relative;
  width: 60px;
  height: 60px;
  background: ${props => props.color || '#007bff'};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  margin-bottom: 12px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.3);
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding-top: 24px;
  border-top: 1px solid #e9ecef;
`;

const Button = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &.primary {
    background: #007bff;
    color: white;

    &:hover {
      background: #0056b3;
    }

    &:disabled {
      background: #6c757d;
      cursor: not-allowed;
    }
  }

  &.secondary {
    background: #f8f9fa;
    color: #495057;
    border: 1px solid #e9ecef;

    &:hover {
      background: #e9ecef;
    }
  }
`;

const HelpText = styled.small`
  color: #6c757d;
  margin-top: 4px;
  font-size: 12px;
`;

const ClientCreate = () => {
  const navigate = useNavigate();
  const { createClient } = useClients();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues: {
      name: '',
      greeting: 'Hello! How can I help you today?',
      primaryColor: '#007bff',
      avatarUrl: '',
      position: 'bottom-right',
      geminiApiKey: '',
      customInstructions: '',
      knowledgeBase: '',
      expertiseAreas: '',
      responseStyle: 'professional',
      responseLength: 'balanced',
      personality: '',
      maxTokens: 500,
      temperature: 0.7,
      restrictedTopics: '',
      fallbackResponses: '',
      supportContact: '',
      businessHours: '',
      escalationKeywords: ''
    }
  });

  const watchedValues = watch();

  const onSubmit = async (data) => {
    try {
      setIsSubmitting(true);
      const newClient = await createClient(data);
      toast.success('Client created successfully!');
      navigate(`/clients/${newClient.clientId}/edit`);
    } catch (error) {
      console.error('Error creating client:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Container>
      <Header>
        <BackButton onClick={() => navigate('/clients')}>
          <ArrowLeft size={16} />
          Back to Clients
        </BackButton>
        <Title>Create New Client</Title>
      </Header>

      <Form onSubmit={handleSubmit(onSubmit)}>
        <Card>
          <CardTitle>Basic Information</CardTitle>
          <FormGrid>
            <FormGroup>
              <Label>Assistant Name *</Label>
              <Input
                {...register('name', { required: 'Assistant name is required' })}
                placeholder="e.g., Customer Support Bot"
                className={errors.name ? 'error' : ''}
              />
              {errors.name && <ErrorText>{errors.name.message}</ErrorText>}
            </FormGroup>

            <FormGroup>
              <Label>Primary Color</Label>
              <ColorInput
                type="color"
                {...register('primaryColor')}
              />
            </FormGroup>
          </FormGrid>

          <FormGroup>
            <Label>Greeting Message *</Label>
            <Textarea
              {...register('greeting', { required: 'Greeting message is required' })}
              placeholder="Enter the initial message users will see"
              className={errors.greeting ? 'error' : ''}
            />
            {errors.greeting && <ErrorText>{errors.greeting.message}</ErrorText>}
          </FormGroup>

          <FormGrid>
            <FormGroup>
              <Label>Avatar URL</Label>
              <Input
                {...register('avatarUrl')}
                placeholder="https://example.com/avatar.jpg"
                type="url"
              />
            </FormGroup>

            <FormGroup>
              <Label>Widget Position</Label>
              <Select {...register('position')}>
                <option value="bottom-right">Bottom Right</option>
                <option value="bottom-left">Bottom Left</option>
              </Select>
            </FormGroup>
          </FormGrid>
        </Card>

        <Card>
          <CardTitle>AI Configuration</CardTitle>
          <FormGroup>
            <Label>Gemini API Key</Label>
            <Input
              {...register('geminiApiKey')}
              placeholder="Enter your Gemini API key (optional - uses default if empty)"
              type="password"
            />
            <HelpText>
              Leave empty to use the default API key. Enter your own for custom usage limits.
            </HelpText>
          </FormGroup>
        </Card>

        <Card>
          <CardTitle>Bot Documentation & Instructions</CardTitle>
          
          <FormGroup>
            <Label>Custom Instructions (System Prompt)</Label>
            <Textarea
              {...register('customInstructions')}
              placeholder="Define how your bot should behave, respond, and interact with users. E.g., 'You are a technical support specialist for a SaaS platform. Be concise, provide step-by-step solutions, and always ask for clarification when needed.'"
              rows={4}
            />
            <HelpText>
              These instructions will guide how your AI assistant behaves and responds to users.
            </HelpText>
          </FormGroup>

          <FormGroup>
            <Label>Knowledge Base / Documentation</Label>
            <Textarea
              {...register('knowledgeBase')}
              placeholder="Paste your company documentation, FAQ, product information, or any knowledge you want the bot to reference. This could include pricing, features, policies, etc."
              rows={6}
            />
            <HelpText>
              Add specific information about your business, products, or services that the bot should know about.
            </HelpText>
          </FormGroup>

          <FormGroup>
            <Label>Expertise Areas</Label>
            <Input
              {...register('expertiseAreas')}
              placeholder="e.g., Customer Support, Sales, Technical Support, Product Information"
            />
            <HelpText>
              Comma-separated list of areas where this bot specializes.
            </HelpText>
          </FormGroup>
        </Card>

        <Card>
          <CardTitle>Personality & Behavior Settings</CardTitle>
          
          <FormGrid>
            <FormGroup>
              <Label>Response Style</Label>
              <Select {...register('responseStyle')}>
                <option value="professional">Professional</option>
                <option value="friendly">Friendly & Casual</option>
                <option value="formal">Formal</option>
                <option value="technical">Technical</option>
                <option value="conversational">Conversational</option>
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>Response Length</Label>
              <Select {...register('responseLength')}>
                <option value="concise">Concise (Short answers)</option>
                <option value="balanced">Balanced (Medium)</option>
                <option value="detailed">Detailed (Comprehensive)</option>
              </Select>
            </FormGroup>
          </FormGrid>

          <FormGroup>
            <Label>Bot Personality</Label>
            <Textarea
              {...register('personality')}
              placeholder="Describe your bot's personality. E.g., 'Helpful and patient, uses analogies to explain complex topics, maintains a positive attitude, shows empathy for user frustrations.'"
              rows={3}
            />
            <HelpText>
              Define the personality traits and communication style of your bot.
            </HelpText>
          </FormGroup>
        </Card>

        <Card>
          <CardTitle>Advanced Parameters</CardTitle>
          
          <FormGrid>
            <FormGroup>
              <Label>Maximum Response Tokens</Label>
              <Input
                {...register('maxTokens')}
                type="number"
                placeholder="500"
                min="50"
                max="4000"
              />
              <HelpText>
                Limit response length (50-4000 tokens). Default: 500
              </HelpText>
            </FormGroup>

            <FormGroup>
              <Label>Temperature (Creativity)</Label>
              <Input
                {...register('temperature')}
                type="number"
                step="0.1"
                min="0"
                max="1"
                placeholder="0.7"
              />
              <HelpText>
                0.0 = More focused, 1.0 = More creative. Default: 0.7
              </HelpText>
            </FormGroup>
          </FormGrid>

          <FormGroup>
            <Label>Restricted Topics</Label>
            <Textarea
              {...register('restrictedTopics')}
              placeholder="List topics the bot should avoid or redirect. E.g., 'Competitor pricing, internal company policies, legal advice'"
              rows={2}
            />
            <HelpText>
              Topics the bot should politely decline to discuss.
            </HelpText>
          </FormGroup>

          <FormGroup>
            <Label>Fallback Responses</Label>
            <Textarea
              {...register('fallbackResponses')}
              placeholder="Custom responses when the bot can't help. E.g., 'I'm not sure about that. Would you like me to connect you with a human agent?'"
              rows={2}
            />
            <HelpText>
              What to say when the bot doesn't know how to respond.
            </HelpText>
          </FormGroup>
        </Card>

        <Card>
          <CardTitle>Contact & Escalation</CardTitle>
          
          <FormGrid>
            <FormGroup>
              <Label>Support Contact</Label>
              <Input
                {...register('supportContact')}
                placeholder="support@yourcompany.com or +1-800-123-4567"
              />
              <HelpText>
                Contact info for when users need human assistance.
              </HelpText>
            </FormGroup>

            <FormGroup>
              <Label>Business Hours</Label>
              <Input
                {...register('businessHours')}
                placeholder="Monday-Friday 9 AM - 5 PM EST"
              />
              <HelpText>
                When human support is available.
              </HelpText>
            </FormGroup>
          </FormGrid>

          <FormGroup>
            <Label>Escalation Keywords</Label>
            <Input
              {...register('escalationKeywords')}
              placeholder="angry, frustrated, cancel, refund, speak to manager"
            />
            <HelpText>
              Keywords that should trigger offering human assistance.
            </HelpText>
          </FormGroup>
        </Card>

        <Card>
          <CardTitle>Preview</CardTitle>
          <Preview>
            <PreviewTitle>Widget Appearance</PreviewTitle>
            <WidgetPreview color={watchedValues.primaryColor}>
              💬
            </WidgetPreview>
            <div style={{ marginBottom: '12px' }}>
              <strong>{watchedValues.name || 'Assistant Name'}</strong>
            </div>
            <div style={{ fontSize: '14px', color: '#6c757d' }}>
              {watchedValues.greeting || 'Greeting message'}
            </div>
          </Preview>
        </Card>

        <ButtonGroup>
          <Button
            type="button"
            className="secondary"
            onClick={() => navigate('/clients')}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="primary"
            disabled={isSubmitting}
          >
            <Save size={16} />
            {isSubmitting ? 'Creating...' : 'Create Client'}
          </Button>
        </ButtonGroup>
      </Form>
    </Container>
  );
};

export default ClientCreate; 
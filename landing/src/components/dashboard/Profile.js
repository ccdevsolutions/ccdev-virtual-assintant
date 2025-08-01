import React, { useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { User, Mail, Lock, Save, Edit } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Container = styled.div`
  max-width: 600px;
  margin: 0 auto;
`;

const Title = styled.h1`
  font-size: 24px;
  font-weight: 600;
  color: #1a202c;
  margin: 0 0 32px 0;
`;

const Card = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  margin-bottom: 24px;
`;

const CardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: between;
  margin-bottom: 20px;
`;

const CardTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #1a202c;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
`;

const EditButton = styled.button`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: #f3f4f6;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  color: #374151;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #e5e7eb;
  }
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 20px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Label = styled.label`
  font-size: 14px;
  font-weight: 500;
  color: #374151;
`;

const Input = styled.input`
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  transition: border-color 0.2s;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }

  &:disabled {
    background: #f9fafb;
    color: #6b7280;
  }

  &.error {
    border-color: #ef4444;
  }
`;

const ErrorText = styled.div`
  font-size: 12px;
  color: #ef4444;
  margin-top: 4px;
`;

const Button = styled(motion.button)`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  ${props => props.variant === 'primary' ? `
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    &:hover { transform: translateY(-1px); }
    &:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
  ` : `
    background: white;
    color: #374151;
    border: 1px solid #d1d5db;
    &:hover { background: #f9fafb; }
  `}
`;

const UserInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  color: white;
  margin-bottom: 24px;
`;

const UserAvatar = styled.div`
  width: 60px;
  height: 60px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: 600;
`;

const UserDetails = styled.div`
  flex: 1;
`;

const UserName = styled.div`
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 4px;
`;

const UserEmail = styled.div`
  font-size: 14px;
  opacity: 0.9;
`;

const UserRole = styled.div`
  display: inline-block;
  background: rgba(255, 255, 255, 0.2);
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  margin-top: 8px;
  text-transform: capitalize;
`;

const Profile = () => {
  const { user, updateProfile, changePassword } = useAuth();
  const [editingProfile, setEditingProfile] = useState(false);
  const [editingPassword, setEditingPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
    reset: resetProfile
  } = useForm({
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || ''
    }
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors },
    reset: resetPassword,
    watch: watchPassword
  } = useForm();

  const newPassword = watchPassword('newPassword');

  const onProfileSubmit = async (data) => {
    try {
      setLoading(true);
      await updateProfile(data);
      toast.success('Profile updated successfully!');
      setEditingProfile(false);
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const onPasswordSubmit = async (data) => {
    try {
      setLoading(true);
      await changePassword(data.currentPassword, data.newPassword);
      toast.success('Password changed successfully!');
      setEditingPassword(false);
      resetPassword();
    } catch (error) {
      toast.error('Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelProfile = () => {
    setEditingProfile(false);
    resetProfile();
  };

  const handleCancelPassword = () => {
    setEditingPassword(false);
    resetPassword();
  };

  return (
    <Container>
      <Title>Profile Settings</Title>

      <UserInfo>
        <UserAvatar>
          {user?.firstName?.[0]}{user?.lastName?.[0]}
        </UserAvatar>
        <UserDetails>
          <UserName>{user?.firstName} {user?.lastName}</UserName>
          <UserEmail>{user?.email}</UserEmail>
          <UserRole>{user?.role}</UserRole>
        </UserDetails>
      </UserInfo>

      <Card>
        <CardHeader>
          <CardTitle>
            <User size={20} />
            Personal Information
          </CardTitle>
          {!editingProfile && (
            <EditButton onClick={() => setEditingProfile(true)}>
              <Edit size={14} />
              Edit
            </EditButton>
          )}
        </CardHeader>

        <form onSubmit={handleProfileSubmit(onProfileSubmit)}>
          <FormGrid>
            <FormGroup>
              <Label>First Name</Label>
              <Input
                type="text"
                disabled={!editingProfile}
                {...registerProfile('firstName', { required: 'First name is required' })}
                className={profileErrors.firstName ? 'error' : ''}
              />
              {profileErrors.firstName && <ErrorText>{profileErrors.firstName.message}</ErrorText>}
            </FormGroup>

            <FormGroup>
              <Label>Last Name</Label>
              <Input
                type="text"
                disabled={!editingProfile}
                {...registerProfile('lastName', { required: 'Last name is required' })}
                className={profileErrors.lastName ? 'error' : ''}
              />
              {profileErrors.lastName && <ErrorText>{profileErrors.lastName.message}</ErrorText>}
            </FormGroup>
          </FormGrid>

          <FormGroup>
            <Label>Email Address</Label>
            <Input
              type="email"
              disabled={!editingProfile}
              {...registerProfile('email', { 
                required: 'Email is required',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Invalid email address'
                }
              })}
              className={profileErrors.email ? 'error' : ''}
            />
            {profileErrors.email && <ErrorText>{profileErrors.email.message}</ErrorText>}
          </FormGroup>

          {editingProfile && (
            <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
              <Button
                type="submit"
                variant="primary"
                disabled={loading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Save size={16} />
                {loading ? 'Saving...' : 'Save Changes'}
              </Button>
              <Button type="button" onClick={handleCancelProfile}>
                Cancel
              </Button>
            </div>
          )}
        </form>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            <Lock size={20} />
            Change Password
          </CardTitle>
          {!editingPassword && (
            <EditButton onClick={() => setEditingPassword(true)}>
              <Edit size={14} />
              Change
            </EditButton>
          )}
        </CardHeader>

        {editingPassword && (
          <form onSubmit={handlePasswordSubmit(onPasswordSubmit)}>
            <FormGroup>
              <Label>Current Password</Label>
              <Input
                type="password"
                placeholder="Enter your current password"
                {...registerPassword('currentPassword', { required: 'Current password is required' })}
                className={passwordErrors.currentPassword ? 'error' : ''}
              />
              {passwordErrors.currentPassword && <ErrorText>{passwordErrors.currentPassword.message}</ErrorText>}
            </FormGroup>

            <FormGrid>
              <FormGroup>
                <Label>New Password</Label>
                <Input
                  type="password"
                  placeholder="Enter new password"
                  {...registerPassword('newPassword', { 
                    required: 'New password is required',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters'
                    }
                  })}
                  className={passwordErrors.newPassword ? 'error' : ''}
                />
                {passwordErrors.newPassword && <ErrorText>{passwordErrors.newPassword.message}</ErrorText>}
              </FormGroup>

              <FormGroup>
                <Label>Confirm New Password</Label>
                <Input
                  type="password"
                  placeholder="Confirm new password"
                  {...registerPassword('confirmPassword', {
                    required: 'Please confirm your password',
                    validate: value => value === newPassword || 'Passwords do not match'
                  })}
                  className={passwordErrors.confirmPassword ? 'error' : ''}
                />
                {passwordErrors.confirmPassword && <ErrorText>{passwordErrors.confirmPassword.message}</ErrorText>}
              </FormGroup>
            </FormGrid>

            <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
              <Button
                type="submit"
                variant="primary"
                disabled={loading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Lock size={16} />
                {loading ? 'Updating...' : 'Update Password'}
              </Button>
              <Button type="button" onClick={handleCancelPassword}>
                Cancel
              </Button>
            </div>
          </form>
        )}
      </Card>
    </Container>
  );
};

export default Profile; 
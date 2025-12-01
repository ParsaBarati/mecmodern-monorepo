'use client';

import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { usersAPI } from '../../services/api';
import { User } from '../../types';

const UsersContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
`;

const Title = styled.h1`
  margin: 0;
  color: #333;
`;

const Button = styled.button<{ $variant?: string }>`
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 500;
  background: ${props => {
    switch (props.$variant) {
      case 'primary': return '#007bff';
      case 'success': return '#28a745';
      case 'danger': return '#dc3545';
      default: return '#6c757d';
    }
  }};
  color: white;

  &:hover {
    opacity: 0.8;
  }
`;

const Table = styled.table`
  width: 100%;
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
`;

const TableHeader = styled.thead`
  background: #f8f9fa;
`;

const TableRow = styled.tr`
  &:nth-child(even) {
    background: #f8f9fa;
  }
`;

const TableHeaderCell = styled.th`
  padding: 16px;
  text-align: right;
  font-weight: 600;
  color: #333;
  border-bottom: 1px solid #dee2e6;
`;

const TableCell = styled.td`
  padding: 16px;
  border-bottom: 1px solid #dee2e6;
`;

const RoleBadge = styled.span<{ role: string }>`
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 500;
  background: ${props => props.role === 'admin' ? '#d1ecf1' : '#d4edda'};
  color: ${props => props.role === 'admin' ? '#0c5460' : '#155724'};
`;

const StatusBadge = styled.span<{ $isActive: boolean }>`
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 500;
  background: ${props => props.$isActive ? '#d4edda' : '#f8d7da'};
  color: ${props => props.$isActive ? '#155724' : '#721c24'};
`;

const Modal = styled.div<{ $isOpen: boolean }>`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: ${props => props.$isOpen ? 'flex' : 'none'};
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  width: 90%;
  max-width: 500px;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;

const ModalTitle = styled.h3`
  margin: 0;
  color: #333;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #666;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Label = styled.label`
  font-weight: 500;
  color: #333;
`;

const Input = styled.input`
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.9rem;
`;

const Select = styled.select`
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.9rem;
`;

const ModalActions = styled.div`
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: 20px;
`;

const Users: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    fullName: '',
    mobile: '',
    email: '',
    password: '',
    role: 'user' as 'admin' | 'user'
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await usersAPI.getAll();
      if (response.success && response.data) {
        setUsers(response.data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const openModal = () => {
    setEditingUserId(null);
    setFormData({
      fullName: '',
      mobile: '',
      email: '',
      password: '',
      role: 'user'
    });
    setModalOpen(true);
  };

  const openEditModal = (user: User) => {
    setEditingUserId(user.id);
    setFormData({
      fullName: user.fullName || '',
      mobile: user.mobile || '',
      email: user.email || '',
      password: '', // Don't populate password for security
      role: (user.role as 'admin' | 'user') || 'user'
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingUserId(null);
    setFormData({
      fullName: '',
      mobile: '',
      email: '',
      password: '',
      role: 'user'
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingUserId) {
        // Update existing user
        const updateData: any = {
          fullName: formData.fullName,
          mobile: formData.mobile,
          email: formData.email,
          role: formData.role
        };
        // Only include password if it was provided
        if (formData.password) {
          updateData.password = formData.password;
        }
        await usersAPI.update(editingUserId, updateData);
      } else {
        // Create new user
        await usersAPI.create(formData);
      }
      closeModal();
      fetchUsers();
    } catch (error) {
      console.error('Error saving user:', error);
    }
  };

  const handleToggleStatus = async (userId: number) => {
    try {
      const response = await usersAPI.toggleStatus(userId);
      if (response.success) {
        fetchUsers();
      }
    } catch (error) {
      console.error('Error toggling user status:', error);
    }
  };

  if (loading) {
    return <div>در حال بارگذاری...</div>;
  }

  return (
    <UsersContainer>
      <Header>
        <Title>مدیریت کاربران</Title>
        <Button $variant="primary" onClick={openModal}>
          افزودن کاربر جدید
        </Button>
      </Header>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHeaderCell>#</TableHeaderCell>
            <TableHeaderCell>نام</TableHeaderCell>
            <TableHeaderCell>ایمیل / موبایل</TableHeaderCell>
            <TableHeaderCell>نقش</TableHeaderCell>
            <TableHeaderCell>وضعیت</TableHeaderCell>
            <TableHeaderCell>تاریخ ایجاد</TableHeaderCell>
            <TableHeaderCell>عملیات</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <tbody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell>{user.id}</TableCell>
              <TableCell>
                {user.fullName || user.username || '-'}
              </TableCell>
              <TableCell>
                {user.mobile || user.email || '-'}
              </TableCell>
              <TableCell>
                <RoleBadge role={user.role || 'user'}>
                  {user.role === 'admin' ? 'مدیر' : 'کاربر'}
                </RoleBadge>
              </TableCell>
              <TableCell>
                <StatusBadge $isActive={user.isActive}>
                  {user.isActive ? 'فعال' : 'غیرفعال'}
                </StatusBadge>
              </TableCell>
              <TableCell>
                {new Date(user.createdAt).toLocaleDateString('fa-IR')}
              </TableCell>
              <TableCell>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <Button 
                    $variant="primary" 
                    onClick={() => openEditModal(user)}
                  >
                    ویرایش
                  </Button>
                  <Button 
                    $variant={user.isActive ? 'danger' : 'success'} 
                    onClick={() => handleToggleStatus(user.id)}
                  >
                    {user.isActive ? 'غیرفعال' : 'فعال'}
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </Table>

      <Modal $isOpen={modalOpen}>
        <ModalContent>
          <ModalHeader>
            <ModalTitle>{editingUserId ? 'ویرایش کاربر' : 'افزودن کاربر جدید'}</ModalTitle>
            <CloseButton onClick={closeModal}>×</CloseButton>
          </ModalHeader>

          <Form onSubmit={handleSubmit}>
            <FormGroup>
              <Label>نام کامل</Label>
              <Input
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                placeholder="مثال: علی احمدی"
                required
              />
            </FormGroup>

            <FormGroup>
              <Label>شماره موبایل</Label>
              <Input
                type="tel"
                value={formData.mobile}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                placeholder="09123456789"
                pattern="09[0-9]{9}"
                required
              />
            </FormGroup>

            <FormGroup>
              <Label>ایمیل (اختیاری)</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="example@email.com"
              />
            </FormGroup>

            <FormGroup>
              <Label>رمز عبور {editingUserId && '(اختیاری - فقط در صورت تغییر)'}</Label>
              <Input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder={editingUserId ? 'خالی بگذارید اگر نمی‌خواهید تغییر دهید' : 'حداقل 6 کاراکتر'}
                minLength={6}
                required={!editingUserId}
              />
            </FormGroup>

            <FormGroup>
              <Label>نقش</Label>
              <Select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value as 'admin' | 'user' })}
              >
                <option value="user">کاربر</option>
                <option value="admin">مدیر</option>
              </Select>
            </FormGroup>

            <ModalActions>
              <Button type="button" onClick={closeModal}>
                انصراف
              </Button>
              <Button type="submit" $variant="success">
                {editingUserId ? 'ذخیره تغییرات' : 'افزودن کاربر'}
              </Button>
            </ModalActions>
          </Form>
        </ModalContent>
      </Modal>
    </UsersContainer>
  );
};

export default Users;

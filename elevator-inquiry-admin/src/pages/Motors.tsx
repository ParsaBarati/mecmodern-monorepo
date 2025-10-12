import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motorsAPI } from '../services/api';
import { Motor } from '../types';

const MotorsContainer = styled.div`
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
  font-family: 'Yekan Bakh', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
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
  font-family: 'Yekan Bakh', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;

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
  font-family: 'Yekan Bakh', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
`;

const TableCell = styled.td`
  padding: 16px;
  border-bottom: 1px solid #dee2e6;
  font-family: 'Yekan Bakh', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
`;

const StatusBadge = styled.span<{ $isActive: boolean }>`
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 500;
  background: ${props => props.$isActive ? '#d4edda' : '#f8d7da'};
  color: ${props => props.$isActive ? '#155724' : '#721c24'};
  font-family: 'Yekan Bakh', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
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
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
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

const FormRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Label = styled.label`
  font-weight: 500;
  color: #333;
  font-family: 'Yekan Bakh', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
`;

const Input = styled.input`
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.9rem;
  direction: rtl !important;
  text-align: right !important;
  font-family: 'Yekan Bakh', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
`;

const Select = styled.select`
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.9rem;
  direction: rtl !important;
  text-align: right !important;
  font-family: 'Yekan Bakh', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
`;

const TextArea = styled.textarea`
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.9rem;
  resize: vertical;
  min-height: 80px;
  direction: rtl !important;
  text-align: right !important;
  font-family: 'Yekan Bakh', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
`;

const ModalActions = styled.div`
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: 20px;
`;

const Motors: React.FC = () => {
  const [motors, setMotors] = useState<Motor[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMotor, setEditingMotor] = useState<Motor | null>(null);
  const [formData, setFormData] = useState<Partial<Motor>>({});

  useEffect(() => {
    fetchMotors();
  }, []);

  const fetchMotors = async () => {
    try {
      const response = await motorsAPI.getAll();
      setMotors(response);
    } catch (error) {
      console.error('Error fetching motors:', error);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (motor?: Motor) => {
    if (motor) {
      setEditingMotor(motor);
      setFormData(motor);
    } else {
      setEditingMotor(null);
      setFormData({
        brand: '',
        model: '',
        system: 'geared',
        speedMin: 0,
        speedMax: 0,
        ratedLoadMin: 0,
        ratedLoadMax: 0,
        totalRiseMin: 0,
        totalRiseMax: 0,
        sheaveDiaMinMm: 0,
        sheaveDiaMaxMm: 0,
        ropeCountMin: 0,
        ropeCountMax: 0,
        powerKw: 0,
        price: 0,
        currency: 'IRT',
        stock: 0,
        isActive: true
      });
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingMotor(null);
    setFormData({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingMotor) {
        await motorsAPI.update(editingMotor.id, formData);
      } else {
        await motorsAPI.create(formData);
      }
      closeModal();
      fetchMotors();
    } catch (error) {
      console.error('Error saving motor:', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('آیا مطمئن هستید که می‌خواهید این موتور را حذف کنید؟')) {
      try {
        await motorsAPI.delete(id);
        fetchMotors();
      } catch (error) {
        console.error('Error deleting motor:', error);
      }
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fa-IR').format(price) + ' ریال';
  };

  if (loading) {
    return <div>در حال بارگذاری...</div>;
  }

  return (
    <MotorsContainer>
      <Header>
        <Title>مدیریت موتورها</Title>
        <Button $variant="primary" onClick={() => openModal()}>
          افزودن موتور جدید
        </Button>
      </Header>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHeaderCell>برند</TableHeaderCell>
            <TableHeaderCell>مدل</TableHeaderCell>
            <TableHeaderCell>سیستم</TableHeaderCell>
            <TableHeaderCell>سرعت</TableHeaderCell>
            <TableHeaderCell>قدرت</TableHeaderCell>
            <TableHeaderCell>قیمت</TableHeaderCell>
            <TableHeaderCell>موجودی</TableHeaderCell>
            <TableHeaderCell>وضعیت</TableHeaderCell>
            <TableHeaderCell>عملیات</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <tbody>
          {motors.map((motor) => (
            <TableRow key={motor.id}>
              <TableCell>{motor.brand}</TableCell>
              <TableCell>{motor.model}</TableCell>
              <TableCell>{motor.system === 'geared' ? 'گیربکس' : 'گیرلس'}</TableCell>
              <TableCell>{motor.speedMin} - {motor.speedMax} m/s</TableCell>
              <TableCell>{motor.powerKw} kW</TableCell>
              <TableCell>{formatPrice(motor.price)}</TableCell>
              <TableCell>{motor.stock}</TableCell>
              <TableCell>
                <StatusBadge $isActive={motor.isActive}>
                  {motor.isActive ? 'فعال' : 'غیرفعال'}
                </StatusBadge>
              </TableCell>
              <TableCell>
                <Button $variant="primary" onClick={() => openModal(motor)}>
                  ویرایش
                </Button>
                <Button $variant="danger" onClick={() => handleDelete(motor.id)}>
                  حذف
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </Table>

      <Modal $isOpen={modalOpen}>
        <ModalContent>
          <ModalHeader>
            <ModalTitle>
              {editingMotor ? 'ویرایش موتور' : 'افزودن موتور جدید'}
            </ModalTitle>
            <CloseButton onClick={closeModal}>×</CloseButton>
          </ModalHeader>

          <Form onSubmit={handleSubmit}>
            <FormRow>
              <FormGroup>
                <Label>برند</Label>
                <Input
                  value={formData.brand || ''}
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  required
                />
              </FormGroup>
              <FormGroup>
                <Label>مدل</Label>
                <Input
                  value={formData.model || ''}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  required
                />
              </FormGroup>
            </FormRow>

            <FormRow>
              <FormGroup>
                <Label>سیستم</Label>
                <Select
                  value={formData.system || 'geared'}
                  onChange={(e) => setFormData({ ...formData, system: e.target.value as 'geared' | 'gearless' })}
                >
                  <option value="geared">گیربکس</option>
                  <option value="gearless">گیرلس</option>
                </Select>
              </FormGroup>
              <FormGroup>
                <Label>قدرت (kW)</Label>
                <Input
                  type="number"
                  value={formData.powerKw || ''}
                  onChange={(e) => setFormData({ ...formData, powerKw: parseFloat(e.target.value) })}
                  required
                />
              </FormGroup>
            </FormRow>

            <FormRow>
              <FormGroup>
                <Label>حداقل سرعت (m/s)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={formData.speedMin || ''}
                  onChange={(e) => setFormData({ ...formData, speedMin: parseFloat(e.target.value) })}
                  required
                />
              </FormGroup>
              <FormGroup>
                <Label>حداکثر سرعت (m/s)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={formData.speedMax || ''}
                  onChange={(e) => setFormData({ ...formData, speedMax: parseFloat(e.target.value) })}
                  required
                />
              </FormGroup>
            </FormRow>

            <FormRow>
              <FormGroup>
                <Label>قیمت (ریال)</Label>
                <Input
                  type="number"
                  value={formData.price || ''}
                  onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) })}
                  required
                />
              </FormGroup>
              <FormGroup>
                <Label>موجودی</Label>
                <Input
                  type="number"
                  value={formData.stock || ''}
                  onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) })}
                  required
                />
              </FormGroup>
            </FormRow>

            <FormGroup>
              <Label>یادداشت</Label>
              <TextArea
                value={formData.notes || ''}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </FormGroup>

            <ModalActions>
              <Button type="button" onClick={closeModal}>
                انصراف
              </Button>
              <Button type="submit" $variant="success">
                {editingMotor ? 'ذخیره تغییرات' : 'افزودن موتور'}
              </Button>
            </ModalActions>
          </Form>
        </ModalContent>
      </Modal>
    </MotorsContainer>
  );
};

export default Motors;

import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { ropesAPI } from '../services/api';

const RopesContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  font-family: 'Yekan Bakh', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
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
`;

const Input = styled.input`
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

interface Rope {
  id: number;
  brand: string;
  ropeDiaMm: number;
  pricePerMeter: number;
  currency: string;
  stock: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

const Ropes: React.FC = () => {
  const [ropes, setRopes] = useState<Rope[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRope, setEditingRope] = useState<Rope | null>(null);
  const [formData, setFormData] = useState<Partial<Rope>>({});

  useEffect(() => {
    fetchRopes();
  }, []);

  const fetchRopes = async () => {
    try {
      const response = await ropesAPI.getAll();
      setRopes(response);
    } catch (error) {
      console.error('Error fetching ropes:', error);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (rope?: Rope) => {
    if (rope) {
      setEditingRope(rope);
      setFormData(rope);
    } else {
      setEditingRope(null);
      setFormData({
        brand: '',
        ropeDiaMm: 0,
        pricePerMeter: 0,
        currency: 'IRT',
        stock: 0,
        isActive: true
      });
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingRope(null);
    setFormData({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingRope) {
        await ropesAPI.update(editingRope.id, formData);
      } else {
        await ropesAPI.create(formData);
      }
      closeModal();
      fetchRopes();
    } catch (error) {
      console.error('Error saving rope:', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('آیا مطمئن هستید که می‌خواهید این طناب را حذف کنید؟')) {
      try {
        await ropesAPI.delete(id);
        fetchRopes();
      } catch (error) {
        console.error('Error deleting rope:', error);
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
    <RopesContainer>
      <Header>
        <Title>مدیریت طناب‌ها</Title>
        <Button $variant="primary" onClick={() => openModal()}>
          افزودن طناب جدید
        </Button>
      </Header>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHeaderCell>برند</TableHeaderCell>
            <TableHeaderCell>قطر طناب (میلی‌متر)</TableHeaderCell>
            <TableHeaderCell>قیمت هر متر</TableHeaderCell>
            <TableHeaderCell>موجودی (متر)</TableHeaderCell>
            <TableHeaderCell>وضعیت</TableHeaderCell>
            <TableHeaderCell>عملیات</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <tbody>
          {ropes.map((rope) => (
            <TableRow key={rope.id}>
              <TableCell>{rope.brand}</TableCell>
              <TableCell>{rope.ropeDiaMm}</TableCell>
              <TableCell>{formatPrice(rope.pricePerMeter)}</TableCell>
              <TableCell>{rope.stock}</TableCell>
              <TableCell>
                <StatusBadge $isActive={rope.isActive}>
                  {rope.isActive ? 'فعال' : 'غیرفعال'}
                </StatusBadge>
              </TableCell>
              <TableCell>
                <Button $variant="primary" onClick={() => openModal(rope)}>
                  ویرایش
                </Button>
                <Button $variant="danger" onClick={() => handleDelete(rope.id)}>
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
              {editingRope ? 'ویرایش طناب' : 'افزودن طناب جدید'}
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
                <Label>قطر طناب (میلی‌متر)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={formData.ropeDiaMm || ''}
                  onChange={(e) => setFormData({ ...formData, ropeDiaMm: parseFloat(e.target.value) })}
                  required
                />
              </FormGroup>
            </FormRow>

            <FormRow>
              <FormGroup>
                <Label>قیمت هر متر (ریال)</Label>
                <Input
                  type="number"
                  value={formData.pricePerMeter || ''}
                  onChange={(e) => setFormData({ ...formData, pricePerMeter: parseInt(e.target.value) })}
                  required
                />
              </FormGroup>
              <FormGroup>
                <Label>موجودی (متر)</Label>
                <Input
                  type="number"
                  value={formData.stock || ''}
                  onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) })}
                  required
                />
              </FormGroup>
            </FormRow>

            <ModalActions>
              <Button type="button" onClick={closeModal}>
                انصراف
              </Button>
              <Button type="submit" $variant="success">
                {editingRope ? 'ذخیره تغییرات' : 'افزودن طناب'}
              </Button>
            </ModalActions>
          </Form>
        </ModalContent>
      </Modal>
    </RopesContainer>
  );
};

export default Ropes;

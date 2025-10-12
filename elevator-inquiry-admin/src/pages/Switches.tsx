import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { switchesAPI } from '../services/api';

const SwitchesContainer = styled.div`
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

interface Switch {
  id: number;
  model: string;
  type: string;
  price: number;
  currency: string;
  stock: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

const Switches: React.FC = () => {
  const [switches, setSwitches] = useState<Switch[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSwitch, setEditingSwitch] = useState<Switch | null>(null);
  const [formData, setFormData] = useState<Partial<Switch>>({});

  useEffect(() => {
    fetchSwitches();
  }, []);

  const fetchSwitches = async () => {
    try {
      const response = await switchesAPI.getAll();
      setSwitches(response);
    } catch (error) {
      console.error('Error fetching switches:', error);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (switchItem?: Switch) => {
    if (switchItem) {
      setEditingSwitch(switchItem);
      setFormData(switchItem);
    } else {
      setEditingSwitch(null);
      setFormData({
        model: '',
        type: 'Limit Switch',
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
    setEditingSwitch(null);
    setFormData({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingSwitch) {
        await switchesAPI.update(editingSwitch.id, formData);
      } else {
        await switchesAPI.create(formData);
      }
      closeModal();
      fetchSwitches();
    } catch (error) {
      console.error('Error saving switch:', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('آیا مطمئن هستید که می‌خواهید این سوئیچ را حذف کنید؟')) {
      try {
        await switchesAPI.delete(id);
        fetchSwitches();
      } catch (error) {
        console.error('Error deleting switch:', error);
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
    <SwitchesContainer>
      <Header>
        <Title>مدیریت سوئیچ‌ها</Title>
        <Button $variant="primary" onClick={() => openModal()}>
          افزودن سوئیچ جدید
        </Button>
      </Header>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHeaderCell>مدل</TableHeaderCell>
            <TableHeaderCell>نوع</TableHeaderCell>
            <TableHeaderCell>قیمت</TableHeaderCell>
            <TableHeaderCell>موجودی</TableHeaderCell>
            <TableHeaderCell>وضعیت</TableHeaderCell>
            <TableHeaderCell>عملیات</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <tbody>
          {switches.map((switchItem) => (
            <TableRow key={switchItem.id}>
              <TableCell>{switchItem.model}</TableCell>
              <TableCell>{switchItem.type}</TableCell>
              <TableCell>{formatPrice(switchItem.price)}</TableCell>
              <TableCell>{switchItem.stock}</TableCell>
              <TableCell>
                <StatusBadge $isActive={switchItem.isActive}>
                  {switchItem.isActive ? 'فعال' : 'غیرفعال'}
                </StatusBadge>
              </TableCell>
              <TableCell>
                <Button $variant="primary" onClick={() => openModal(switchItem)}>
                  ویرایش
                </Button>
                <Button $variant="danger" onClick={() => handleDelete(switchItem.id)}>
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
              {editingSwitch ? 'ویرایش سوئیچ' : 'افزودن سوئیچ جدید'}
            </ModalTitle>
            <CloseButton onClick={closeModal}>×</CloseButton>
          </ModalHeader>

          <Form onSubmit={handleSubmit}>
            <FormRow>
              <FormGroup>
                <Label>مدل</Label>
                <Input
                  value={formData.model || ''}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  required
                />
              </FormGroup>
              <FormGroup>
                <Label>نوع</Label>
                <Select
                  value={formData.type || 'Limit Switch'}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                  <option value="Limit Switch">سوئیچ محدودیت</option>
                  <option value="Proximity Switch">سوئیچ مجاورت</option>
                  <option value="Emergency Switch">سوئیچ اضطراری</option>
                  <option value="Door Switch">سوئیچ درب</option>
                  <option value="Level Switch">سوئیچ سطح</option>
                </Select>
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

            <ModalActions>
              <Button type="button" onClick={closeModal}>
                انصراف
              </Button>
              <Button type="submit" $variant="success">
                {editingSwitch ? 'ذخیره تغییرات' : 'افزودن سوئیچ'}
              </Button>
            </ModalActions>
          </Form>
        </ModalContent>
      </Modal>
    </SwitchesContainer>
  );
};

export default Switches;

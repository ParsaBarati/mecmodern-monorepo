import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { inquiriesAPI } from '../services/api';
import { Inquiry } from '../types';

const InquiriesContainer = styled.div`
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

const Filters = styled.div`
  display: flex;
  gap: 10px;
  align-items: center;
`;

const Select = styled.select`
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.9rem;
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

const StatusBadge = styled.span<{ status: string }>`
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 500;
  background: ${props => {
    switch (props.status) {
      case 'pending': return '#fff3cd';
      case 'reviewed': return '#d1ecf1';
      case 'quoted': return '#d4edda';
      case 'approved': return '#d4edda';
      case 'rejected': return '#f8d7da';
      default: return '#e9ecef';
    }
  }};
  color: ${props => {
    switch (props.status) {
      case 'pending': return '#856404';
      case 'reviewed': return '#0c5460';
      case 'quoted': return '#155724';
      case 'approved': return '#155724';
      case 'rejected': return '#721c24';
      default: return '#495057';
    }
  }};
`;

const ActionButton = styled.button<{ $variant?: string }>`
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.8rem;
  margin-left: 5px;
  background: ${props => {
    switch (props.$variant) {
      case 'primary': return '#007bff';
      case 'success': return '#28a745';
      case 'warning': return '#ffc107';
      case 'danger': return '#dc3545';
      default: return '#6c757d';
    }
  }};
  color: white;

  &:hover {
    opacity: 0.8;
  }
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
  max-width: 700px;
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

const FormGroup = styled.div`
  margin-bottom: 16px;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #333;
`;

const TextArea = styled.textarea`
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.9rem;
  resize: vertical;
  min-height: 100px;
`;

const ModalActions = styled.div`
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: 20px;
`;

const Inquiries: React.FC = () => {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetchInquiries();
  }, [statusFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchInquiries = async () => {
    console.log('🔍 Fetching inquiries...', { statusFilter });
    try {
      const response = await inquiriesAPI.getAll(1, 100, statusFilter || undefined);
      console.log('📥 Response:', response);
      if (response.success && response.data) {
        console.log('✅ Inquiries:', response.data.inquiries);
        setInquiries(response.data.inquiries);
      } else {
        console.warn('⚠️ No data in response:', response);
      }
    } catch (error) {
      console.error('❌ Error fetching inquiries:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    if (!selectedInquiry || !newStatus) return;

    try {
      await inquiriesAPI.updateStatus(selectedInquiry.id, newStatus, notes);
      alert('وضعیت استعلام با موفقیت به‌روزرسانی شد');
      setModalOpen(false);
      setSelectedInquiry(null);
      setNewStatus('');
      setNotes('');
      fetchInquiries();
    } catch (error) {
      console.error('Error updating status:', error);
      alert('خطا در به‌روزرسانی وضعیت');
    }
  };

  const openStatusModal = (inquiry: Inquiry) => {
    setSelectedInquiry(inquiry);
    setNewStatus(inquiry.status);
    setNotes(inquiry.adminNote || '');
    setModalOpen(true);
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'در انتظار بررسی';
      case 'in_progress': return 'در حال بررسی';
      case 'approved': return 'تأیید شده';
      case 'rejected': return 'رد شده';
      case 'completed': return 'تکمیل شده';
      default: return status;
    }
  };

  // Helper function to format invoice types (handles both array and string)
  const formatInvoiceTypes = (inquiry: Inquiry): string => {
    const types = inquiry.formData?.invoiceTypes || inquiry.invoiceTypes;
    
    if (!types) return 'نامشخص';
    
    // If it's an array, join it
    if (Array.isArray(types)) {
      return types.map(type => {
        if (type === 'door_rail') return 'درب و ریل';
        if (type === 'mechanical') return 'مکانیک کاری';
        if (type === 'installation') return 'نصب و راه‌اندازی';
        return type;
      }).join(' + ');
    }
    
    // If it's a string (comma-separated), split and join
    if (typeof types === 'string') {
      return types.split(',').map(type => {
        type = type.trim();
        if (type === 'door_rail') return 'درب و ریل';
        if (type === 'mechanical') return 'مکانیک کاری';
        if (type === 'installation') return 'نصب و راه‌اندازی';
        return type;
      }).join(' + ');
    }
    
    return 'نامشخص';
  };

  if (loading) {
    return <div>در حال بارگذاری...</div>;
  }

  return (
    <InquiriesContainer>
      <Header>
        <Title>مدیریت استعلام‌ها</Title>
        <Filters>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">همه وضعیت‌ها</option>
            <option value="pending">در انتظار بررسی</option>
            <option value="in_progress">در حال بررسی</option>
            <option value="approved">تأیید شده</option>
            <option value="rejected">رد شده</option>
            <option value="completed">تکمیل شده</option>
          </Select>
          <span style={{ marginRight: '1rem', color: '#6c757d' }}>
            تعداد: {inquiries.length} استعلام
          </span>
        </Filters>
      </Header>

      {inquiries.length === 0 && !loading && (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#6c757d' }}>
          <h3>هیچ استعلامی یافت نشد</h3>
          <p>Console را چک کنید (F12) برای بررسی خطاها</p>
        </div>
      )}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHeaderCell>شماره استعلام</TableHeaderCell>
            <TableHeaderCell>نام کاربر</TableHeaderCell>
            <TableHeaderCell>شماره تماس</TableHeaderCell>
            <TableHeaderCell>نوع درخواست</TableHeaderCell>
            <TableHeaderCell>مبلغ کل</TableHeaderCell>
            <TableHeaderCell>وضعیت</TableHeaderCell>
            <TableHeaderCell>تاریخ</TableHeaderCell>
            <TableHeaderCell>عملیات</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <tbody>
          {inquiries.map((inquiry) => (
            <TableRow key={inquiry.id}>
              <TableCell>{inquiry.inquiryNumber || inquiry.id}</TableCell>
              <TableCell>
                {inquiry.user?.fullName || '-'}
              </TableCell>
              <TableCell>
                {inquiry.user?.mobile || inquiry.contactPhone || '-'}
              </TableCell>
              <TableCell>
                {formatInvoiceTypes(inquiry)}
              </TableCell>
              <TableCell>
                {inquiry.totalPrice ? new Intl.NumberFormat('fa-IR').format(inquiry.totalPrice) + ' ریال' : '-'}
              </TableCell>
              <TableCell>
                <StatusBadge status={inquiry.status}>
                  {getStatusText(inquiry.status)}
                </StatusBadge>
              </TableCell>
              <TableCell>
                {new Date(inquiry.createdAt).toLocaleDateString('fa-IR')}
              </TableCell>
              <TableCell>
                <ActionButton $variant="primary" onClick={() => openStatusModal(inquiry)}>
                  ویرایش
                </ActionButton>
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </Table>

      <Modal $isOpen={modalOpen}>
        <ModalContent>
          <ModalHeader>
            <ModalTitle>ویرایش وضعیت استعلام</ModalTitle>
            <CloseButton onClick={() => setModalOpen(false)}>×</CloseButton>
          </ModalHeader>

          {selectedInquiry && (
            <>
              <FormGroup>
                <Label>شماره استعلام</Label>
                <div>{selectedInquiry.inquiryNumber || selectedInquiry.id}</div>
              </FormGroup>

              <FormGroup>
                <Label>نام کاربر</Label>
                <div>
                  {selectedInquiry.user?.fullName || '-'}
                </div>
              </FormGroup>

              <FormGroup>
                <Label>شماره تماس</Label>
                <div>{selectedInquiry.user?.mobile || '-'}</div>
              </FormGroup>

              <FormGroup>
                <Label>نوع درخواست</Label>
                <div>
                  {formatInvoiceTypes(selectedInquiry)}
                </div>
              </FormGroup>

              <FormGroup>
                <Label>مبلغ کل</Label>
                <div>
                  {selectedInquiry.totalPrice 
                    ? new Intl.NumberFormat('fa-IR').format(selectedInquiry.totalPrice) + ' ریال'
                    : '-'}
                </div>
              </FormGroup>

              {/* Door and Rail Section */}
              {selectedInquiry.formData?.doorType && (
                <>
                  <div style={{ marginTop: '24px', marginBottom: '16px', paddingTop: '16px', borderTop: '2px solid #e9ecef' }}>
                    <h4 style={{ marginBottom: '16px', color: '#495057' }}>درب و ریل</h4>
                    
                    <FormGroup>
                      <Label>نوع درب</Label>
                      <div>
                        {selectedInquiry.formData.doorType === 'auto' ? 'اتومات' : 
                         selectedInquiry.formData.doorType === 'semi' ? 'نیمه اتومات' : 
                         selectedInquiry.formData.doorType || '-'}
                      </div>
                    </FormGroup>

                    {selectedInquiry.formData.railModel && (
                      <FormGroup>
                        <Label>مدل ریل</Label>
                        <div>{selectedInquiry.formData.railModel}</div>
                      </FormGroup>
                    )}

                    {selectedInquiry.formData.railType && (
                      <FormGroup>
                        <Label>نوع ریل</Label>
                        <div>{selectedInquiry.formData.railType}</div>
                      </FormGroup>
                    )}

                    {selectedInquiry.formData.railCountry && (
                      <FormGroup>
                        <Label>کشور سازنده ریل</Label>
                        <div>{selectedInquiry.formData.railCountry}</div>
                      </FormGroup>
                    )}

                    {(selectedInquiry.formData.railUnit || selectedInquiry.formData.selectedRailUnit) && (
                      <FormGroup>
                        <Label>واحد ریل</Label>
                        <div>{selectedInquiry.formData.railUnit || selectedInquiry.formData.selectedRailUnit}</div>
                      </FormGroup>
                    )}

                    {selectedInquiry.formData.selectedRailUnitPrice && (
                      <FormGroup>
                        <Label>قیمت واحد ریل</Label>
                        <div>
                          {new Intl.NumberFormat('fa-IR').format(Number(selectedInquiry.formData.selectedRailUnitPrice))} ریال
                        </div>
                      </FormGroup>
                    )}

                    {selectedInquiry.formData.railQuantity && (
                      <FormGroup>
                        <Label>تعداد ریل (محاسبه شده)</Label>
                        <div>
                          {new Intl.NumberFormat('fa-IR', { 
                            minimumFractionDigits: 1, 
                            maximumFractionDigits: 1 
                          }).format(Number(selectedInquiry.formData.railQuantity))}
                        </div>
                      </FormGroup>
                    )}

                    {selectedInquiry.formData.railTotalPrice && (
                      <FormGroup>
                        <Label>قیمت کل ریل</Label>
                        <div>
                          {new Intl.NumberFormat('fa-IR').format(Math.round(Number(selectedInquiry.formData.railTotalPrice)))} ریال
                        </div>
                      </FormGroup>
                    )}
                  </div>
                </>
              )}

              <FormGroup>
                <Label>وضعیت جدید</Label>
                <Select value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                  <option value="pending">در انتظار بررسی</option>
                  <option value="in_progress">در حال بررسی</option>
                  <option value="approved">تأیید شده</option>
                  <option value="rejected">رد شده</option>
                  <option value="completed">تکمیل شده</option>
                </Select>
              </FormGroup>

              <FormGroup>
                <Label>یادداشت ادمین</Label>
                <TextArea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="یادداشت‌های مربوط به این استعلام..."
                />
              </FormGroup>

              <ModalActions>
                <ActionButton onClick={() => setModalOpen(false)}>
                  انصراف
                </ActionButton>
                <ActionButton $variant="success" onClick={handleStatusUpdate}>
                  ذخیره تغییرات
                </ActionButton>
              </ModalActions>
            </>
          )}
        </ModalContent>
      </Modal>
    </InquiriesContainer>
  );
};

export default Inquiries;

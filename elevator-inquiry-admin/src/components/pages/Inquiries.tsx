'use client';

import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { inquiriesAPI } from '../../services/api';
import { Inquiry } from '../../types';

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
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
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

  const openDetailsModal = (inquiry: Inquiry) => {
    setSelectedInquiry(inquiry);
    setDetailsModalOpen(true);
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
                <ActionButton $variant="primary" onClick={() => openDetailsModal(inquiry)}>
                  مشاهده جزئیات
                </ActionButton>
                <ActionButton $variant="success" onClick={() => openStatusModal(inquiry)} style={{ marginRight: '5px' }}>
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

      {/* Modal for viewing full inquiry details */}
      <Modal $isOpen={detailsModalOpen}>
        <ModalContent style={{ maxWidth: '900px', maxHeight: '90vh' }}>
          <ModalHeader>
            <ModalTitle>جزئیات کامل استعلام #{selectedInquiry?.inquiryNumber || selectedInquiry?.id}</ModalTitle>
            <CloseButton onClick={() => setDetailsModalOpen(false)}>×</CloseButton>
          </ModalHeader>

          {selectedInquiry && (
            <div style={{ maxHeight: '80vh', overflowY: 'auto' }}>
              {/* اطلاعات کاربر */}
              <div style={{ marginBottom: '24px', paddingBottom: '16px', borderBottom: '2px solid #e9ecef' }}>
                <h3 style={{ marginBottom: '16px', color: '#495057' }}>اطلاعات کاربر</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <FormGroup>
                    <Label>نام کامل</Label>
                    <div>{selectedInquiry.user?.fullName || selectedInquiry.formData?.fullName || '-'}</div>
                  </FormGroup>
                  <FormGroup>
                    <Label>شماره تماس</Label>
                    <div>{selectedInquiry.user?.mobile || selectedInquiry.formData?.mobileNumber || selectedInquiry.contactPhone || '-'}</div>
                  </FormGroup>
                </div>
              </div>

              {/* اطلاعات ساختمان */}
              {(selectedInquiry.formData?.buildingType || selectedInquiry.formData?.floors || selectedInquiry.formData?.stops ||
                selectedInquiry.formData?.floorHeight || selectedInquiry.formData?.pitDepth || selectedInquiry.formData?.hasEngineRoom) && (
                <div style={{ marginBottom: '24px', paddingBottom: '16px', borderBottom: '2px solid #e9ecef' }}>
                  <h3 style={{ marginBottom: '16px', color: '#495057' }}>اطلاعات ساختمان</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    {selectedInquiry.formData.buildingType && (
                      <FormGroup>
                        <Label>نوع ساختمان</Label>
                        <div>{selectedInquiry.formData.buildingType}</div>
                      </FormGroup>
                    )}
                    {selectedInquiry.formData.floors && (
                      <FormGroup>
                        <Label>تعداد طبقات</Label>
                        <div>{selectedInquiry.formData.floors}</div>
                      </FormGroup>
                    )}
                    {selectedInquiry.formData.stops && (
                      <FormGroup>
                        <Label>تعداد توقف</Label>
                        <div>{selectedInquiry.formData.stops}</div>
                      </FormGroup>
                    )}
                    {selectedInquiry.formData.floorHeight && (
                      <FormGroup>
                        <Label>ارتفاع میانگین طبقات (متر)</Label>
                        <div>{selectedInquiry.formData.floorHeight}</div>
                      </FormGroup>
                    )}
                    {selectedInquiry.formData.pitDepth && (
                      <FormGroup>
                        <Label>طول چاله آسانسور (متر)</Label>
                        <div>{selectedInquiry.formData.pitDepth}</div>
                      </FormGroup>
                    )}
                    {selectedInquiry.formData.hasEngineRoom && (
                      <FormGroup>
                        <Label>موتورخانه</Label>
                        <div>{selectedInquiry.formData.hasEngineRoom === 'yes' ? 'دارد' : 'ندارد'}</div>
                      </FormGroup>
                    )}
                    {selectedInquiry.formData.hasTwoDoors && (
                      <FormGroup>
                        <Label>کابین 2 درب</Label>
                        <div>{selectedInquiry.formData.hasTwoDoors === 'yes' ? 'بله' : 'خیر'}</div>
                      </FormGroup>
                    )}
                    {selectedInquiry.formData.capacity && (
                      <FormGroup>
                        <Label>ظرفیت (نفر)</Label>
                        <div>{selectedInquiry.formData.capacity}</div>
                      </FormGroup>
                    )}
                    {selectedInquiry.formData.speed && (
                      <FormGroup>
                        <Label>سرعت (متر بر ثانیه)</Label>
                        <div>{selectedInquiry.formData.speed}</div>
                      </FormGroup>
                    )}
                  </div>
                </div>
              )}

              {/* اطلاعات ریل */}
              {(selectedInquiry.formData?.railType || selectedInquiry.formData?.railVariant || selectedInquiry.formData?.railCountry) && (
                <div style={{ marginBottom: '24px', paddingBottom: '16px', borderBottom: '2px solid #e9ecef' }}>
                  <h3 style={{ marginBottom: '16px', color: '#495057' }}>اطلاعات ریل</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    {selectedInquiry.formData.railType && (
                      <FormGroup>
                        <Label>نوع ریل</Label>
                        <div>{selectedInquiry.formData.railType}</div>
                      </FormGroup>
                    )}
                    {selectedInquiry.formData.railVariant && (
                      <FormGroup>
                        <Label>نوع ریل (سوپرساورا/معمولی)</Label>
                        <div>{selectedInquiry.formData.railVariant}</div>
                      </FormGroup>
                    )}
                    {selectedInquiry.formData.railCountry && (
                      <FormGroup>
                        <Label>کشور سازنده</Label>
                        <div>{selectedInquiry.formData.railCountry}</div>
                      </FormGroup>
                    )}
                    {selectedInquiry.formData.railUnit && (
                      <FormGroup>
                        <Label>واحد</Label>
                        <div>{selectedInquiry.formData.railUnit}</div>
                      </FormGroup>
                    )}
                    {selectedInquiry.formData.railQuantity && (
                      <FormGroup>
                        <Label>تعداد</Label>
                        <div>{new Intl.NumberFormat('fa-IR').format(Number(selectedInquiry.formData.railQuantity))}</div>
                      </FormGroup>
                    )}
                    {(selectedInquiry.formData.railPrice || selectedInquiry.formData.selectedRailUnitPrice) && (
                      <FormGroup>
                        <Label>قیمت واحد (ریال)</Label>
                        <div>
                          {new Intl.NumberFormat('fa-IR').format(Number(selectedInquiry.formData.railPrice || selectedInquiry.formData.selectedRailUnitPrice))} ریال
                        </div>
                      </FormGroup>
                    )}
                    {selectedInquiry.formData.railTotalPrice && (
                      <FormGroup>
                        <Label>قیمت کل (ریال)</Label>
                        <div>
                          {new Intl.NumberFormat('fa-IR').format(Math.round(Number(selectedInquiry.formData.railTotalPrice)))} ریال
                        </div>
                      </FormGroup>
                    )}
                  </div>
                </div>
              )}

              {/* اطلاعات درب طبقات */}
              {(selectedInquiry.formData?.floorDoorType || selectedInquiry.formData?.selectedFloorDoorId || selectedInquiry.formData?.selectedHingedDoorId) && (
                <div style={{ marginBottom: '24px', paddingBottom: '16px', borderBottom: '2px solid #e9ecef' }}>
                  <h3 style={{ marginBottom: '16px', color: '#495057' }}>اطلاعات درب طبقات</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    {selectedInquiry.formData.floorDoorType && (
                      <FormGroup>
                        <Label>نوع درب</Label>
                        <div>
                          {selectedInquiry.formData.floorDoorType === 'automatic' ? 'اتوماتیک' :
                           selectedInquiry.formData.floorDoorType === 'hinged' ? 'لولایی' :
                           selectedInquiry.formData.floorDoorType === 'combined' ? 'ترکیبی' :
                           selectedInquiry.formData.floorDoorType}
                        </div>
                      </FormGroup>
                    )}
                    {(selectedInquiry.formData.totalFloorDoors || selectedInquiry.formData.stops) && (
                      <FormGroup>
                        <Label>تعداد درب طبقات</Label>
                        <div>{selectedInquiry.formData.totalFloorDoors || selectedInquiry.formData.stops || '-'}</div>
                      </FormGroup>
                    )}
                  </div>

                  {/* درب اتوماتیک */}
                  {selectedInquiry.formData.selectedFloorDoorId && (
                    <div style={{ marginTop: '16px', padding: '12px', background: '#f8f9fa', borderRadius: '8px' }}>
                      <h4 style={{ marginBottom: '12px', color: '#495057' }}>درب اتوماتیک</h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        {selectedInquiry.formData.automaticDoorProductCode && (
                          <FormGroup>
                            <Label>کد کالا</Label>
                            <div>{selectedInquiry.formData.automaticDoorProductCode}</div>
                          </FormGroup>
                        )}
                        {selectedInquiry.formData.automaticDoorDescription && (
                          <FormGroup>
                            <Label>شرح کالا</Label>
                            <div>{selectedInquiry.formData.automaticDoorDescription}</div>
                          </FormGroup>
                        )}
                        {selectedInquiry.formData.automaticDoorUnit && (
                          <FormGroup>
                            <Label>واحد</Label>
                            <div>{selectedInquiry.formData.automaticDoorUnit}</div>
                          </FormGroup>
                        )}
                        {selectedInquiry.formData.automaticDoorType && (
                          <FormGroup>
                            <Label>نوع درب</Label>
                            <div>{selectedInquiry.formData.automaticDoorType}</div>
                          </FormGroup>
                        )}
                        {selectedInquiry.formData.automaticDoorSize && (
                          <FormGroup>
                            <Label>سایز</Label>
                            <div>{selectedInquiry.formData.automaticDoorSize}</div>
                          </FormGroup>
                        )}
                        {selectedInquiry.formData.automaticDoorHeight && (
                          <FormGroup>
                            <Label>ارتفاع</Label>
                            <div>{selectedInquiry.formData.automaticDoorHeight}</div>
                          </FormGroup>
                        )}
                        {selectedInquiry.formData.automaticDoorBrand && (
                          <FormGroup>
                            <Label>برند</Label>
                            <div>{selectedInquiry.formData.automaticDoorBrand}</div>
                          </FormGroup>
                        )}
                        {selectedInquiry.formData.automaticDoorLeaves && (
                          <FormGroup>
                            <Label>تعداد لت درب</Label>
                            <div>{selectedInquiry.formData.automaticDoorLeaves}</div>
                          </FormGroup>
                        )}
                        {selectedInquiry.formData.automaticDoorDirection && (
                          <FormGroup>
                            <Label>جهت بازشو</Label>
                            <div>{selectedInquiry.formData.automaticDoorDirection}</div>
                          </FormGroup>
                        )}
                        {selectedInquiry.formData.automaticDoorPrice && (
                          <FormGroup>
                            <Label>قیمت واحد (ریال)</Label>
                            <div>
                              {new Intl.NumberFormat('fa-IR').format(Number(selectedInquiry.formData.automaticDoorPrice))} ریال
                            </div>
                          </FormGroup>
                        )}
                        {selectedInquiry.formData.automaticDoorPrice && (selectedInquiry.formData.totalFloorDoors || selectedInquiry.formData.stops) && (
                          <FormGroup>
                            <Label>قیمت کل (ریال)</Label>
                            <div>
                              {new Intl.NumberFormat('fa-IR').format(
                                Number(selectedInquiry.formData.automaticDoorPrice) * 
                                Number(selectedInquiry.formData.totalFloorDoors || selectedInquiry.formData.stops || 0)
                              )} ریال
                            </div>
                          </FormGroup>
                        )}
                      </div>
                    </div>
                  )}

                  {/* درب لولایی */}
                  {selectedInquiry.formData.selectedHingedDoorId && (
                    <div style={{ marginTop: '16px', padding: '12px', background: '#f8f9fa', borderRadius: '8px' }}>
                      <h4 style={{ marginBottom: '12px', color: '#495057' }}>درب لولایی</h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        {selectedInquiry.formData.hingedDoorProductCode && (
                          <FormGroup>
                            <Label>کد کالا</Label>
                            <div>{selectedInquiry.formData.hingedDoorProductCode}</div>
                          </FormGroup>
                        )}
                        {selectedInquiry.formData.hingedDoorDescription && (
                          <FormGroup>
                            <Label>شرح کالا</Label>
                            <div>{selectedInquiry.formData.hingedDoorDescription}</div>
                          </FormGroup>
                        )}
                        {selectedInquiry.formData.hingedDoorUnit && (
                          <FormGroup>
                            <Label>واحد</Label>
                            <div>{selectedInquiry.formData.hingedDoorUnit}</div>
                          </FormGroup>
                        )}
                        {selectedInquiry.formData.hingedDoorType && (
                          <FormGroup>
                            <Label>نوع درب</Label>
                            <div>{selectedInquiry.formData.hingedDoorType}</div>
                          </FormGroup>
                        )}
                        {selectedInquiry.formData.hingedDoorSize && (
                          <FormGroup>
                            <Label>سایز</Label>
                            <div>{selectedInquiry.formData.hingedDoorSize}</div>
                          </FormGroup>
                        )}
                        {selectedInquiry.formData.hingedDoorHeight && (
                          <FormGroup>
                            <Label>ارتفاع</Label>
                            <div>{selectedInquiry.formData.hingedDoorHeight}</div>
                          </FormGroup>
                        )}
                        {selectedInquiry.formData.hingedDoorBrand && (
                          <FormGroup>
                            <Label>برند</Label>
                            <div>{selectedInquiry.formData.hingedDoorBrand}</div>
                          </FormGroup>
                        )}
                        {selectedInquiry.formData.hingedDoorDesign && (
                          <FormGroup>
                            <Label>طرح درب</Label>
                            <div>{selectedInquiry.formData.hingedDoorDesign}</div>
                          </FormGroup>
                        )}
                        {selectedInquiry.formData.hingedDoorDirection && (
                          <FormGroup>
                            <Label>جهت بازشو</Label>
                            <div>{selectedInquiry.formData.hingedDoorDirection}</div>
                          </FormGroup>
                        )}
                        {selectedInquiry.formData.hingedDoorPrice && (
                          <FormGroup>
                            <Label>قیمت واحد (ریال)</Label>
                            <div>
                              {new Intl.NumberFormat('fa-IR').format(Number(selectedInquiry.formData.hingedDoorPrice))} ریال
                            </div>
                          </FormGroup>
                        )}
                        {selectedInquiry.formData.hingedDoorPrice && (selectedInquiry.formData.totalFloorDoors || selectedInquiry.formData.stops) && (
                          <FormGroup>
                            <Label>قیمت کل (ریال)</Label>
                            <div>
                              {new Intl.NumberFormat('fa-IR').format(
                                Number(selectedInquiry.formData.hingedDoorPrice) * 
                                Number(selectedInquiry.formData.totalFloorDoors || selectedInquiry.formData.stops || 0)
                              )} ریال
                            </div>
                          </FormGroup>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* متعلقات */}
              {((selectedInquiry.formData?.bracket_t5 || selectedInquiry.formData?.bracket_t9 || 
                selectedInquiry.formData?.loghme_t5 || selectedInquiry.formData?.loghme_t9 ||
                selectedInquiry.formData?.pashtband_t5 || selectedInquiry.formData?.pashtband_t9 ||
                selectedInquiry.formData?.screw_8 || selectedInquiry.formData?.screw_10 || selectedInquiry.formData?.screw_12) ||
                (selectedInquiry.formData?.accessories && Array.isArray(selectedInquiry.formData.accessories) && selectedInquiry.formData.accessories.length > 0)) && (
                <div style={{ marginBottom: '24px', paddingBottom: '16px', borderBottom: '2px solid #e9ecef' }}>
                  <h3 style={{ marginBottom: '16px', color: '#495057' }}>متعلقات</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                    {selectedInquiry.formData.bracket_t9 && Number(selectedInquiry.formData.bracket_t9) > 0 && (
                      <FormGroup>
                        <Label>براکت T9 (براکت کابین)</Label>
                        <div>
                          تعداد: {new Intl.NumberFormat('fa-IR').format(Number(selectedInquiry.formData.bracket_t9))}
                        </div>
                      </FormGroup>
                    )}
                    {selectedInquiry.formData.bracket_t5 && Number(selectedInquiry.formData.bracket_t5) > 0 && (
                      <FormGroup>
                        <Label>براکت T5 (براکت وزنه)</Label>
                        <div>
                          تعداد: {new Intl.NumberFormat('fa-IR').format(Number(selectedInquiry.formData.bracket_t5))}
                        </div>
                      </FormGroup>
                    )}
                    {selectedInquiry.formData.loghme_t9 && Number(selectedInquiry.formData.loghme_t9) > 0 && (
                      <FormGroup>
                        <Label>لقمه T9</Label>
                        <div>تعداد: {new Intl.NumberFormat('fa-IR').format(Number(selectedInquiry.formData.loghme_t9))}</div>
                      </FormGroup>
                    )}
                    {selectedInquiry.formData.loghme_t5 && Number(selectedInquiry.formData.loghme_t5) > 0 && (
                      <FormGroup>
                        <Label>لقمه T5</Label>
                        <div>تعداد: {new Intl.NumberFormat('fa-IR').format(Number(selectedInquiry.formData.loghme_t5))}</div>
                      </FormGroup>
                    )}
                    {selectedInquiry.formData.pashtband_t5 && Number(selectedInquiry.formData.pashtband_t5) > 0 && (
                      <FormGroup>
                        <Label>پشت‌بند T5</Label>
                        <div>
                          تعداد: {new Intl.NumberFormat('fa-IR').format(Number(selectedInquiry.formData.pashtband_t5))}
                          {selectedInquiry.formData.pashtbandT5Price && (
                            <div style={{ fontSize: '0.85rem', color: '#6c757d', marginTop: '4px' }}>
                              قیمت واحد: {new Intl.NumberFormat('fa-IR').format(Number(selectedInquiry.formData.pashtbandT5Price))} ریال
                            </div>
                          )}
                        </div>
                      </FormGroup>
                    )}
                    {selectedInquiry.formData.pashtband_t9 && Number(selectedInquiry.formData.pashtband_t9) > 0 && (
                      <FormGroup>
                        <Label>پشت‌بند T9</Label>
                        <div>
                          تعداد: {new Intl.NumberFormat('fa-IR').format(Number(selectedInquiry.formData.pashtband_t9))}
                          {selectedInquiry.formData.pashtbandT9Price && (
                            <div style={{ fontSize: '0.85rem', color: '#6c757d', marginTop: '4px' }}>
                              قیمت واحد: {new Intl.NumberFormat('fa-IR').format(Number(selectedInquiry.formData.pashtbandT9Price))} ریال
                            </div>
                          )}
                        </div>
                      </FormGroup>
                    )}
                    {selectedInquiry.formData.screw_8 && Number(selectedInquiry.formData.screw_8) > 0 && (
                      <FormGroup>
                        <Label>پیچ نمره ۸</Label>
                        <div>تعداد: {new Intl.NumberFormat('fa-IR').format(Number(selectedInquiry.formData.screw_8))}</div>
                      </FormGroup>
                    )}
                    {selectedInquiry.formData.screw_10 && Number(selectedInquiry.formData.screw_10) > 0 && (
                      <FormGroup>
                        <Label>پیچ نمره ۱۰</Label>
                        <div>تعداد: {new Intl.NumberFormat('fa-IR').format(Number(selectedInquiry.formData.screw_10))}</div>
                      </FormGroup>
                    )}
                    {selectedInquiry.formData.screw_12 && Number(selectedInquiry.formData.screw_12) > 0 && (
                      <FormGroup>
                        <Label>پیچ نمره ۱۲</Label>
                        <div>تعداد: {new Intl.NumberFormat('fa-IR').format(Number(selectedInquiry.formData.screw_12))}</div>
                      </FormGroup>
                    )}
                  </div>

                  {/* متعلقات از آرایه accessories */}
                  {selectedInquiry.formData?.accessories && Array.isArray(selectedInquiry.formData.accessories) && selectedInquiry.formData.accessories.length > 0 && (
                    <div style={{ marginTop: '16px', padding: '12px', background: '#f0f0f0', borderRadius: '8px' }}>
                      <h4 style={{ marginBottom: '12px', color: '#495057' }}>متعلقات اضافی</h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                        {selectedInquiry.formData.accessories
                          .filter((acc: any) => acc.quantity > 0)
                          .map((accessory: any, index: number) => (
                            <FormGroup key={index}>
                              <Label>{accessory.name || accessory.description || 'متعلقات'}</Label>
                              <div>
                                تعداد: {new Intl.NumberFormat('fa-IR').format(Number(accessory.quantity || 0))} {accessory.unit || 'عدد'}
                                {accessory.basePrice && (
                                  <div style={{ fontSize: '0.85rem', color: '#6c757d', marginTop: '4px' }}>
                                    قیمت واحد: {new Intl.NumberFormat('fa-IR').format(Number(accessory.basePrice || accessory.unitPrice || 0))} ریال
                                  </div>
                                )}
                                {accessory.totalPrice && (
                                  <div style={{ fontSize: '0.85rem', color: '#28a745', marginTop: '4px', fontWeight: 'bold' }}>
                                    قیمت کل: {new Intl.NumberFormat('fa-IR').format(Number(accessory.totalPrice))} ریال
                                  </div>
                                )}
                              </div>
                            </FormGroup>
                          ))}
                      </div>
                    </div>
                  )}

                  {/* متعلقات محاسبه شده */}
                  {selectedInquiry.formData?.calculatedParts?.parts && typeof selectedInquiry.formData.calculatedParts.parts === 'object' && (
                    <div style={{ marginTop: '16px', padding: '12px', background: '#e8f4fd', borderRadius: '8px' }}>
                      <h4 style={{ marginBottom: '12px', color: '#495057' }}>متعلقات محاسبه شده</h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                        {Object.entries(selectedInquiry.formData.calculatedParts.parts)
                          .filter(([_, partData]: [string, any]) => partData && typeof partData === 'object' && partData.quantity > 0)
                          .map(([partName, partData]: [string, any], index: number) => (
                            <FormGroup key={index}>
                              <Label>{partData.itemName || partData.name || partName}</Label>
                              <div>
                                تعداد: {new Intl.NumberFormat('fa-IR').format(Number(partData.quantity || 0))} {partData.unit || 'عدد'}
                                {partData.unitPrice && (
                                  <div style={{ fontSize: '0.85rem', color: '#6c757d', marginTop: '4px' }}>
                                    قیمت واحد: {new Intl.NumberFormat('fa-IR').format(Number(partData.unitPrice))} ریال
                                  </div>
                                )}
                                {partData.totalPrice && (
                                  <div style={{ fontSize: '0.85rem', color: '#28a745', marginTop: '4px', fontWeight: 'bold' }}>
                                    قیمت کل: {new Intl.NumberFormat('fa-IR').format(Number(partData.totalPrice))} ریال
                                  </div>
                                )}
                              </div>
                            </FormGroup>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* اطلاعات موتور */}
              {selectedInquiry.formData?.motorPrice && (
                <div style={{ marginBottom: '24px', paddingBottom: '16px', borderBottom: '2px solid #e9ecef' }}>
                  <h3 style={{ marginBottom: '16px', color: '#495057' }}>اطلاعات موتور</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    {selectedInquiry.formData.mechanicalBrand && (
                      <FormGroup>
                        <Label>برند موتور</Label>
                        <div>{selectedInquiry.formData.mechanicalBrand}</div>
                      </FormGroup>
                    )}
                    {selectedInquiry.formData.capacity && (
                      <FormGroup>
                        <Label>ظرفیت</Label>
                        <div>{selectedInquiry.formData.capacity} نفر</div>
                      </FormGroup>
                    )}
                    {selectedInquiry.formData.motorPrice && (
                      <FormGroup>
                        <Label>قیمت موتور (ریال)</Label>
                        <div>
                          {new Intl.NumberFormat('fa-IR').format(Number(selectedInquiry.formData.motorPrice))} ریال
                        </div>
                      </FormGroup>
                    )}
                  </div>
                </div>
              )}

              {/* اطلاعات نصب و راه‌اندازی */}
              {(selectedInquiry.formData?.installationType || selectedInquiry.formData?.installationBrand || 
                selectedInquiry.formData?.installationPhase || selectedInquiry.formData?.warrantyPeriod) && (
                <div style={{ marginBottom: '24px', paddingBottom: '16px', borderBottom: '2px solid #e9ecef' }}>
                  <h3 style={{ marginBottom: '16px', color: '#495057' }}>اطلاعات نصب و راه‌اندازی</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    {selectedInquiry.formData.installationType && (
                      <FormGroup>
                        <Label>نوع نصب</Label>
                        <div>{selectedInquiry.formData.installationType}</div>
                      </FormGroup>
                    )}
                    {selectedInquiry.formData.installationBrand && (
                      <FormGroup>
                        <Label>برند نصب</Label>
                        <div>{selectedInquiry.formData.installationBrand}</div>
                      </FormGroup>
                    )}
                    {selectedInquiry.formData.installationPhase && (
                      <FormGroup>
                        <Label>فاز نصب</Label>
                        <div>{selectedInquiry.formData.installationPhase}</div>
                      </FormGroup>
                    )}
                    {selectedInquiry.formData.warrantyPeriod && (
                      <FormGroup>
                        <Label>دوره گارانتی</Label>
                        <div>{selectedInquiry.formData.warrantyPeriod}</div>
                      </FormGroup>
                    )}
                    {selectedInquiry.formData.installationStartDate && (
                      <FormGroup>
                        <Label>تاریخ شروع نصب</Label>
                        <div>{new Date(selectedInquiry.formData.installationStartDate).toLocaleDateString('fa-IR')}</div>
                      </FormGroup>
                    )}
                  </div>
                </div>
              )}

              {/* خلاصه مالی */}
              {selectedInquiry.totalPrice && (
                <div style={{ marginTop: '24px', padding: '16px', background: '#e8f4fd', borderRadius: '8px' }}>
                  <h3 style={{ marginBottom: '16px', color: '#495057' }}>خلاصه مالی</h3>
                  <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#007bff' }}>
                    مبلغ کل: {new Intl.NumberFormat('fa-IR').format(selectedInquiry.totalPrice)} ریال
                  </div>
                </div>
              )}

              {/* یادداشت ادمین */}
              {selectedInquiry.adminNote && (
                <div style={{ marginTop: '24px', padding: '12px', background: '#fff3cd', borderRadius: '8px' }}>
                  <Label>یادداشت ادمین</Label>
                  <div style={{ marginTop: '8px', color: '#856404' }}>{selectedInquiry.adminNote}</div>
                </div>
              )}
            </div>
          )}

          <ModalActions>
            <ActionButton onClick={() => setDetailsModalOpen(false)}>
              بستن
            </ActionButton>
          </ModalActions>
        </ModalContent>
      </Modal>
    </InquiriesContainer>
  );
};

export default Inquiries;

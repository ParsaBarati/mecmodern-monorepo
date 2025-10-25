import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { ProfessionalCard, ProfessionalButton, Icon } from '../components/ui';
import RegisterStep from '../components/steps/RegisterStep';

const PageContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
`;

const Header = styled.div`
  text-align: center;
  margin-bottom: 3rem;
`;

const PageTitle = styled.h1`
  color: #667eea;
  font-size: 2.5rem;
  margin-bottom: 1rem;
  font-weight: 700;
`;

const PageSubtitle = styled.p`
  color: #6c757d;
  font-size: 1.1rem;
`;

const ActionsContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  margin-bottom: 3rem;
`;

const ActionCard = styled.div`
  background: ${props => props.bgColor || 'white'};
  border: 2px solid ${props => props.borderColor || '#e1e5e9'};
  border-radius: 16px;
  padding: 2rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
    border-color: ${props => props.hoverBorderColor || '#667eea'};
  }
`;

const ActionIcon = styled.div`
  font-size: 3rem;
  margin-bottom: 1rem;
`;

const ActionTitle = styled.h3`
  color: #495057;
  margin-bottom: 0.5rem;
  font-weight: 700;
`;

const ActionDescription = styled.p`
  color: #6c757d;
  font-size: 0.95rem;
  margin: 0;
`;

const InquiriesGrid = styled.div`
  display: grid;
  gap: 1.5rem;
`;

const InquiryCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border-right: 4px solid ${props => getStatusColor(props.status)};
  transition: all 0.3s ease;

  &:hover {
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
    transform: translateX(-4px);
  }
`;

const InquiryHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  flex-wrap: wrap;
  gap: 1rem;
`;

const InquiryId = styled.div`
  font-size: 0.9rem;
  color: #6c757d;
`;

const StatusBadge = styled.span`
  display: inline-block;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
  background: ${props => getStatusBg(props.status)};
  color: ${props => getStatusColor(props.status)};
`;

const InquiryDetails = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
`;

const DetailItem = styled.div`
  display: flex;
  flex-direction: column;
`;

const DetailLabel = styled.span`
  font-size: 0.85rem;
  color: #6c757d;
  margin-bottom: 0.25rem;
`;

const DetailValue = styled.span`
  font-weight: 600;
  color: #495057;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 4rem 2rem;
  color: #6c757d;
`;

const EmptyIcon = styled.div`
  font-size: 4rem;
  margin-bottom: 1rem;
  opacity: 0.5;
`;

const EmptyText = styled.p`
  font-size: 1.1rem;
  margin-bottom: 2rem;
`;

// Helper functions for status colors
const getStatusColor = (status) => {
  switch (status) {
    case 'pending':
      return '#fbbf24';
    case 'in_progress':
      return '#3b82f6';
    case 'approved':
      return '#10b981';
    case 'rejected':
      return '#ef4444';
    case 'completed':
      return '#8b5cf6';
    case 'cancelled':
      return '#6c757d';
    default:
      return '#6c757d';
  }
};

const getStatusBg = (status) => {
  switch (status) {
    case 'pending':
      return '#fef3c7';
    case 'in_progress':
      return '#dbeafe';
    case 'approved':
      return '#d1fae5';
    case 'rejected':
      return '#fee2e2';
    case 'completed':
      return '#ede9fe';
    case 'cancelled':
      return '#f3f4f6';
    default:
      return '#f3f4f6';
  }
};

const getStatusText = (status) => {
  switch (status) {
    case 'pending':
      return 'در انتظار بررسی';
    case 'in_progress':
      return 'در حال بررسی';
    case 'approved':
      return 'تأیید شده';
    case 'rejected':
      return 'رد شده';
    case 'completed':
      return 'تکمیل شده';
    case 'cancelled':
      return 'لغو شده';
    default:
      console.warn('⚠️ Unknown status:', status);
      return 'نامشخص';
  }
};

const InquiriesPage = () => {
  const navigate = useNavigate();
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('actions'); // 'actions' or 'list'
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Check if user is logged in
  useEffect(() => {
    const token = localStorage.getItem('userToken');
    const userData = localStorage.getItem('userData');
    setIsLoggedIn(!!token && !!userData);
  }, []);

  // Load user data
  const userData = JSON.parse(localStorage.getItem('userData') || '{}');

  const handleNewInquiry = () => {
    navigate('/inquiry/new');
  };

  const handleRegisterComplete = (user) => {
    console.log('✅ Registration complete, user logged in:', user);
    setIsLoggedIn(true);
    // Reload to update App.js isLoggedIn state
    window.location.reload();
  };

  // Fetch inquiries
  useEffect(() => {
    if (view === 'list') {
      fetchInquiries();
    }
  }, [view]);

  const fetchInquiries = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('userToken');
      const response = await fetch(
        `${process.env.REACT_APP_API_URL || 'http://localhost:5522'}/api/inquiries/my-inquiries`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        console.log('📥 User Inquiries Response:', data);
        console.log('📊 Inquiries Array:', data.inquiries);
        if (data.inquiries && data.inquiries.length > 0) {
          console.log('🔍 First Inquiry:', data.inquiries[0]);
          console.log('🔍 First Inquiry Status:', data.inquiries[0].status);
        }
        setInquiries(data.inquiries || []);
      }
    } catch (error) {
      console.error('Error fetching inquiries:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  // If not logged in, show RegisterStep
  if (!isLoggedIn) {
    return (
      <PageContainer>
        <RegisterStep onRegisterComplete={handleRegisterComplete} />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <Header>
        <PageTitle>سامانه استعلام آسانسور</PageTitle>
        <PageSubtitle>
          خوش آمدید {userData.fullName}
        </PageSubtitle>
      </Header>

      {view === 'actions' ? (
        <ActionsContainer>
          <ActionCard
            bgColor="linear-gradient(135deg, #f8f9ff 0%, #e8f4fd 100%)"
            borderColor="#667eea"
            hoverBorderColor="#764ba2"
            onClick={handleNewInquiry}
          >
            <ActionIcon>✨</ActionIcon>
            <ActionTitle>استعلام جدید</ActionTitle>
            <ActionDescription>
              شروع فرآیند ثبت استعلام جدید برای آسانسور
            </ActionDescription>
          </ActionCard>

          <ActionCard
            bgColor="linear-gradient(135deg, #f0f8f0 0%, #e8f5e8 100%)"
            borderColor="#28a745"
            hoverBorderColor="#20c997"
            onClick={() => setView('list')}
          >
            <ActionIcon>📋</ActionIcon>
            <ActionTitle>استعلام‌های شما</ActionTitle>
            <ActionDescription>
              مشاهده و پیگیری استعلام‌های ثبت شده
            </ActionDescription>
          </ActionCard>
        </ActionsContainer>
      ) : (
        <>
          <div style={{ marginBottom: '2rem' }}>
            <ProfessionalButton
              variant="secondary"
              onClick={() => setView('actions')}
              icon={<Icon name="arrowRight" size="medium" />}
              iconPosition="right"
            >
              بازگشت
            </ProfessionalButton>
          </div>

          <ProfessionalCard
            title="استعلام‌های شما"
            subtitle="لیست استعلام‌های ثبت شده و وضعیت آن‌ها"
            icon={<Icon name="list" size="xl" />}
            iconVariant="primary"
            elevation="medium"
          >
            {loading ? (
              <div style={{ textAlign: 'center', padding: '2rem' }}>
                در حال بارگذاری...
              </div>
            ) : inquiries.length === 0 ? (
              <EmptyState>
                <EmptyIcon>📭</EmptyIcon>
                <EmptyText>هنوز استعلامی ثبت نکرده‌اید</EmptyText>
                <ProfessionalButton variant="primary" onClick={handleNewInquiry}>
                  ثبت اولین استعلام
                </ProfessionalButton>
              </EmptyState>
            ) : (
              <InquiriesGrid>
                {inquiries.map((inquiry) => (
                  <InquiryCard key={inquiry.id} status={inquiry.status}>
                    <InquiryHeader>
                      <InquiryId>
                        شماره استعلام: {inquiry.inquiryNumber || inquiry.id}
                      </InquiryId>
                    </InquiryHeader>

                    <InquiryDetails>
                      <DetailItem>
                        <DetailLabel>وضعیت</DetailLabel>
                        <DetailValue>
                          <StatusBadge status={inquiry.status}>
                            {getStatusText(inquiry.status)}
                          </StatusBadge>
                        </DetailValue>
                      </DetailItem>
                      <DetailItem>
                        <DetailLabel>تاریخ ثبت</DetailLabel>
                        <DetailValue>{formatDate(inquiry.createdAt)}</DetailValue>
                      </DetailItem>
                      <DetailItem>
                        <DetailLabel>نوع درخواست</DetailLabel>
                        <DetailValue>
                          {(() => {
                            // Handle both array and string formats
                            if (Array.isArray(inquiry.invoiceTypes)) {
                              return inquiry.invoiceTypes.join(' + ');
                            } else if (typeof inquiry.invoiceTypes === 'string') {
                              return inquiry.invoiceTypes.split(',').map(type => {
                                // Convert to Persian labels
                                if (type === 'door_rail') return 'درب و ریل';
                                if (type === 'mechanical') return 'مکانیک کاری';
                                if (type === 'installation') return 'نصب و راه‌اندازی';
                                return type;
                              }).join(' + ');
                            } else if (inquiry.formData?.invoiceTypes) {
                              // Fallback to formData if available
                              return Array.isArray(inquiry.formData.invoiceTypes)
                                ? inquiry.formData.invoiceTypes.map(type => {
                                    if (type === 'door_rail') return 'درب و ریل';
                                    if (type === 'mechanical') return 'مکانیک کاری';
                                    if (type === 'installation') return 'نصب و راه‌اندازی';
                                    return type;
                                  }).join(' + ')
                                : '-';
                            }
                            return '-';
                          })()}
                        </DetailValue>
                      </DetailItem>
                      {inquiry.totalPrice && (
                        <DetailItem>
                          <DetailLabel>مبلغ کل (تقریبی)</DetailLabel>
                          <DetailValue>
                            {new Intl.NumberFormat('fa-IR').format(inquiry.totalPrice)} ریال
                          </DetailValue>
                        </DetailItem>
                      )}
                    </InquiryDetails>

                    {inquiry.adminNote && (
                      <div
                        style={{
                          background: '#f8f9fa',
                          padding: '0.75rem',
                          borderRadius: '8px',
                          marginTop: '1rem',
                        }}
                      >
                        <DetailLabel>یادداشت ادمین:</DetailLabel>
                        <p style={{ margin: '0.5rem 0 0 0', color: '#495057' }}>
                          {inquiry.adminNote}
                        </p>
                      </div>
                    )}
                  </InquiryCard>
                ))}
              </InquiriesGrid>
            )}
          </ProfessionalCard>
        </>
      )}
    </PageContainer>
  );
};

export default InquiriesPage;


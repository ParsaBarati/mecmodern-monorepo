'use client';

import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { dashboardAPI } from '../../services/api';
import { DashboardStats } from '../../types';

const DashboardContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
`;

const StatCard = styled.div<{ $color?: string }>`
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  border-left: 4px solid ${props => props.$color || '#667eea'};
`;

const StatTitle = styled.h3`
  margin: 0 0 8px 0;
  color: #666;
  font-size: 0.9rem;
  font-weight: 500;
`;

const StatValue = styled.div`
  font-size: 2rem;
  font-weight: 700;
  color: #333;
  margin-bottom: 8px;
`;

const StatChange = styled.div`
  font-size: 0.8rem;
  color: #28a745;
`;

const ChartsGrid = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
  margin-bottom: 30px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const ChartCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
`;

const ChartTitle = styled.h3`
  margin: 0 0 20px 0;
  color: #333;
  font-size: 1.2rem;
`;

const RecentInquiriesCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
`;

const InquiryItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;

  &:last-child {
    border-bottom: none;
  }
`;

const InquiryInfo = styled.div`
  flex: 1;
`;

const InquiryTitle = styled.div`
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
`;

const InquiryMeta = styled.div`
  font-size: 0.8rem;
  color: #666;
`;

const StatusBadge = styled.span<{ $status: string }>`
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 500;
  background: ${props => {
    switch (props.$status) {
      case 'pending': return '#fff3cd';
      case 'in_progress': return '#d1ecf1';
      case 'completed': return '#e7d4ff';
      case 'approved': return '#d4edda';
      case 'rejected': return '#f8d7da';
      default: return '#e9ecef';
    }
  }};
  color: ${props => {
    switch (props.$status) {
      case 'pending': return '#856404';
      case 'in_progress': return '#0c5460';
      case 'completed': return '#6f42c1';
      case 'approved': return '#155724';
      case 'rejected': return '#721c24';
      default: return '#495057';
    }
  }};
`;

// const COLORS = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe'];

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await dashboardAPI.getStats();
        console.log('📊 Dashboard Stats Response:', response);
        if (response.success && response.data) {
          console.log('✅ Monthly Inquiries:', response.data.monthlyInquiries);
          console.log('✅ Status Stats:', {
            total: response.data.totalInquiries,
            pending: response.data.pendingInquiries,
            reviewed: response.data.totalInquiries - response.data.pendingInquiries
          });
          setStats(response.data);
        }
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return <div>در حال بارگذاری...</div>;
  }

  if (!stats) {
    return <div>خطا در بارگذاری اطلاعات</div>;
  }

  // Status data with real values
  const reviewedCount = stats.totalInquiries - stats.pendingInquiries;
  const statusData = [
    { name: 'در انتظار', value: stats.pendingInquiries || 0, color: '#ffc107' },
    { name: 'بررسی شده', value: reviewedCount || 0, color: '#28a745' },
  ];

  // Filter out items with 0 value for better pie chart display
  const filteredStatusData = statusData.filter(item => item.value > 0);
  
  // If no data, show a placeholder
  const pieChartData = filteredStatusData.length > 0 
    ? filteredStatusData 
    : [{ name: 'بدون داده', value: 1, color: '#e0e0e0' }];

  // Use real monthly data from backend
  const monthlyData = stats.monthlyInquiries || [];

  return (
    <DashboardContainer>
      <h1 style={{ marginBottom: '30px', color: '#333' }}>داشبورد مدیریت</h1>
      
      <StatsGrid>
        <StatCard $color="#667eea">
          <StatTitle>کل استعلام‌ها</StatTitle>
          <StatValue>{stats.totalInquiries}</StatValue>
          <StatChange>+12% نسبت به ماه قبل</StatChange>
        </StatCard>
        
        <StatCard $color="#ffc107">
          <StatTitle>در انتظار بررسی</StatTitle>
          <StatValue>{stats.pendingInquiries}</StatValue>
          <StatChange>نیاز به بررسی</StatChange>
        </StatCard>
        
        <StatCard $color="#28a745">
          <StatTitle>کل کاربران</StatTitle>
          <StatValue>{stats.totalUsers}</StatValue>
          <StatChange>+5% نسبت به ماه قبل</StatChange>
        </StatCard>
      </StatsGrid>

      <ChartsGrid>
        <ChartCard>
          <ChartTitle>استعلام‌های هفته گذشته</ChartTitle>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={monthlyData} margin={{ bottom: 50, left: 10, right: 10 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="name" 
                angle={0}
                textAnchor="middle"
                height={60}
                interval={0}
                style={{ fontSize: '0.9rem', fontWeight: '500' }}
              />
              <YAxis />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                  border: '1px solid #ccc',
                  borderRadius: '8px',
                  padding: '10px'
                }}
                labelStyle={{ fontWeight: 'bold', marginBottom: '5px' }}
              />
              <Bar dataKey="inquiries" fill="#667eea" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard>
          <ChartTitle>وضعیت استعلام‌ها</ChartTitle>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieChartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${((percent as number) * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {pieChartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </ChartsGrid>

      <RecentInquiriesCard>
        <ChartTitle>آخرین استعلام‌ها</ChartTitle>
        {stats.recentInquiries.map((inquiry) => (
          <InquiryItem key={inquiry.id}>
            <InquiryInfo>
              <InquiryTitle>
                {inquiry.inquiryNumber || `#${inquiry.id}`}
                {inquiry.user?.fullName && ` - ${inquiry.user.fullName}`}
              </InquiryTitle>
              <InquiryMeta>
                {inquiry.user?.mobile || '-'} • {inquiry.formData?.invoiceTypes?.join(' + ') || inquiry.invoiceTypes?.join(' + ') || '-'} • {new Date(inquiry.createdAt).toLocaleDateString('fa-IR')}
              </InquiryMeta>
            </InquiryInfo>
            <StatusBadge $status={inquiry.status}>
              {inquiry.status === 'pending' && 'در انتظار بررسی'}
              {inquiry.status === 'in_progress' && 'در حال بررسی'}
              {inquiry.status === 'approved' && 'تأیید شده'}
              {inquiry.status === 'rejected' && 'رد شده'}
              {inquiry.status === 'completed' && 'تکمیل شده'}
            </StatusBadge>
          </InquiryItem>
        ))}
      </RecentInquiriesCard>
    </DashboardContainer>
  );
};

export default Dashboard;

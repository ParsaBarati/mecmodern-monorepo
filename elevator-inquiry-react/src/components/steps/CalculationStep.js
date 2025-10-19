import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { ProfessionalCard, Icon } from '../ui';

const StepContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 1rem;
`;

const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  text-align: center;
`;

const Spinner = styled.div`
  border: 4px solid #f3f3f3;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const ErrorContainer = styled.div`
  background: linear-gradient(135deg, #fee 0%, #fdd 100%);
  border: 2px solid #f88;
  border-radius: 12px;
  padding: 2rem;
  text-align: center;
  color: #c33;
`;

const ResultsGrid = styled.div`
  display: grid;
  gap: 2rem;
  margin-top: 2rem;
`;

const InfoSection = styled.div`
  background: linear-gradient(135deg, #f0f4ff 0%, #e8f2ff 100%);
  border-radius: 12px;
  padding: 1.5rem;
  border: 2px solid #667eea;
`;

const InfoTitle = styled.h3`
  margin: 0 0 1rem 0;
  color: #667eea;
  font-size: 1.3rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
`;

const InfoItem = styled.div`
  background: white;
  padding: 1rem;
  border-radius: 8px;
  border: 1px solid #ddd;
`;

const InfoLabel = styled.div`
  font-size: 0.85rem;
  color: #666;
  margin-bottom: 0.25rem;
`;

const InfoValue = styled.div`
  font-size: 1.2rem;
  font-weight: 600;
  color: #333;
`;

const PartsTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const TableHead = styled.thead`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
`;

const TableRow = styled.tr`
  &:nth-child(even) {
    background: #f8f9fa;
  }

  &:hover {
    background: #f0f4ff;
  }
`;

const TableHeader = styled.th`
  padding: 1rem;
  text-align: right;
  font-weight: 600;
`;

const TableCell = styled.td`
  padding: 1rem;
  text-align: right;
  border-bottom: 1px solid #dee2e6;
`;

const TotalCard = styled.div`
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
  border-radius: 12px;
  padding: 2rem;
  text-align: center;
  color: white;
  box-shadow: 0 4px 20px rgba(67, 233, 123, 0.3);
`;

const TotalLabel = styled.div`
  font-size: 1.2rem;
  margin-bottom: 0.5rem;
  opacity: 0.9;
`;

const TotalValue = styled.div`
  font-size: 2.5rem;
  font-weight: 700;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-top: 2rem;
`;

const ActionButton = styled.button`
  padding: 0.75rem 2rem;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  ${props => props.primary ? `
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 16px rgba(102, 126, 234, 0.4);
    }
  ` : `
    background: white;
    color: #667eea;
    border: 2px solid #667eea;

    &:hover {
      background: #f0f4ff;
    }
  `}

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 3rem;
  color: #999;
`;

const CalculationStep = ({ formData, updateFormData }) => {
  const [calculating, setCalculating] = useState(true);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    calculateParts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const calculateParts = async () => {
    setCalculating(true);
    setError(null);

    try {
      // Prepare input data
      const inputData = {
        capacity: parseInt(formData.capacity) || 0,
        floors: parseInt(formData.floors) || 0,
        stops: parseInt(formData.stops) || 0,
        pitDepth: parseFloat(formData.pitDepth) || 0,
        buildingType: formData.buildingType || '',
        speed: parseFloat(formData.speed) || 0,
        mechanicalCategory: formData.mechanicalCategory || '',
        heights: formData.heights || []
      };

      console.log('Sending calculation request:', inputData);

      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5522';
      const response = await fetch(`${apiUrl}/api/public/formulas/calculate-parts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(inputData)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Calculation response:', data);

      if (data.success) {
        setResults(data.data);
        updateFormData({ calculatedParts: data.data });
      } else {
        throw new Error(data.errors ? data.errors.join(', ') : 'محاسبات ناموفق بود');
      }
    } catch (err) {
      console.error('Calculation error:', err);
      setError(err.message || 'خطا در محاسبات. لطفاً دوباره تلاش کنید.');
    } finally {
      setCalculating(false);
    }
  };

  const formatNumber = (num) => {
    if (!num && num !== 0) return '-';
    return new Intl.NumberFormat('fa-IR').format(num);
  };

  const formatPrice = (price) => {
    if (!price && price !== 0) return '-';
    return `${formatNumber(price)} ریال`;
  };

  if (calculating) {
    return (
      <StepContainer>
        <ProfessionalCard title="در حال محاسبه..." elevation={2}>
          <LoadingContainer>
            <Spinner />
            <h3>لطفاً صبر کنید...</h3>
            <p>در حال محاسبه متعلقات و قیمت‌ها بر اساس اطلاعات شما</p>
          </LoadingContainer>
        </ProfessionalCard>
      </StepContainer>
    );
  }

  if (error) {
    return (
      <StepContainer>
        <ProfessionalCard title="خطا در محاسبات" elevation={2}>
          <ErrorContainer>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
            <h3>متأسفانه خطایی رخ داد</h3>
            <p>{error}</p>
            <ButtonGroup>
              <ActionButton onClick={calculateParts}>
                🔄 تلاش مجدد
              </ActionButton>
            </ButtonGroup>
          </ErrorContainer>
        </ProfessionalCard>
      </StepContainer>
    );
  }

  if (!results) {
    return (
      <StepContainer>
        <ProfessionalCard title="نتایج محاسبات" elevation={2}>
          <EmptyState>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📊</div>
            <p>نتیجه‌ای برای نمایش وجود ندارد</p>
          </EmptyState>
        </ProfessionalCard>
      </StepContainer>
    );
  }

  return (
    <StepContainer>
      <ProfessionalCard 
        title="نتایج محاسبات" 
        icon={<Icon name="check" size="large" />}
        elevation={2}
        subtitle="محاسبات بر اساس اطلاعات وارد شده"
      >
        <ResultsGrid>
          {/* Building Info Section */}
          {results.building_info && Object.keys(results.building_info).length > 0 && (
            <InfoSection>
              <InfoTitle>
                🏢 اطلاعات ساختمان
              </InfoTitle>
              <InfoGrid>
                {Object.entries(results.building_info).map(([key, value]) => (
                  <InfoItem key={key}>
                    <InfoLabel>{key}</InfoLabel>
                    <InfoValue>{formatNumber(value)}</InfoValue>
                  </InfoItem>
                ))}
              </InfoGrid>
            </InfoSection>
          )}

          {/* Parts Section */}
          {results.parts && Object.keys(results.parts).length > 0 && (
            <div>
              <h3 style={{ marginBottom: '1rem', color: '#333' }}>📦 متعلقات مورد نیاز</h3>
              <PartsTable>
                <TableHead>
                  <tr>
                    <TableHeader>نام قطعه</TableHeader>
                    <TableHeader>تعداد</TableHeader>
                    <TableHeader>قیمت واحد</TableHeader>
                    <TableHeader>قیمت کل</TableHeader>
                  </tr>
                </TableHead>
                <tbody>
                  {Object.entries(results.parts).map(([partName, partData]) => (
                    <TableRow key={partName}>
                      <TableCell>
                        <strong>{partData.itemName || partName}</strong>
                      </TableCell>
                      <TableCell>{formatNumber(partData.quantity)}</TableCell>
                      <TableCell>{formatPrice(partData.unitPrice)}</TableCell>
                      <TableCell>
                        <strong>{formatPrice(partData.totalPrice)}</strong>
                      </TableCell>
                    </TableRow>
                  ))}
                </tbody>
              </PartsTable>
            </div>
          )}

          {/* Totals Section */}
          {results.totals && (
            <TotalCard>
              <TotalLabel>💰 جمع کل قیمت</TotalLabel>
              <TotalValue>{formatPrice(results.totals.totalPrice)}</TotalValue>
            </TotalCard>
          )}

          {/* Action Buttons */}
          <ButtonGroup>
            <ActionButton onClick={calculateParts}>
              🔄 محاسبه مجدد
            </ActionButton>
          </ButtonGroup>
        </ResultsGrid>
      </ProfessionalCard>
    </StepContainer>
  );
};

export default CalculationStep;


import React from 'react';
import styled from 'styled-components';
import { formatPrice } from '../../utils/calculations';

const StepContainer = styled.div`
  max-width: 1000px;
  margin: 0 auto;
`;

const Section = styled.div`
  background: white;
  border-radius: 12px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
`;

const SectionTitle = styled.h3`
  color: #495057;
  margin-bottom: 1.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #e9ecef;
`;

const SummaryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
`;

const SummaryItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;
  margin-bottom: 0.5rem;
`;

const SummaryLabel = styled.span`
  font-weight: 500;
  color: #495057;
`;

const SummaryValue = styled.span`
  color: #667eea;
  font-weight: 600;
`;


const PartsSection = styled.div`
  background: #e8f5e8;
  border: 2px solid #28a745;
  border-radius: 12px;
  padding: 2rem;
  margin-bottom: 2rem;
`;

const PartsTitle = styled.h3`
  color: #28a745;
  margin-bottom: 1.5rem;
  text-align: center;
`;

const PartsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1rem;
`;

const PartItem = styled.div`
  background: white;
  padding: 1rem;
  border-radius: 8px;
  border: 1px solid #28a745;
`;

const PartName = styled.div`
  font-weight: bold;
  color: #28a745;
  margin-bottom: 0.5rem;
`;

const PartDetails = styled.div`
  font-size: 0.9rem;
  color: #495057;
`;

const TotalCost = styled.div`
  background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
  color: white;
  border-radius: 12px;
  padding: 2rem;
  text-align: center;
  margin-bottom: 2rem;
`;

const TotalCostTitle = styled.h2`
  color: white;
  margin-bottom: 1rem;
`;

const TotalCostValue = styled.div`
  font-size: 2rem;
  font-weight: bold;
`;

const SummaryStep = ({ formData, onSubmit }) => {
  // Calculate door price based on number of leaves
  const calculateDoorPrice = () => {
    if (formData.doorType === 'auto' && formData.doorAutoPrice && formData.doorAutoLeaves) {
      const leavesCount = parseInt(formData.doorAutoLeaves) || 1;
      return formData.doorAutoPrice * leavesCount;
    } else if (formData.doorType === 'semi' && formData.doorSemiPrice) {
      return formData.doorSemiPrice;
    }
    return 0;
  };

  // Get formatted door price
  const getFormattedDoorPrice = () => {
    const totalDoorPrice = calculateDoorPrice();
    if (totalDoorPrice > 0) {
      const currency = formData.doorType === 'auto' ? formData.doorAutoCurrency : formData.doorSemiCurrency;
      return `${totalDoorPrice.toLocaleString('fa-IR')} ${currency || 'ریال'}`;
    }
    return null;
  };

  const calculateTotalCost = () => {
    let total = 0;
    
    // Add rail cost (per meter price - actual total depends on building height)
    if (formData.railPrice) {
      total += formData.railPrice;
    }
    
    // Add door cost (based on number of leaves)
    total += calculateDoorPrice();
    
    // Add accessories cost
    if (formData.accessories && formData.accessoryType === 'with') {
      total += formData.accessories.reduce((sum, accessory) => sum + accessory.totalPrice, 0);
    }
    
    // Add calculated parts cost if available
    if (formData.calculatedParts && formData.calculatedParts.totals && formData.calculatedParts.totals.totalPrice) {
      total += formData.calculatedParts.totals.totalPrice;
    }
    
    return total;
  };

  const totalCost = calculateTotalCost();

  // Helper function to render section only if it has data
  const renderSection = (title, children, condition = true) => {
    if (!condition) return null;
    return (
      <Section>
        <SectionTitle>{title}</SectionTitle>
        {children}
      </Section>
    );
  };

  // Helper function to render item only if value exists
  const renderItem = (label, value, condition = true) => {
    if (!condition || !value) return null;
    return (
      <SummaryItem>
        <SummaryLabel>{label}:</SummaryLabel>
        <SummaryValue>{value}</SummaryValue>
      </SummaryItem>
    );
  };

  return (
    <StepContainer>
      {/* Basic Info Section */}
      {renderSection('اطلاعات کلی', (
        <SummaryGrid>
          <div>
            {renderItem('نوع درخواست', 
              formData.invoiceTypes && formData.invoiceTypes.length > 0 
                  ? formData.invoiceTypes.map(type => {
                      const typeNames = {
                        'invoice': 'صدور استعلام',
                        'door_rail': 'درب و ریل',
                        'mechanical': 'مکانیک کاری',
                        'installation': 'نصب و راه‌اندازی'
                      };
                      return typeNames[type];
                    }).join(' + ')
                : null
            )}
          </div>
        </SummaryGrid>
      ), formData.invoiceTypes && formData.invoiceTypes.length > 0)}

      {/* Door and Rail Section */}
      {renderSection('درب و ریل', (
        <SummaryGrid>
          <div>
            {renderItem('نوع درب', 
              formData.doorType 
                ? (formData.doorType === 'auto' ? 'اتومات' : 'نیمه اتومات')
                : null
            )}
            {renderItem('مدل ریل', formData.railModel)}
            {renderItem('نوع ریل', formData.railType)}
            {renderItem('کشور سازنده ریل', formData.railCountry)}
            {renderItem('قیمت ریل (به ازای متر)', formData.railPriceFormatted)}
          </div>
          <div>
            {/* Door Auto Details */}
            {formData.doorType === 'auto' && (
              <>
                {renderItem('ابعاد درب اتومات', formData.doorAutoSize)}
                {renderItem('مدل درب اتومات', formData.doorAutoModel)}
                {renderItem('شرکت سازنده', formData.doorAutoBrand)}
                {renderItem('تعداد لت درب اتومات', formData.doorAutoLeaves)}
                {renderItem('قیمت واحد درب طبقه', formData.doorAutoPriceFormatted)}
                {renderItem('قیمت کل درب طبقه (براساس تعداد لت)', getFormattedDoorPrice())}
                {renderItem('جهت درب اتومات', formData.doorAutoDirection)}
              </>
            )}
            {/* Door Semi Details */}
            {formData.doorType === 'semi' && (
              <>
                {renderItem('ابعاد درب نیمه اتومات', formData.doorSemiSize)}
                {renderItem('مدل درب نیمه اتومات', formData.doorSemiModel)}
                {renderItem('شرکت سازنده', formData.doorSemiBrand)}
                {renderItem('قیمت درب طبقه', formData.doorSemiPriceFormatted)}
                {renderItem('جهت درب نیمه اتومات', formData.doorSemiDirection)}
              </>
            )}
          </div>
        </SummaryGrid>
      ), formData.doorType)}

      {/* Mechanical Work Section */}
      {renderSection('مکانیک کاری', (
        <SummaryGrid>
          <div>
            {renderItem('دسته بندی مکانیک', 
              formData.mechanicalCategory === 'gearbox' ? 'گیربکس' : 
              formData.mechanicalCategory === 'gearless' ? 'گیرلس' : null
            )}
            {renderItem('برند مکانیک', formData.mechanicalBrand)}
            {renderItem('نوع حرکت', formData.movementType)}
          </div>
          <div>
            {renderItem('سرعت', formData.speed ? `${formData.speed} m/s` : null)}
            {renderItem('ظرفیت', formData.capacity)}
          </div>
        </SummaryGrid>
      ), formData.mechanicalCategory)}

      {/* Installation Section */}
      {renderSection('نصب و راه‌اندازی', (
        <SummaryGrid>
          <div>
            {renderItem('نوع نصب', formData.installationType)}
            {renderItem('برند نصب', formData.installationBrand)}
            {renderItem('فاز نصب', formData.installationPhase)}
          </div>
          <div>
            {renderItem('دوره گارانتی', formData.warrantyPeriod)}
            {renderItem('تاریخ شروع', formData.installationStartDate)}
          </div>
        </SummaryGrid>
      ), formData.installationType)}

      {/* Calculated Parts Section */}
      {formData.calculatedParts && formData.calculatedParts.parts && Object.keys(formData.calculatedParts.parts).length > 0 && (
        <PartsSection style={{ background: '#fff3cd', borderColor: '#ffc107' }}>
          <PartsTitle style={{ color: '#856404' }}>📊 متعلقات محاسبه شده</PartsTitle>
          
          {/* Building Info */}
          {formData.calculatedParts.building_info && Object.keys(formData.calculatedParts.building_info).length > 0 && (
            <div style={{ background: 'white', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
              <h4 style={{ color: '#856404', marginBottom: '0.5rem' }}>اطلاعات ساختمان:</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.5rem' }}>
                {Object.entries(formData.calculatedParts.building_info).map(([key, value]) => (
                  <div key={key} style={{ fontSize: '0.9rem', color: '#495057' }}>
                    <strong>{key}:</strong> {value}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Parts Grid */}
          <PartsGrid>
            {Object.entries(formData.calculatedParts.parts).map(([partName, partData]) => (
              <PartItem key={partName} style={{ borderColor: '#ffc107' }}>
                <PartName style={{ color: '#856404' }}>
                  {partData.itemName || partName}
                </PartName>
                <PartDetails>
                  {partData.quantity && `تعداد: ${new Intl.NumberFormat('fa-IR').format(partData.quantity)}`}
                  {partData.unitPrice && ` | قیمت واحد: ${formatPrice(partData.unitPrice)}`}
                  {partData.totalPrice && ` | قیمت کل: ${formatPrice(partData.totalPrice)}`}
                </PartDetails>
              </PartItem>
            ))}
          </PartsGrid>

          {/* Calculated Total */}
          {formData.calculatedParts.totals && formData.calculatedParts.totals.totalPrice > 0 && (
            <div style={{ 
              marginTop: '1rem', 
              padding: '1rem', 
              background: 'white', 
              borderRadius: '8px',
              textAlign: 'center',
              border: '2px solid #ffc107'
            }}>
              <strong style={{ color: '#856404', fontSize: '1.2rem' }}>
                💰 جمع کل محاسبه شده: {formatPrice(formData.calculatedParts.totals.totalPrice)}
              </strong>
            </div>
          )}
        </PartsSection>
      )}

      {/* Accessories Section */}
      {formData.accessoryType === 'with' && formData.accessories && formData.accessories.length > 0 && (
        <PartsSection>
          <PartsTitle>جدول متعلقات</PartsTitle>
          <PartsGrid>
            {formData.accessories
              .filter(accessory => accessory.quantity > 0) // Only show accessories with quantity > 0
              .map(accessory => (
              <PartItem key={accessory.id}>
                <PartName>{accessory.name}</PartName>
                <PartDetails>
                  تعداد: {accessory.quantity} {accessory.unit} | 
                  قیمت واحد: {formatPrice(accessory.basePrice)} | 
                  قیمت کل: {formatPrice(accessory.totalPrice)}
                </PartDetails>
              </PartItem>
            ))}
          </PartsGrid>
        </PartsSection>
      )}

      {/* Total Cost Section */}
      <TotalCost>
        <TotalCostTitle>جمع کل قیمت‌ها</TotalCostTitle>
        <TotalCostValue>{totalCost > 0 ? formatPrice(totalCost) : '0 ریال'}</TotalCostValue>
      </TotalCost>

      {/* Submit Section */}
      <Section>
        <div style={{ textAlign: 'center' }}>
          <button 
            className="btn btn-success"
            onClick={onSubmit}
            style={{ 
              padding: '15px 30px', 
              fontSize: '1.2rem',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #28a745 0%, #20c997 100%)',
              border: 'none',
              color: 'white',
              fontWeight: 'bold',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 15px rgba(40, 167, 69, 0.3)'
            }}
            onMouseOver={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 6px 20px rgba(40, 167, 69, 0.4)';
            }}
            onMouseOut={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 4px 15px rgba(40, 167, 69, 0.3)';
            }}
          >
            ارسال استعلام
          </button>
        </div>
      </Section>
    </StepContainer>
  );
};

export default SummaryStep;

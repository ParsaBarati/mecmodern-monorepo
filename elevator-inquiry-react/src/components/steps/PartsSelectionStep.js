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

const PartsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 2rem;
`;

const PartSection = styled.div`
  border: 2px solid #e9ecef;
  border-radius: 12px;
  padding: 1.5rem;
  background: #f8f9fa;
`;

const PartTitle = styled.h4`
  color: #495057;
  margin-bottom: 1rem;
  text-align: center;
`;

const PartList = styled.div`
  max-height: 300px;
  overflow-y: auto;
`;

const PartItem = styled.div`
  border: 2px solid ${props => props.selected ? '#28a745' : '#e1e5e9'};
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  background: ${props => props.selected ? '#f8fff8' : 'white'};
  
  &:hover {
    border-color: #28a745;
    transform: translateY(-1px);
  }
`;

const PartHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
`;

const PartName = styled.div`
  font-weight: bold;
  color: ${props => props.selected ? '#28a745' : '#495057'};
`;

const PartPrice = styled.div`
  color: #28a745;
  font-weight: bold;
`;

const PartDetails = styled.div`
  font-size: 0.9rem;
  color: #6c757d;
  line-height: 1.4;
`;

const CompatibilityWarning = styled.div`
  background: #fff3cd;
  border: 1px solid #ffeaa7;
  color: #856404;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
  font-size: 0.9rem;
`;

const PartsSelectionStep = ({ formData, updateFormData, catalog }) => {
  const handlePartSelection = (partType, part) => {
    updateFormData({ [partType]: part });
  };

  const isCompatible = (part, selectedMotor, partType) => {
    if (!selectedMotor || !part) return true;
    
    // Check motor-sheave compatibility
    if (partType === 'selectedSheave' && selectedMotor) {
      const motorMinDia = parseFloat(selectedMotor.sheave_dia_min_mm) || 0;
      const motorMaxDia = parseFloat(selectedMotor.sheave_dia_max_mm) || 0;
      const sheaveDia = parseFloat(part.diameter_mm) || 0;
      
      return sheaveDia >= motorMinDia && sheaveDia <= motorMaxDia;
    }
    
    // Check motor-rope compatibility
    if (partType === 'selectedRope' && selectedMotor) {
      const motorMinRopes = parseInt(selectedMotor.rope_count_min) || 0;
      const motorMaxRopes = parseInt(selectedMotor.rope_count_max) || 0;
      // This would need more complex logic based on actual rope requirements
      return true;
    }
    
    return true;
  };

  const getCompatibilityWarning = () => {
    if (formData.selectedMotor && formData.selectedSheave) {
      const motor = formData.selectedMotor;
      const sheave = formData.selectedSheave;
      const motorMinDia = parseFloat(motor.sheave_dia_min_mm) || 0;
      const motorMaxDia = parseFloat(motor.sheave_dia_max_mm) || 0;
      const sheaveDia = parseFloat(sheave.diameter_mm) || 0;
      
      if (sheaveDia < motorMinDia || sheaveDia > motorMaxDia) {
        return `فلکه انتخاب شده (${sheaveDia}mm) با محدوده موتور (${motorMinDia}-${motorMaxDia}mm) سازگار نیست.`;
      }
    }
    return null;
  };

  const renderPartList = (parts, partType, title) => {
    if (!parts || parts.length === 0) {
      return (
        <PartSection>
          <PartTitle>{title}</PartTitle>
          <div style={{ textAlign: 'center', color: '#6c757d', padding: '2rem' }}>
            داده‌ای موجود نیست
          </div>
        </PartSection>
      );
    }

    return (
      <PartSection>
        <PartTitle>{title}</PartTitle>
        <PartList>
          {parts.map(part => (
            <PartItem
              key={part.id}
              selected={formData[partType]?.id === part.id}
              onClick={() => handlePartSelection(partType, part)}
            >
              <PartHeader>
                <PartName selected={formData[partType]?.id === part.id}>
                  {part.brand || part.model || part.name}
                </PartName>
                <PartPrice>
                  {formatPrice(part.price || part.price_per_meter)}
                </PartPrice>
              </PartHeader>
              <PartDetails>
                {Object.entries(part)
                  .filter(([key, value]) => 
                    key !== 'id' && 
                    key !== 'price' && 
                    key !== 'price_per_meter' && 
                    key !== 'currency' && 
                    key !== 'stock' &&
                    value && 
                    value !== ''
                  )
                  .map(([key, value]) => (
                    <div key={key}>
                      <strong>{key}:</strong> {value}
                    </div>
                  ))
                }
              </PartDetails>
            </PartItem>
          ))}
        </PartList>
      </PartSection>
    );
  };

  const compatibilityWarning = getCompatibilityWarning();

  return (
    <StepContainer>
      {compatibilityWarning && (
        <CompatibilityWarning>
          ⚠️ {compatibilityWarning}
        </CompatibilityWarning>
      )}

      <Section>
        <SectionTitle>انتخاب قطعات</SectionTitle>
        <p style={{ color: '#6c757d', marginBottom: '2rem' }}>
          قطعات مورد نیاز برای آسانسور را انتخاب کنید. ابتدا موتور را انتخاب کنید تا فلکه‌ها و طناب‌های سازگار نمایش داده شوند.
        </p>
        
        <PartsGrid>
          {renderPartList(catalog.motors, 'selectedMotor', 'موتورها')}
          {renderPartList(catalog.sheaves, 'selectedSheave', 'فلکه‌ها')}
          {renderPartList(catalog.ropes, 'selectedRope', 'طناب‌ها')}
          {renderPartList(catalog.liners, 'selectedLiner', 'لاینرها')}
          {renderPartList(catalog.switches, 'selectedSwitch', 'سوییچ‌ها')}
          {renderPartList(catalog.drives, 'selectedDrive', 'درایوها')}
        </PartsGrid>
      </Section>

      {(formData.selectedMotor || formData.selectedSheave || formData.selectedRope) && (
        <Section>
          <SectionTitle>خلاصه قطعات انتخاب شده</SectionTitle>
          <div style={{ background: '#f8f9fa', padding: '1.5rem', borderRadius: '8px' }}>
            {formData.selectedMotor && (
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: '0.5rem 0',
                borderBottom: '1px solid #e9ecef'
              }}>
                <div>
                  <strong>موتور:</strong> {formData.selectedMotor.brand} {formData.selectedMotor.model}
                </div>
                <div style={{ color: '#28a745', fontWeight: 'bold' }}>
                  {formatPrice(formData.selectedMotor.price)}
                </div>
              </div>
            )}
            
            {formData.selectedSheave && (
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: '0.5rem 0',
                borderBottom: '1px solid #e9ecef'
              }}>
                <div>
                  <strong>فلکه:</strong> {formData.selectedSheave.model}
                </div>
                <div style={{ color: '#28a745', fontWeight: 'bold' }}>
                  {formatPrice(formData.selectedSheave.price)}
                </div>
              </div>
            )}
            
            {formData.selectedRope && (
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: '0.5rem 0',
                borderBottom: '1px solid #e9ecef'
              }}>
                <div>
                  <strong>طناب:</strong> {formData.selectedRope.brand} - {formData.selectedRope.rope_dia_mm}mm
                </div>
                <div style={{ color: '#28a745', fontWeight: 'bold' }}>
                  {formatPrice(formData.selectedRope.price_per_meter)}/متر
                </div>
              </div>
            )}
            
            {formData.selectedDrive && (
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: '0.5rem 0',
                borderBottom: '1px solid #e9ecef'
              }}>
                <div>
                  <strong>درایو:</strong> {formData.selectedDrive.model}
                </div>
                <div style={{ color: '#28a745', fontWeight: 'bold' }}>
                  {formatPrice(formData.selectedDrive.price)}
                </div>
              </div>
            )}
          </div>
        </Section>
      )}
    </StepContainer>
  );
};

export default PartsSelectionStep;

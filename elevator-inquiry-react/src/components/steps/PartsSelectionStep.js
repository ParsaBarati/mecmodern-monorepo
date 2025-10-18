import React, { useState, useMemo } from 'react';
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

const FilterContainer = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
  align-items: center;
  flex-wrap: wrap;
`;

const FilterLabel = styled.label`
  font-weight: 600;
  color: #495057;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const FilterSelect = styled.select`
  padding: 8px 12px;
  border: 2px solid #e9ecef;
  border-radius: 6px;
  font-family: 'Yekan Bakh', sans-serif;
  font-size: 0.95rem;
  transition: border-color 0.3s;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: #667eea;
  }
`;

const PartsSelectionStep = ({ formData, updateFormData, catalog }) => {
  const [countryFilter, setCountryFilter] = useState('all');
  
  const handlePartSelection = (partType, part) => {
    updateFormData({ [partType]: part });
  };

  // Filter motors based on mechanical category and country
  const filteredMotors = useMemo(() => {
    if (!catalog.motors) return [];
    
    let filtered = catalog.motors;

    // Filter by mechanical category (geared/gearless)
    if (formData.mechanicalCategory) {
      const systemType = formData.mechanicalCategory === 'gearbox' ? 'geared' : 'gearless';
      filtered = filtered.filter(motor => motor.system === systemType);
    }

    // Filter by country
    if (countryFilter !== 'all') {
      filtered = filtered.filter(motor => motor.country === countryFilter);
    }

    return filtered;
  }, [catalog.motors, formData.mechanicalCategory, countryFilter]);

  // Get unique countries from motors
  const availableCountries = useMemo(() => {
    if (!catalog.motors) return [];
    const countries = new Set(catalog.motors
      .filter(motor => motor.country)
      .map(motor => motor.country)
    );
    return Array.from(countries).sort();
  }, [catalog.motors]);

  const isCompatible = (part, selectedMotor, partType) => {
    if (!selectedMotor || !part) return true;
    
    // Check motor-sheave compatibility
    if (partType === 'selectedSheave' && selectedMotor) {
      const motorMinDia = parseFloat(selectedMotor.sheaveDiaMinMm || selectedMotor.sheave_dia_min_mm) || 0;
      const motorMaxDia = parseFloat(selectedMotor.sheaveDiaMaxMm || selectedMotor.sheave_dia_max_mm) || 0;
      const sheaveDia = parseFloat(part.diameterMm || part.diameter_mm) || 0;
      
      return sheaveDia >= motorMinDia && sheaveDia <= motorMaxDia;
    }
    
    // Check motor-rope compatibility
    if (partType === 'selectedRope' && selectedMotor) {
      const motorMinRopes = parseInt(selectedMotor.ropeCountMin || selectedMotor.rope_count_min) || 0;
      const motorMaxRopes = parseInt(selectedMotor.ropeCountMax || selectedMotor.rope_count_max) || 0;
      // This would need more complex logic based on actual rope requirements
      return true;
    }
    
    return true;
  };

  const getCompatibilityWarning = () => {
    if (formData.selectedMotor && formData.selectedSheave) {
      const motor = formData.selectedMotor;
      const sheave = formData.selectedSheave;
      const motorMinDia = parseFloat(motor.sheaveDiaMinMm || motor.sheave_dia_min_mm) || 0;
      const motorMaxDia = parseFloat(motor.sheaveDiaMaxMm || motor.sheave_dia_max_mm) || 0;
      const sheaveDia = parseFloat(sheave.diameterMm || sheave.diameter_mm) || 0;
      
      if (sheaveDia < motorMinDia || sheaveDia > motorMaxDia) {
        return `فلکه انتخاب شده (${sheaveDia}mm) با محدوده موتور (${motorMinDia}-${motorMaxDia}mm) سازگار نیست.`;
      }
    }
    return null;
  };

  const renderPartList = (parts, partType, title, showFilters = false) => {
    if (!parts || parts.length === 0) {
      return (
        <PartSection>
          <PartTitle>{title}</PartTitle>
          {showFilters && partType === 'selectedMotor' && (
            <FilterContainer>
              <FilterLabel>
                🌍 کشور سازنده:
                <FilterSelect 
                  value={countryFilter} 
                  onChange={(e) => setCountryFilter(e.target.value)}
                >
                  <option value="all">همه کشورها</option>
                  {availableCountries.map(country => (
                    <option key={country} value={country}>{country}</option>
                  ))}
                </FilterSelect>
              </FilterLabel>
            </FilterContainer>
          )}
          <div style={{ textAlign: 'center', color: '#6c757d', padding: '2rem' }}>
            {formData.mechanicalCategory 
              ? 'موتوری با این مشخصات موجود نیست' 
              : 'ابتدا نوع سیستم مکانیک کاری را انتخاب کنید'}
          </div>
        </PartSection>
      );
    }

    return (
      <PartSection>
        <PartTitle>{title}</PartTitle>
        {showFilters && partType === 'selectedMotor' && (
          <FilterContainer>
            <FilterLabel>
              🌍 کشور سازنده:
              <FilterSelect 
                value={countryFilter} 
                onChange={(e) => setCountryFilter(e.target.value)}
              >
                <option value="all">همه کشورها</option>
                {availableCountries.map(country => (
                  <option key={country} value={country}>{country}</option>
                ))}
              </FilterSelect>
            </FilterLabel>
            {formData.mechanicalCategory && (
              <div style={{ 
                padding: '8px 12px', 
                background: '#e8f4fd', 
                borderRadius: '6px',
                fontSize: '0.9rem',
                color: '#0066cc'
              }}>
                ⚙️ نوع سیستم: {formData.mechanicalCategory === 'gearbox' ? 'گیربکس' : 'گیرلس'}
              </div>
            )}
          </FilterContainer>
        )}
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
                  {formatPrice(part.price || part.pricePerMeter || part.price_per_meter)}
                </PartPrice>
              </PartHeader>
              <PartDetails>
                {/* Display key motor information first */}
                {partType === 'selectedMotor' && (
                  <>
                    {part.system && (
                      <div>
                        <strong>سیستم:</strong> {part.system === 'geared' ? 'گیربکس' : 'گیرلس'}
                      </div>
                    )}
                    {part.country && (
                      <div>
                        <strong>کشور:</strong> {part.country}
                      </div>
                    )}
                    {(part.speedMin || part.speed_min) && (
                      <div>
                        <strong>سرعت:</strong> {part.speedMin || part.speed_min} - {part.speedMax || part.speed_max} m/s
                      </div>
                    )}
                    {(part.powerKw || part.power_kw) && (
                      <div>
                        <strong>توان:</strong> {part.powerKw || part.power_kw} kW
                      </div>
                    )}
                  </>
                )}
                {/* Display all other information for non-motors */}
                {partType !== 'selectedMotor' && Object.entries(part)
                  .filter(([key, value]) => 
                    key !== 'id' && 
                    key !== 'price' && 
                    key !== 'pricePerMeter' &&
                    key !== 'price_per_meter' && 
                    key !== 'currency' && 
                    key !== 'stock' &&
                    key !== 'isActive' &&
                    key !== 'createdAt' &&
                    key !== 'updatedAt' &&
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
          قطعات مورد نیاز برای آسانسور را انتخاب کنید. موتورها بر اساس نوع سیستم مکانیک کاری که انتخاب کرده‌اید فیلتر می‌شوند.
        </p>
        
        <PartsGrid>
          {renderPartList(filteredMotors, 'selectedMotor', 'موتورها', true)}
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
                padding: '1rem',
                background: '#f0f8ff',
                borderRadius: '8px',
                border: '2px solid #28a745',
                marginBottom: '1rem'
              }}>
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  marginBottom: '0.75rem',
                  paddingBottom: '0.75rem',
                  borderBottom: '2px solid #d4edda'
                }}>
                  <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#155724' }}>
                    ⚙️ موتور: {formData.selectedMotor.brand} {formData.selectedMotor.model}
                  </div>
                  <div style={{ color: '#28a745', fontWeight: 'bold', fontSize: '1.1rem' }}>
                    {formatPrice(formData.selectedMotor.price)}
                  </div>
                </div>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '0.5rem',
                  fontSize: '0.9rem',
                  color: '#495057'
                }}>
                  <div><strong>سیستم:</strong> {formData.selectedMotor.system === 'geared' ? 'گیربکس' : 'گیرلس'}</div>
                  {formData.selectedMotor.country && (
                    <div><strong>کشور:</strong> {formData.selectedMotor.country}</div>
                  )}
                  <div><strong>سرعت:</strong> {formData.selectedMotor.speedMin || formData.selectedMotor.speed_min} - {formData.selectedMotor.speedMax || formData.selectedMotor.speed_max} m/s</div>
                  <div><strong>توان:</strong> {formData.selectedMotor.powerKw || formData.selectedMotor.power_kw} kW</div>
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
                  <strong>طناب:</strong> {formData.selectedRope.brand} - {formData.selectedRope.ropeDiaMm || formData.selectedRope.rope_dia_mm}mm
                </div>
                <div style={{ color: '#28a745', fontWeight: 'bold' }}>
                  {formatPrice(formData.selectedRope.pricePerMeter || formData.selectedRope.price_per_meter)}/متر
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

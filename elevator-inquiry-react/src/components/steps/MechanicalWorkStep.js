import React, { useMemo } from 'react';
import styled from 'styled-components';
import { ProfessionalCard, ProfessionalFormGroup, ProfessionalSelect, Icon, ProfessionalValidator, createValidationRules } from '../ui';

const StepContainer = styled.div`
  max-width: 1000px;
  margin: 0 auto;
  padding: 0 1rem;
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
`;

const CategoryContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const CategoryOption = styled.div`
  border: 2px solid ${props => props.selected ? '#667eea' : '#e1e5e9'};
  border-radius: 16px;
  padding: 2rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: ${props => props.selected ? 'linear-gradient(135deg, #f8f9ff 0%, #e8f4fd 100%)' : 'white'};
  box-shadow: ${props => props.selected ? '0 8px 32px rgba(102, 126, 234, 0.15)' : '0 2px 8px rgba(0,0,0,0.05)'};
  
  &:hover {
    border-color: #667eea;
    transform: translateY(-4px);
    box-shadow: 0 8px 32px rgba(102, 126, 234, 0.2);
  }
`;

const CategoryTitle = styled.h4`
  margin-bottom: 0.75rem;
  color: ${props => props.selected ? '#667eea' : '#495057'};
  font-size: 1.25rem;
  font-weight: 700;
`;

const CategoryDescription = styled.p`
  font-size: 0.95rem;
  color: #6c757d;
  margin: 0;
  line-height: 1.5;
`;

const SuccessCard = styled.div`
  background: linear-gradient(135deg, #e8f5e8 0%, #f0f8f0 100%);
  border: 2px solid #28a745;
  border-radius: 16px;
  padding: 2rem;
  text-align: center;
  box-shadow: 0 8px 32px rgba(40, 167, 69, 0.15);
`;

const SuccessTitle = styled.h4`
  color: #28a745;
  margin-bottom: 1rem;
  font-size: 1.25rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
`;

const SuccessDetails = styled.div`
  color: #495057;
  font-size: 1rem;
  line-height: 1.6;
  
  strong {
    color: #28a745;
    font-weight: 600;
  }
`;

const MechanicalWorkStep = ({ formData, updateFormData, catalog }) => {
  const [selectedCountry, setSelectedCountry] = React.useState('all');
  
  const handleInputChange = (field, value) => {
    updateFormData({ [field]: value });
  };

  const handleCountryChange = (country) => {
    setSelectedCountry(country);
    // Reset brand selection when country changes
    if (formData.mechanicalBrand) {
      updateFormData({ mechanicalBrand: '' });
    }
  };

  // Validation rules
  const validationRules = {
    mechanicalCategory: [
      createValidationRules.required('نوع سیستم مکانیک کاری را انتخاب کنید')
    ],
    mechanicalBrand: [
      createValidationRules.required('برند سیستم را انتخاب کنید')
    ],
    movementType: [
      createValidationRules.required('نوع حرکت را انتخاب کنید')
    ],
    speed: [
      createValidationRules.required('سرعت را انتخاب کنید')
    ],
    capacity: [
      createValidationRules.required('ظرفیت را انتخاب کنید')
    ]
  };

  const categories = [
    {
      id: 'gearbox',
      title: 'گیربکس',
      description: 'سیستم گیربکس دار'
    },
    {
      id: 'gearless',
      title: 'گیرلس',
      description: 'سیستم بدون گیربکس'
    }
  ];

  // Extract unique brands from motors based on system type and country
  const { gearboxBrands, gearlessBrands, allSpeeds, availableCountries } = useMemo(() => {
    if (!catalog?.motors) {
      return { gearboxBrands: [], gearlessBrands: [], allSpeeds: [], availableCountries: [] };
    }

    const geared = new Set();
    const gearless = new Set();
    const speeds = new Set();
    const countries = new Set();

    catalog.motors.forEach(motor => {
      // Collect countries
      if (motor.country) {
        countries.add(motor.country);
      }

      // Filter by country if selected
      if (selectedCountry !== 'all' && motor.country !== selectedCountry) {
        return; // Skip this motor if country doesn't match
      }

      if (motor.brand) {
        if (motor.system === 'geared') {
          geared.add(motor.brand);
        } else if (motor.system === 'gearless') {
          gearless.add(motor.brand);
        }
      }
      
      // Extract speeds (handle both camelCase from API and snake_case from sample data)
      const speedMin = motor.speedMin || motor.speed_min;
      const speedMax = motor.speedMax || motor.speed_max;
      if (speedMin) speeds.add(parseFloat(speedMin));
      if (speedMax) speeds.add(parseFloat(speedMax));
    });

    return {
      gearboxBrands: Array.from(geared).sort(),
      gearlessBrands: Array.from(gearless).sort(),
      allSpeeds: Array.from(speeds).sort((a, b) => a - b),
      availableCountries: Array.from(countries).sort()
    };
  }, [catalog?.motors, selectedCountry]);

  const movementTypes = [
    'تک سرعته',
    'دو سرعته'
  ];

  const speeds = allSpeeds.length > 0 ? allSpeeds.map(s => s.toString()) : [
    '0.5',
    '1',
    '1.6',
    '2',
    '2.5',
    '3'
  ];

  const brandOptions = (formData.mechanicalCategory === 'gearbox' ? gearboxBrands : gearlessBrands).map(brand => ({
    value: brand,
    label: brand
  }));

  const movementOptions = movementTypes.map(type => ({
    value: type,
    label: type
  }));

  const speedOptions = speeds.map(speed => ({
    value: speed,
    label: `${speed} m/s`
  }));

  const capacityOptions = [
    { value: '4', label: '4 نفر' },
    { value: '6', label: '6 نفر' },
    { value: '8', label: '8 نفر' },
    { value: '10', label: '10 نفر' },
    { value: '13', label: '13 نفر' },
    { value: '16', label: '16 نفر' },
    { value: '20', label: '20 نفر' }
  ];

  return (
    <StepContainer>
      <ProfessionalCard
        title="دسته بندی مکانیک کاری"
        subtitle="نوع سیستم مکانیک کاری مورد نیاز را انتخاب کنید"
        icon={<Icon name="gear" size="xl" />}
        iconVariant="primary"
        elevation="medium"
        hoverable={false}
      >
        <CategoryContainer>
          {categories.map(category => (
            <CategoryOption
              key={category.id}
              selected={formData.mechanicalCategory === category.id}
              onClick={() => handleInputChange('mechanicalCategory', category.id)}
            >
              <CategoryTitle selected={formData.mechanicalCategory === category.id}>
                {category.title}
              </CategoryTitle>
              <CategoryDescription>
                {category.description}
              </CategoryDescription>
            </CategoryOption>
          ))}
        </CategoryContainer>
      </ProfessionalCard>

      {formData.mechanicalCategory && (
        <ProfessionalCard
          title="مشخصات مکانیک کاری"
          subtitle="جزئیات سیستم مکانیک کاری را تکمیل کنید"
          icon={<Icon name="wrench" size="xl" />}
          iconVariant="success"
          elevation="medium"
        >
          {brandOptions.length === 0 ? (
            <div style={{
              padding: '2rem',
              textAlign: 'center',
              background: 'linear-gradient(135deg, #fff3cd 0%, #ffeaa7 100%)',
              borderRadius: '12px',
              border: '2px solid #ffc107',
              color: '#856404'
            }}>
              <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⚠️</div>
              <h4 style={{ marginBottom: '0.5rem' }}>هیچ موتوری در دسته "{categories.find(c => c.id === formData.mechanicalCategory)?.title}" موجود نیست</h4>
              <p style={{ margin: 0, fontSize: '0.95rem' }}>
                لطفاً از پنل ادمین موتورهای مورد نیاز را اضافه کنید یا دسته دیگری را انتخاب کنید.
              </p>
            </div>
          ) : (
            <>
              {/* Country Filter */}
              {availableCountries.length > 0 && (
                <div style={{ marginBottom: '2rem' }}>
                  <ProfessionalFormGroup
                    label="فیلتر بر اساس کشور"
                    helpText="می‌توانید برندها را بر اساس کشور سازنده فیلتر کنید"
                  >
                    <ProfessionalSelect
                      options={[
                        { value: 'all', label: 'همه کشورها' },
                        ...availableCountries.map(country => ({
                          value: country,
                          label: country
                        }))
                      ]}
                      value={selectedCountry}
                      onChange={(value) => handleCountryChange(value)}
                      placeholder="انتخاب کشور..."
                    />
                  </ProfessionalFormGroup>
                </div>
              )}

              <FormGrid>
              <ProfessionalValidator
                value={formData.mechanicalBrand}
                rules={validationRules.mechanicalBrand}
              >
                <ProfessionalFormGroup
                  label="برند سیستم"
                  required
                  helpText={selectedCountry !== 'all' 
                    ? `برندهای موجود از ${selectedCountry}` 
                    : "برند مورد نظر برای سیستم مکانیک کاری"}
                >
                  <ProfessionalSelect
                    options={brandOptions}
                    value={formData.mechanicalBrand}
                    onChange={(value) => handleInputChange('mechanicalBrand', value)}
                    placeholder="انتخاب برند..."
                    searchable
                  />
                </ProfessionalFormGroup>
              </ProfessionalValidator>

            <ProfessionalValidator
              value={formData.movementType}
              rules={validationRules.movementType}
            >
              <ProfessionalFormGroup
                label="نوع حرکت"
                required
                helpText="نوع حرکت سیستم آسانسور"
              >
                <ProfessionalSelect
                  options={movementOptions}
                  value={formData.movementType}
                  onChange={(value) => handleInputChange('movementType', value)}
                  placeholder="انتخاب نوع حرکت..."
                />
              </ProfessionalFormGroup>
            </ProfessionalValidator>

            <ProfessionalValidator
              value={formData.speed}
              rules={validationRules.speed}
            >
              <ProfessionalFormGroup
                label="سرعت"
                required
                helpText="سرعت حرکت آسانسور بر حسب متر بر ثانیه"
              >
                <ProfessionalSelect
                  options={speedOptions}
                  value={formData.speed}
                  onChange={(value) => handleInputChange('speed', value)}
                  placeholder="انتخاب سرعت..."
                />
              </ProfessionalFormGroup>
            </ProfessionalValidator>

            <ProfessionalValidator
              value={formData.capacity}
              rules={validationRules.capacity}
            >
              <ProfessionalFormGroup
                label="ظرفیت"
                required
                helpText="حداکثر تعداد نفرات قابل حمل"
              >
                <ProfessionalSelect
                  options={capacityOptions}
                  value={formData.capacity}
                  onChange={(value) => handleInputChange('capacity', value)}
                  placeholder="انتخاب ظرفیت..."
                />
              </ProfessionalFormGroup>
            </ProfessionalValidator>
          </FormGrid>
          </>
          )}
        </ProfessionalCard>
      )}

      {formData.mechanicalCategory && formData.mechanicalBrand && (
        <SuccessCard>
          <SuccessTitle>
            <Icon name="success" size="large" color="#28a745" />
            مکانیک کاری انتخاب شد
          </SuccessTitle>
          <SuccessDetails>
            <div style={{ marginBottom: '0.5rem' }}>
              <strong>دسته بندی:</strong> {categories.find(c => c.id === formData.mechanicalCategory)?.title}
            </div>
            <div style={{ marginBottom: '0.5rem' }}>
              <strong>برند:</strong> {formData.mechanicalBrand}
            </div>
            {selectedCountry !== 'all' && (
              <div style={{ marginBottom: '0.5rem' }}>
                <strong>کشور:</strong> {selectedCountry}
              </div>
            )}
            <div style={{ marginBottom: '0.5rem' }}>
              <strong>نوع حرکت:</strong> {formData.movementType}
            </div>
            <div style={{ marginBottom: '0.5rem' }}>
              <strong>سرعت:</strong> {formData.speed} m/s
            </div>
            <div style={{ marginBottom: '0.5rem' }}>
              <strong>ظرفیت:</strong> {capacityOptions.find(c => c.value === formData.capacity)?.label}
            </div>
            <div style={{ 
              marginTop: '1rem', 
              paddingTop: '1rem', 
              borderTop: '1px solid #d4edda',
              fontSize: '0.9rem',
              color: '#155724'
            }}>
              💡 در مرحله بعد می‌توانید موتور خاصی از کاتالوگ انتخاب کنید
            </div>
          </SuccessDetails>
        </SuccessCard>
      )}
    </StepContainer>
  );
};

export default MechanicalWorkStep;

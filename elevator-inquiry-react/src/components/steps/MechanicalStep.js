import React from 'react';
import styled from 'styled-components';

const StepContainer = styled.div`
  max-width: 800px;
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

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
`;

const Label = styled.label`
  font-weight: 500;
  margin-bottom: 0.5rem;
  color: #495057;
`;

const Select = styled.select`
  padding: 12px 16px;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const Input = styled.input`
  padding: 12px 16px;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const CategoryContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
`;

const CategoryOption = styled.div`
  border: 2px solid ${props => props.selected ? '#667eea' : '#e1e5e9'};
  border-radius: 12px;
  padding: 1.5rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: ${props => props.selected ? '#f8f9ff' : 'white'};
  
  &:hover {
    border-color: #667eea;
    transform: translateY(-2px);
  }
`;

const CategoryTitle = styled.h4`
  margin-bottom: 0.5rem;
  color: ${props => props.selected ? '#667eea' : '#495057'};
`;

const CategoryDescription = styled.p`
  font-size: 0.9rem;
  color: #6c757d;
  margin: 0;
`;

const MechanicalStep = ({ formData, updateFormData }) => {
  const handleInputChange = (field, value) => {
    updateFormData({ [field]: value });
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

  const gearboxBrands = [
    'KONE',
    'OTIS',
    'Schindler',
    'ThyssenKrupp',
    'Mitsubishi',
    'Fujitec'
  ];

  const gearlessBrands = [
    'KONE',
    'OTIS',
    'Schindler',
    'ThyssenKrupp',
    'Mitsubishi',
    'Fujitec'
  ];

  const movementTypes = [
    'تک سرعته',
    'دو سرعته'
  ];

  const speeds = [
    '0.5',
    '1',
    '1.6',
    '2',
    '2.5',
    '3'
  ];

  return (
    <StepContainer>
      <Section>
        <SectionTitle>نوع سیستم مکانیکال</SectionTitle>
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
      </Section>

      {formData.mechanicalCategory && (
        <Section>
          <SectionTitle>مشخصات مکانیکال</SectionTitle>
          <FormGrid>
            <FormGroup>
              <Label>برند *</Label>
              <Select
                value={formData.mechanicalBrand}
                onChange={(e) => handleInputChange('mechanicalBrand', e.target.value)}
                required
              >
                <option value="">انتخاب کنید</option>
                {(formData.mechanicalCategory === 'gearbox' ? gearboxBrands : gearlessBrands).map(brand => (
                  <option key={brand} value={brand}>{brand}</option>
                ))}
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>نوع حرکت *</Label>
              <Select
                value={formData.movementType}
                onChange={(e) => handleInputChange('movementType', e.target.value)}
                required
              >
                <option value="">انتخاب کنید</option>
                {movementTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>سرعت (m/s) *</Label>
              <Select
                value={formData.speed}
                onChange={(e) => handleInputChange('speed', e.target.value)}
                required
              >
                <option value="">انتخاب کنید</option>
                {speeds.map(speed => (
                  <option key={speed} value={speed}>{speed} m/s</option>
                ))}
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>ظرفیت (نفر) *</Label>
              <Input
                type="number"
                value={formData.capacity}
                onChange={(e) => handleInputChange('capacity', parseInt(e.target.value) || 0)}
                placeholder="ظرفیت آسانسور"
                min="1"
                max="20"
                required
              />
            </FormGroup>
          </FormGrid>
        </Section>
      )}

      {formData.mechanicalCategory && (
        <Section>
          <SectionTitle>اطلاعات اضافی</SectionTitle>
          <FormGrid>
            <FormGroup>
              <Label>نوع کابین</Label>
              <Select
                value={formData.cabinType}
                onChange={(e) => handleInputChange('cabinType', e.target.value)}
              >
                <option value="">انتخاب کنید</option>
                <option value="standard">استاندارد</option>
                <option value="luxury">لوکس</option>
                <option value="hospital">بیمارستانی</option>
                <option value="freight">باربری</option>
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>نوع کنترل</Label>
              <Select
                value={formData.controlType}
                onChange={(e) => handleInputChange('controlType', e.target.value)}
              >
                <option value="">انتخاب کنید</option>
                <option value="collective">جمعی</option>
                <option value="selective">انتخابی</option>
                <option value="full_collective">جمعی کامل</option>
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>نوع نمایشگر</Label>
              <Select
                value={formData.displayType}
                onChange={(e) => handleInputChange('displayType', e.target.value)}
              >
                <option value="">انتخاب کنید</option>
                <option value="led">LED</option>
                <option value="lcd">LCD</option>
                <option value="analog">آنالوگ</option>
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>نوع دکمه</Label>
              <Select
                value={formData.buttonType}
                onChange={(e) => handleInputChange('buttonType', e.target.value)}
              >
                <option value="">انتخاب کنید</option>
                <option value="tactile">لمسی</option>
                <option value="mechanical">مکانیکی</option>
                <option value="membrane">غشایی</option>
              </Select>
            </FormGroup>
          </FormGrid>
        </Section>
      )}
    </StepContainer>
  );
};

export default MechanicalStep;

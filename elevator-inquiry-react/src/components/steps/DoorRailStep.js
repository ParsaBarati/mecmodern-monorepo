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


const DoorTypeContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
`;

const DoorTypeOption = styled.div`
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

const DoorTypeTitle = styled.h4`
  margin-bottom: 0.5rem;
  color: ${props => props.selected ? '#667eea' : '#495057'};
`;

const DoorTypeDescription = styled.p`
  font-size: 0.9rem;
  color: #6c757d;
  margin: 0;
`;

const DoorRailStep = ({ formData, updateFormData }) => {
  const handleInputChange = (field, value) => {
    updateFormData({ [field]: value });
  };

  const doorTypes = [
    {
      id: 'auto',
      title: 'درب خودکار',
      description: 'درب باز و بسته شونده خودکار'
    },
    {
      id: 'semi',
      title: 'درب نیمه خودکار',
      description: 'درب با باز شدن دستی و بسته شدن خودکار'
    }
  ];

  const railTypes = [
    'ریل T',
    'ریل U',
    'ریل L',
    'ریل H'
  ];

  const railRanges = [
    '100-200',
    '200-300',
    '300-400',
    '400-500',
    '500-600'
  ];

  const railBrands = [
    'فولاد مبارکه',
    'فولاد اصفهان',
    'فولاد خوزستان',
    'فولاد کاوه'
  ];

  const doorAutoSizes = [
    '800x2100',
    '900x2100',
    '1000x2100',
    '1100x2100',
    '1200x2100'
  ];

  const doorAutoBrands = [
    'KONE',
    'OTIS',
    'Schindler',
    'ThyssenKrupp',
    'Mitsubishi'
  ];

  const doorAutoColors = [
    'سفید',
    'مشکی',
    'نقره‌ای',
    'برنزی',
    'طلایی'
  ];

  const doorAutoHeights = [
    '2100',
    '2200',
    '2300',
    '2400'
  ];

  const doorAutoDirections = [
    'چپ به راست',
    'راست به چپ',
    'دو طرفه'
  ];

  const doorAutoLeaves = [
    '1',
    '2',
    '4'
  ];

  return (
    <StepContainer>
      <Section>
        <SectionTitle>نوع درب</SectionTitle>
        <DoorTypeContainer>
          {doorTypes.map(type => (
            <DoorTypeOption
              key={type.id}
              selected={formData.doorType === type.id}
              onClick={() => handleInputChange('doorType', type.id)}
            >
              <DoorTypeTitle selected={formData.doorType === type.id}>
                {type.title}
              </DoorTypeTitle>
              <DoorTypeDescription>
                {type.description}
              </DoorTypeDescription>
            </DoorTypeOption>
          ))}
        </DoorTypeContainer>
      </Section>

      <Section>
        <SectionTitle>مشخصات ریل</SectionTitle>
        <FormGrid>
          <FormGroup>
            <Label>نوع ریل *</Label>
            <Select
              value={formData.railType}
              onChange={(e) => handleInputChange('railType', e.target.value)}
              required
            >
              <option value="">انتخاب کنید</option>
              {railTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </Select>
          </FormGroup>

          <FormGroup>
            <Label>رنج ریل *</Label>
            <Select
              value={formData.railRange}
              onChange={(e) => handleInputChange('railRange', e.target.value)}
              required
            >
              <option value="">انتخاب کنید</option>
              {railRanges.map(range => (
                <option key={range} value={range}>{range}</option>
              ))}
            </Select>
          </FormGroup>

          <FormGroup>
            <Label>برند ریل *</Label>
            <Select
              value={formData.railBrand}
              onChange={(e) => handleInputChange('railBrand', e.target.value)}
              required
            >
              <option value="">انتخاب کنید</option>
              {railBrands.map(brand => (
                <option key={brand} value={brand}>{brand}</option>
              ))}
            </Select>
          </FormGroup>
        </FormGrid>
      </Section>

      {formData.doorType === 'auto' && (
        <Section>
          <SectionTitle>مشخصات درب خودکار</SectionTitle>
          <FormGrid>
            <FormGroup>
              <Label>اندازه درب *</Label>
              <Select
                value={formData.doorAutoSize}
                onChange={(e) => handleInputChange('doorAutoSize', e.target.value)}
                required
              >
                <option value="">انتخاب کنید</option>
                {doorAutoSizes.map(size => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>برند درب *</Label>
              <Select
                value={formData.doorAutoBrand}
                onChange={(e) => handleInputChange('doorAutoBrand', e.target.value)}
                required
              >
                <option value="">انتخاب کنید</option>
                {doorAutoBrands.map(brand => (
                  <option key={brand} value={brand}>{brand}</option>
                ))}
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>رنگ درب *</Label>
              <Select
                value={formData.doorAutoColor}
                onChange={(e) => handleInputChange('doorAutoColor', e.target.value)}
                required
              >
                <option value="">انتخاب کنید</option>
                {doorAutoColors.map(color => (
                  <option key={color} value={color}>{color}</option>
                ))}
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>ارتفاع درب *</Label>
              <Select
                value={formData.doorAutoHeight}
                onChange={(e) => handleInputChange('doorAutoHeight', e.target.value)}
                required
              >
                <option value="">انتخاب کنید</option>
                {doorAutoHeights.map(height => (
                  <option key={height} value={height}>{height}mm</option>
                ))}
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>جهت باز شدن *</Label>
              <Select
                value={formData.doorAutoDirection}
                onChange={(e) => handleInputChange('doorAutoDirection', e.target.value)}
                required
              >
                <option value="">انتخاب کنید</option>
                {doorAutoDirections.map(direction => (
                  <option key={direction} value={direction}>{direction}</option>
                ))}
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>تعداد لنگه *</Label>
              <Select
                value={formData.doorAutoLeaves}
                onChange={(e) => handleInputChange('doorAutoLeaves', e.target.value)}
                required
              >
                <option value="">انتخاب کنید</option>
                {doorAutoLeaves.map(leaves => (
                  <option key={leaves} value={leaves}>{leaves} لنگه</option>
                ))}
              </Select>
            </FormGroup>
          </FormGrid>
        </Section>
      )}

      {formData.doorType === 'semi' && (
        <Section>
          <SectionTitle>مشخصات درب نیمه خودکار</SectionTitle>
          <FormGrid>
            <FormGroup>
              <Label>برند درب *</Label>
              <Select
                value={formData.doorSemiBrand}
                onChange={(e) => handleInputChange('doorSemiBrand', e.target.value)}
                required
              >
                <option value="">انتخاب کنید</option>
                {doorAutoBrands.map(brand => (
                  <option key={brand} value={brand}>{brand}</option>
                ))}
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>اندازه درب *</Label>
              <Select
                value={formData.doorSemiSize}
                onChange={(e) => handleInputChange('doorSemiSize', e.target.value)}
                required
              >
                <option value="">انتخاب کنید</option>
                {doorAutoSizes.slice(0, 4).map(size => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>جهت باز شدن *</Label>
              <Select
                value={formData.doorSemiDirection}
                onChange={(e) => handleInputChange('doorSemiDirection', e.target.value)}
                required
              >
                <option value="">انتخاب کنید</option>
                {doorAutoDirections.map(direction => (
                  <option key={direction} value={direction}>{direction}</option>
                ))}
              </Select>
            </FormGroup>
          </FormGrid>
        </Section>
      )}
    </StepContainer>
  );
};

export default DoorRailStep;

import React, { useState } from 'react';
import styled from 'styled-components';
import { 
  ProfessionalCard, 
  ProfessionalFormGroup, 
  ProfessionalSelect, 
  ProfessionalValidator,
  createValidationRules,
  Icon 
} from '../ui';

const StepContainer = styled.div`
  max-width: 1000px;
  margin: 0 auto;
  padding: 1rem;
  overflow: visible;
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-bottom: 1.5rem;
  overflow: visible;
`;

const CheckboxContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1rem;
`;

const CheckboxItem = styled.label`
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 0.5rem 1rem;
  border: 2px solid ${props => props.checked ? '#28a745' : '#e1e5e9'};
  border-radius: 8px;
  background: ${props => props.checked ? '#f8fff8' : 'white'};
  transition: all 0.3s ease;
  white-space: nowrap;
  min-width: fit-content;
  
  &:hover {
    border-color: #28a745;
  }
`;

const CheckboxInput = styled.input`
  margin-left: 0.5rem;
  transform: scale(1.2);
`;

const DoorRailStepNew = ({ formData, updateFormData }) => {
  const [doorTypes, setDoorTypes] = useState(formData.doorTypes || []);

  // Validation rules
  const validationRules = {
    doorTypes: [
      createValidationRules.required('حداقل یک نوع درب باید انتخاب شود')
    ],
    railType: [
      createValidationRules.required('نوع ریل الزامی است')
    ],
    railRange: [
      createValidationRules.required('بازه ریل الزامی است')
    ],
    railBrand: [
      createValidationRules.required('برند ریل الزامی است')
    ],
    doorAutoSize: [
      createValidationRules.required('سایز درب الزامی است')
    ],
    doorAutoBrand: [
      createValidationRules.required('برند درب الزامی است')
    ],
    doorAutoColor: [
      createValidationRules.required('رنگ درب الزامی است')
    ],
    doorAutoHeight: [
      createValidationRules.required('ارتفاع درب الزامی است')
    ]
  };

  const handleInputChange = (field, value) => {
    updateFormData({ [field]: value });
  };

  const handleDoorTypeChange = (type, checked) => {
    let newDoorTypes;
    if (checked) {
      newDoorTypes = [...doorTypes, type];
    } else {
      newDoorTypes = doorTypes.filter(t => t !== type);
    }
    setDoorTypes(newDoorTypes);
    updateFormData({ doorTypes: newDoorTypes });
  };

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
      <ProfessionalCard 
        title="انتخاب نوع درب" 
        icon={<Icon name="door" size="large" />}
        elevation={2}
        subtitle="نوع یا انواع درب مورد نیاز را انتخاب کنید"
      >
        <ProfessionalValidator 
          rules={validationRules.doorTypes}
          value={doorTypes}
        >
        <CheckboxContainer>
          <CheckboxItem checked={doorTypes.includes('auto')}>
            <CheckboxInput
              type="checkbox"
              checked={doorTypes.includes('auto')}
              onChange={(e) => handleDoorTypeChange('auto', e.target.checked)}
            />
            درب اتومات
          </CheckboxItem>
          <CheckboxItem checked={doorTypes.includes('semi')}>
            <CheckboxInput
              type="checkbox"
              checked={doorTypes.includes('semi')}
              onChange={(e) => handleDoorTypeChange('semi', e.target.checked)}
            />
            درب نیمه اتومات
          </CheckboxItem>
        </CheckboxContainer>
        </ProfessionalValidator>
      </ProfessionalCard>

      <ProfessionalCard 
        title="مشخصات ریل" 
        icon={<Icon name="ruler" size="large" />}
        elevation={2}
        subtitle="مشخصات فنی ریل آسانسور"
      >
        <FormGrid>
          <ProfessionalValidator 
            rules={validationRules.railType}
              value={formData.railType}
          >
            <ProfessionalFormGroup 
              label="نوع ریل" 
              required
              helpText="نوع ریل مورد نیاز را انتخاب کنید"
            >
              <ProfessionalSelect
                value={formData.railType || ''}
                onChange={(value) => handleInputChange('railType', value)}
                placeholder="انتخاب کنید"
                options={railTypes.map(type => ({ value: type, label: type }))}
              />
            </ProfessionalFormGroup>
          </ProfessionalValidator>

          <ProfessionalValidator 
            rules={validationRules.railRange}
              value={formData.railRange}
          >
            <ProfessionalFormGroup 
              label="بازه ریل" 
              required
              helpText="محدوده اندازه ریل"
            >
              <ProfessionalSelect
                value={formData.railRange || ''}
                onChange={(value) => handleInputChange('railRange', value)}
                placeholder="انتخاب کنید"
                options={railRanges.map(range => ({ value: range, label: range }))}
              />
            </ProfessionalFormGroup>
          </ProfessionalValidator>

          <ProfessionalValidator 
            rules={validationRules.railBrand}
              value={formData.railBrand}
          >
            <ProfessionalFormGroup 
              label="برند ریل" 
              required
              helpText="برند تولیدکننده ریل"
            >
              <ProfessionalSelect
                value={formData.railBrand || ''}
                onChange={(value) => handleInputChange('railBrand', value)}
                placeholder="انتخاب کنید"
                options={railBrands.map(brand => ({ value: brand, label: brand }))}
              />
            </ProfessionalFormGroup>
          </ProfessionalValidator>
        </FormGrid>
      </ProfessionalCard>

      {doorTypes.includes('auto') && (
        <ProfessionalCard 
          title="مشخصات درب اتومات" 
          icon={<Icon name="settings" size="large" />}
          elevation={2}
          subtitle="تنظیمات فنی درب اتومات"
        >
          <FormGrid>
            <ProfessionalValidator 
              rules={validationRules.doorAutoSize}
                value={formData.doorAutoSize}
            >
              <ProfessionalFormGroup 
                label="سایز درب" 
                required
                helpText="ابعاد درب به میلی‌متر"
              >
                <ProfessionalSelect
                  value={formData.doorAutoSize || ''}
                  onChange={(value) => handleInputChange('doorAutoSize', value)}
                  placeholder="انتخاب کنید"
                  options={doorAutoSizes.map(size => ({ value: size, label: size }))}
                />
              </ProfessionalFormGroup>
            </ProfessionalValidator>

            <ProfessionalValidator 
              rules={validationRules.doorAutoBrand}
                value={formData.doorAutoBrand}
            >
              <ProfessionalFormGroup 
                label="برند درب" 
                required
                helpText="برند تولیدکننده درب"
              >
                <ProfessionalSelect
                  value={formData.doorAutoBrand || ''}
                  onChange={(value) => handleInputChange('doorAutoBrand', value)}
                  placeholder="انتخاب کنید"
                  options={doorAutoBrands.map(brand => ({ value: brand, label: brand }))}
                />
              </ProfessionalFormGroup>
            </ProfessionalValidator>

            <ProfessionalValidator 
              rules={validationRules.doorAutoColor}
                value={formData.doorAutoColor}
            >
              <ProfessionalFormGroup 
                label="رنگ (نوع لت)" 
                required
                helpText="رنگ و نوع لت درب"
              >
                <ProfessionalSelect
                  value={formData.doorAutoColor || ''}
                  onChange={(value) => handleInputChange('doorAutoColor', value)}
                  placeholder="انتخاب کنید"
                  options={doorAutoColors.map(color => ({ value: color, label: color }))}
                />
              </ProfessionalFormGroup>
            </ProfessionalValidator>

            <ProfessionalValidator 
              rules={validationRules.doorAutoHeight}
                value={formData.doorAutoHeight}
            >
              <ProfessionalFormGroup 
                label="ارتفاع درب" 
                required
                helpText="ارتفاع درب به میلی‌متر"
              >
                <ProfessionalSelect
                  value={formData.doorAutoHeight || ''}
                  onChange={(value) => handleInputChange('doorAutoHeight', value)}
                  placeholder="انتخاب کنید"
                  options={doorAutoHeights.map(height => ({ value: height, label: `${height}mm` }))}
                />
              </ProfessionalFormGroup>
            </ProfessionalValidator>

            <ProfessionalFormGroup 
              label="جهت درب" 
                required
              helpText="جهت باز شدن درب"
            >
              <ProfessionalSelect
                value={formData.doorAutoDirection || ''}
                onChange={(value) => handleInputChange('doorAutoDirection', value)}
                placeholder="انتخاب کنید"
                options={doorAutoDirections.map(direction => ({ value: direction, label: direction }))}
              />
            </ProfessionalFormGroup>

            <ProfessionalFormGroup 
              label="تعداد لت" 
                required
              helpText="تعداد لت درب"
            >
              <ProfessionalSelect
                value={formData.doorAutoLeaves || ''}
                onChange={(value) => handleInputChange('doorAutoLeaves', value)}
                placeholder="انتخاب کنید"
                options={doorAutoLeaves.map(leaves => ({ value: leaves, label: `${leaves} لت` }))}
              />
            </ProfessionalFormGroup>
          </FormGrid>
        </ProfessionalCard>
      )}

      {doorTypes.includes('semi') && (
        <ProfessionalCard 
          title="مشخصات درب نیمه اتومات" 
          icon={<Icon name="gear" size="large" />}
          elevation={2}
          subtitle="تنظیمات فنی درب نیمه اتومات"
        >
          <FormGrid>
            <ProfessionalFormGroup 
              label="برند درب" 
                required
              helpText="برند تولیدکننده درب"
            >
              <ProfessionalSelect
                value={formData.doorSemiBrand || ''}
                onChange={(value) => handleInputChange('doorSemiBrand', value)}
                placeholder="انتخاب کنید"
                options={doorAutoBrands.map(brand => ({ value: brand, label: brand }))}
              />
            </ProfessionalFormGroup>

            <ProfessionalFormGroup 
              label="سایز درب" 
                required
              helpText="ابعاد درب به میلی‌متر"
            >
              <ProfessionalSelect
                value={formData.doorSemiSize || ''}
                onChange={(value) => handleInputChange('doorSemiSize', value)}
                placeholder="انتخاب کنید"
                options={doorAutoSizes.slice(0, 4).map(size => ({ value: size, label: size }))}
              />
            </ProfessionalFormGroup>

            <ProfessionalFormGroup 
              label="جهت" 
                required
              helpText="جهت باز شدن درب"
            >
              <ProfessionalSelect
                value={formData.doorSemiDirection || ''}
                onChange={(value) => handleInputChange('doorSemiDirection', value)}
                placeholder="انتخاب کنید"
                options={doorAutoDirections.map(direction => ({ value: direction, label: direction }))}
              />
            </ProfessionalFormGroup>
          </FormGrid>
        </ProfessionalCard>
      )}
    </StepContainer>
  );
};

export default DoorRailStepNew;

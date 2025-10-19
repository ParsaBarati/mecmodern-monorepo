import React, { useEffect } from 'react';
import styled from 'styled-components';
import { 
  ProfessionalCard, 
  ProfessionalValidator,
  ProfessionalFormGroup,
  ProfessionalSelect,
  ProfessionalNumberInput,
  createValidationRules,
  Icon 
} from '../ui';

const StepContainer = styled.div`
  max-width: 900px;
  margin: 0 auto;
  padding: 1rem;
`;

const OptionGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-top: 1.5rem;
`;

const OptionCard = styled.div`
  padding: 1.5rem;
  border: 2px solid ${props => props.selected ? '#667eea' : '#e1e5e9'};
  border-radius: 12px;
  background: ${props => props.selected 
    ? 'linear-gradient(135deg, #f0f4ff 0%, #e8f2ff 100%)' 
    : 'white'};
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: center;
  
  &:hover {
    border-color: #667eea;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
  }
`;

const OptionIcon = styled.div`
  margin-bottom: 1rem;
  color: ${props => props.selected ? '#667eea' : '#6c757d'};
`;

const OptionTitle = styled.h3`
  margin: 0 0 0.5rem 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: ${props => props.selected ? '#667eea' : '#495057'};
`;

const OptionDescription = styled.p`
  margin: 0;
  font-size: 0.9rem;
  color: #6c757d;
  line-height: 1.4;
`;

const ReadOnlyInput = styled.div`
  input[type="number"]::-webkit-inner-spin-button,
  input[type="number"]::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
  input[type="number"] {
    -moz-appearance: textfield;
  }
`;

const BasicInfoStep = ({ formData, updateFormData }) => {
  // محاسبه خودکار ارتفاع میانگین طبقات و طول چاله
  useEffect(() => {
    // جدول ارتفاع طبقات بر اساس نوع کاربری (مطابق اکسل)
    const buildingTypeHeights = {
      'مسکونی': 3.6,
      'اداری': 4.5,
      'تجاری': 6,
      'بیمارستان': 4.5
    };

    // محاسبه ارتفاع میانگین طبقات
    const floorHeight = buildingTypeHeights[formData.buildingType] || 0;
    
    // محاسبه طول چاله: ((stops-1) * floorHeight) + 6
    const stops = parseInt(formData.stops) || 0;
    let calculatedPitDepth = 0;
    
    if (floorHeight > 0 && stops > 0) {
      calculatedPitDepth = ((stops - 1) * floorHeight) + 6;
      // گرد کردن به یک رقم اعشار
      calculatedPitDepth = Math.round(calculatedPitDepth * 10) / 10;
    }

    // به روز رسانی فقط اگر تغییر کرده باشد
    if (formData.floorHeight !== floorHeight || formData.pitDepth !== calculatedPitDepth) {
      updateFormData({ 
        floorHeight: floorHeight,
        pitDepth: calculatedPitDepth 
      });
    }
  }, [formData.buildingType, formData.stops, formData.floorHeight, formData.pitDepth, updateFormData]);

  // Validation rules for invoice types and building info
  const validationRules = {
    invoiceTypes: [
      createValidationRules.required('حداقل یک نوع درخواست باید انتخاب شود')
    ],
    buildingType: [
      createValidationRules.required('نوع کاربری ساختمان را انتخاب کنید')
    ],
    floors: [
      createValidationRules.required('تعداد طبقات را انتخاب کنید')
    ],
    stops: [
      createValidationRules.required('تعداد توقف را انتخاب کنید')
    ],
    capacity: [
      createValidationRules.required('ظرفیت آسانسور را انتخاب کنید')
    ],
    pitDepth: [
      // Optional field - اختیاری است
    ]
  };

  const handleInvoiceTypeToggle = (type) => {
    const currentTypes = formData.invoiceTypes || [];
    const newTypes = currentTypes.includes(type)
      ? currentTypes.filter(t => t !== type)
      : [...currentTypes, type];
    
    updateFormData({ invoiceTypes: newTypes });
  };

  const invoiceTypeOptions = [
    {
      id: 'door_rail',
      title: 'درب و ریل',
      description: 'انتخاب و نصب انواع درب و ریل آسانسور',
      icon: 'door'
    },
    {
      id: 'mechanical',
      title: 'مکانیک کاری',
      description: 'تعمیر و نگهداری سیستم‌های مکانیکی آسانسور',
      icon: 'gear'
    },
    {
      id: 'installation',
      title: 'نصب و راه‌اندازی',
      description: 'نصب کامل و راه‌اندازی سیستم آسانسور',
      icon: 'settings'
    }
  ];

  return (
    <StepContainer>
      <ProfessionalCard 
        title="انتخاب نوع درخواست" 
        icon={<Icon name="check" size="large" />}
        elevation={2}
        subtitle="لطفاً نوع یا انواع خدمات مورد نیاز خود را انتخاب کنید"
      >
        <ProfessionalValidator 
          rules={validationRules.invoiceTypes}
          value={formData.invoiceTypes}
        >
          <OptionGrid>
            {invoiceTypeOptions.map((option) => {
              const isSelected = (formData.invoiceTypes || []).includes(option.id);
              return (
                <OptionCard
                  key={option.id}
                  selected={isSelected}
                  onClick={() => handleInvoiceTypeToggle(option.id)}
                >
                  <OptionIcon selected={isSelected}>
                    <Icon name={option.icon} size="large" />
                  </OptionIcon>
                  <OptionTitle selected={isSelected}>
                    {option.title}
                  </OptionTitle>
                  <OptionDescription>
                    {option.description}
                  </OptionDescription>
                </OptionCard>
              );
            })}
          </OptionGrid>
        </ProfessionalValidator>
      </ProfessionalCard>

      {formData.invoiceTypes && formData.invoiceTypes.length > 0 && (
        <ProfessionalCard 
          title="اطلاعات ساختمان" 
          icon={<Icon name="building" size="large" />}
          elevation={2}
          style={{ marginTop: '2rem' }}
          subtitle="اطلاعات پایه ساختمان برای محاسبات"
        >
          <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
            <ProfessionalValidator
              value={formData.buildingType}
              rules={validationRules.buildingType}
            >
              <ProfessionalFormGroup 
                label="نوع کاربری ساختمان *"
                helpText="نوع کاربری ساختمان در محاسبات تأثیرگذار است"
                required
              >
                <ProfessionalSelect
                  options={[
                    { value: '', label: 'انتخاب کنید...' },
                    { value: 'مسکونی', label: 'مسکونی' },
                    { value: 'اداری', label: 'اداری' },
                    { value: 'تجاری', label: 'تجاری' }
                  ]}
                  value={formData.buildingType}
                  onChange={(value) => updateFormData({ buildingType: value })}
                  placeholder="انتخاب نوع کاربری..."
                />
              </ProfessionalFormGroup>
            </ProfessionalValidator>

            <ProfessionalValidator
              value={formData.floors}
              rules={validationRules.floors}
            >
              <ProfessionalFormGroup 
                label="تعداد طبقات *"
                helpText="تعداد کل طبقات ساختمان"
                required
              >
                <ProfessionalSelect
                  options={[
                    { value: '', label: 'انتخاب کنید...' },
                    { value: '2', label: '2 طبقه' },
                    { value: '3', label: '3 طبقه' },
                    { value: '4', label: '4 طبقه' },
                    { value: '5', label: '5 طبقه' },
                    { value: '6', label: '6 طبقه' },
                    { value: '7', label: '7 طبقه' },
                    { value: '8', label: '8 طبقه' },
                    { value: '9', label: '9 طبقه' },
                    { value: '10', label: '10 طبقه' },
                    { value: '12', label: '12 طبقه' },
                    { value: '15', label: '15 طبقه' },
                    { value: '20', label: '20 طبقه' }
                  ]}
                  value={formData.floors?.toString() || ''}
                  onChange={(value) => updateFormData({ floors: parseInt(value) || 0 })}
                  placeholder="انتخاب تعداد طبقات..."
                />
              </ProfessionalFormGroup>
            </ProfessionalValidator>

            <ProfessionalValidator
              value={formData.stops}
              rules={validationRules.stops}
            >
              <ProfessionalFormGroup 
                label="تعداد توقف *"
                helpText="تعداد توقف‌های آسانسور (معمولاً = تعداد طبقات)"
                required
              >
                <ProfessionalSelect
                  options={[
                    { value: '', label: 'انتخاب کنید...' },
                    { value: '2', label: '2 توقف' },
                    { value: '3', label: '3 توقف' },
                    { value: '4', label: '4 توقف' },
                    { value: '5', label: '5 توقف' },
                    { value: '6', label: '6 توقف' },
                    { value: '7', label: '7 توقف' },
                    { value: '8', label: '8 توقف' },
                    { value: '9', label: '9 توقف' },
                    { value: '10', label: '10 توقف' },
                    { value: '12', label: '12 توقف' },
                    { value: '15', label: '15 توقف' },
                    { value: '20', label: '20 توقف' }
                  ]}
                  value={formData.stops?.toString() || ''}
                  onChange={(value) => updateFormData({ stops: parseInt(value) || 0 })}
                  placeholder="انتخاب تعداد توقف..."
                />
              </ProfessionalFormGroup>
            </ProfessionalValidator>

            <ProfessionalValidator
              value={formData.capacity}
              rules={validationRules.capacity}
            >
              <ProfessionalFormGroup 
                label="ظرفیت آسانسور *"
                helpText="ظرفیت بار آسانسور (تعداد نفر)"
                required
              >
                <ProfessionalSelect
                  options={[
                    { value: '', label: 'انتخاب کنید...' },
                    { value: '4', label: '4 نفر (320 کیلوگرم)' },
                    { value: '5', label: '5 نفر (400 کیلوگرم)' },
                    { value: '6', label: '6 نفر (450 کیلوگرم)' },
                    { value: '8', label: '8 نفر (630 کیلوگرم)' },
                    { value: '10', label: '10 نفر (800 کیلوگرم)' },
                    { value: '12', label: '12 نفر (1000 کیلوگرم)' },
                    { value: '15', label: '15 نفر (1150 کیلوگرم)' },
                    { value: '16', label: '16 نفر (1275 کیلوگرم)' },
                    { value: '20', label: '20 نفر (1600 کیلوگرم)' }
                  ]}
                  value={formData.capacity?.toString() || ''}
                  onChange={(value) => updateFormData({ capacity: parseInt(value) || 0 })}
                  placeholder="انتخاب ظرفیت..."
                />
              </ProfessionalFormGroup>
            </ProfessionalValidator>

            {/* فیلد محاسبه شده: ارتفاع میانگین طبقات */}
            <ProfessionalFormGroup 
              label="ارتفاع میانگین طبقات (متر)"
              helpText="محاسبه خودکار بر اساس نوع کاربری"
            >
              <ReadOnlyInput>
                <ProfessionalNumberInput
                  value={formData.floorHeight || ''}
                  disabled
                  readOnly
                  hideArrows={true}
                  min={0}
                  step={0.1}
                  placeholder="محاسبه خودکار"
                  unit="متر"
                  style={{ 
                    backgroundColor: '#f8f9fa', 
                    cursor: 'not-allowed',
                    opacity: 0.8,
                    MozAppearance: 'textfield'
                  }}
                />
              </ReadOnlyInput>
            </ProfessionalFormGroup>

            {/* فیلد محاسبه شده: طول چاله آسانسور */}
            <ProfessionalFormGroup 
              label="طول چاله آسانسور (متر)"
              helpText="محاسبه خودکار بر اساس تعداد توقف و ارتفاع طبقات"
            >
              <ReadOnlyInput>
                <ProfessionalNumberInput
                  value={formData.pitDepth || ''}
                  disabled
                  readOnly
                  hideArrows={true}
                  min={0}
                  step={0.1}
                  placeholder="محاسبه خودکار"
                  unit="متر"
                  style={{ 
                    backgroundColor: '#f8f9fa', 
                    cursor: 'not-allowed',
                    opacity: 0.8,
                    MozAppearance: 'textfield'
                  }}
                />
              </ReadOnlyInput>
            </ProfessionalFormGroup>
          </div>
        </ProfessionalCard>
      )}
    </StepContainer>
  );
};

export default BasicInfoStep;

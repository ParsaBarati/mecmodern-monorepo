import React from 'react';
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

const InstallationStep = ({ formData, updateFormData }) => {
  const handleInputChange = (field, value) => {
    updateFormData({ [field]: value });
  };

  // Validation rules - installationPhase is only required for non-maintenance types
  const validationRules = {
    installationType: [
      createValidationRules.required('نوع نصب و راه‌اندازی را انتخاب کنید')
    ],
    installationPhase: formData.installationType !== 'maintenance' ? [
      createValidationRules.required('فاز نصب را انتخاب کنید')
    ] : []
  };

  const installationTypes = [
    {
      id: 'full_installation',
      title: 'نصب کامل',
      description: 'نصب و راه‌اندازی کامل آسانسور'
    },
    {
      id: 'partial_installation',
      title: 'نصب جزئی',
      description: 'نصب بخشی از سیستم آسانسور'
    },
    {
      id: 'maintenance',
      title: 'نگهداری و تعمیر',
      description: 'سرویس و نگهداری سیستم موجود'
    }
  ];

  const installationPhases = [
    'فاز 1: آماده‌سازی',
    'فاز 2: نصب مکانیک',
    'فاز 3: نصب برق',
    'فاز 4: تست و راه‌اندازی'
  ];

  const phaseOptions = installationPhases.map(phase => ({
    value: phase,
    label: phase
  }));

  const startDateOptions = [
    { value: 'immediate', label: 'فوری' },
    { value: '1_week', label: 'یک هفته' },
    { value: '2_weeks', label: 'دو هفته' },
    { value: '1_month', label: 'یک ماه' },
    { value: 'flexible', label: 'انعطاف‌پذیر' }
  ];

  return (
    <StepContainer>
      <ProfessionalCard
        title="نوع نصب و راه‌اندازی"
        subtitle="نوع خدمات نصب و راه‌اندازی مورد نیاز را انتخاب کنید"
        icon={<Icon name="building" size="xl" />}
        iconVariant="primary"
        elevation="medium"
        hoverable={false}
      >
        <CategoryContainer>
          {installationTypes.map(type => (
            <CategoryOption
              key={type.id}
              selected={formData.installationType === type.id}
              onClick={() => {
                handleInputChange('installationType', type.id);
                // Clear installationPhase if switching to maintenance
                if (type.id === 'maintenance') {
                  updateFormData({ 
                    installationType: type.id,
                    installationPhase: '',
                    installationStartDate: ''
                  });
                }
              }}
            >
              <CategoryTitle selected={formData.installationType === type.id}>
                {type.title}
              </CategoryTitle>
              <CategoryDescription>
                {type.description}
              </CategoryDescription>
            </CategoryOption>
          ))}
        </CategoryContainer>
      </ProfessionalCard>

      {formData.installationType && formData.installationType !== 'maintenance' && (
        <ProfessionalCard
          title="مشخصات نصب و راه‌اندازی"
          subtitle="جزئیات خدمات نصب و راه‌اندازی را تکمیل کنید"
          icon={<Icon name="settings" size="xl" />}
          iconVariant="success"
          elevation="medium"
        >
          <FormGrid>
            <ProfessionalValidator
              value={formData.installationPhase}
              rules={validationRules.installationPhase}
            >
              <ProfessionalFormGroup
                label="فاز نصب"
                required
                helpText="مرحله نصب مورد نظر"
              >
                <ProfessionalSelect
                  options={phaseOptions}
                  value={formData.installationPhase}
                  onChange={(value) => handleInputChange('installationPhase', value)}
                  placeholder="انتخاب فاز..."
                />
              </ProfessionalFormGroup>
            </ProfessionalValidator>

            <ProfessionalFormGroup
              label="تاریخ شروع نصب"
              helpText="زمان‌بندی شروع پروژه نصب"
            >
              <ProfessionalSelect
                options={startDateOptions}
                value={formData.installationStartDate}
                onChange={(value) => handleInputChange('installationStartDate', value)}
                placeholder="انتخاب تاریخ شروع..."
              />
            </ProfessionalFormGroup>
          </FormGrid>
        </ProfessionalCard>
      )}

      {formData.installationType && formData.installationType === 'maintenance' && (
        <SuccessCard>
          <SuccessTitle>
            <Icon name="success" size="large" color="#28a745" />
            نوع خدمات انتخاب شد
          </SuccessTitle>
          <SuccessDetails>
            <div>
              <strong>نوع خدمات:</strong> {installationTypes.find(t => t.id === formData.installationType)?.title}
            </div>
          </SuccessDetails>
        </SuccessCard>
      )}

      {formData.installationType && formData.installationType !== 'maintenance' && formData.installationPhase && (
        <SuccessCard>
          <SuccessTitle>
            <Icon name="success" size="large" color="#28a745" />
            نصب و راه‌اندازی انتخاب شد
          </SuccessTitle>
          <SuccessDetails>
            <div>
              <strong>نوع نصب:</strong> {installationTypes.find(t => t.id === formData.installationType)?.title}
            </div>
            {formData.installationPhase && (
              <div>
                <strong>فاز:</strong> {formData.installationPhase}
              </div>
            )}
            {formData.installationStartDate && (
              <div>
                <strong>شروع:</strong> {startDateOptions.find(d => d.value === formData.installationStartDate)?.label}
              </div>
            )}
          </SuccessDetails>
        </SuccessCard>
      )}
    </StepContainer>
  );
};

export default InstallationStep;

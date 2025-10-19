import React, { useState } from 'react';
import styled from 'styled-components';
import StepIndicator from './StepIndicator';
import BasicInfoStep from './steps/BasicInfoStep';
import DoorRailStepNew from './steps/DoorRailStepNew';
import AccessoriesTableStep from './steps/AccessoriesTableStep';
import MechanicalWorkStep from './steps/MechanicalWorkStep';
import InstallationStep from './steps/InstallationStep';
import CalculationStep from './steps/CalculationStep';
import SummaryStep from './steps/SummaryStep';
import { ProfessionalButton, Icon } from './ui';
import { useElevatorData } from '../hooks/useElevatorData';
import { calculateCableLengths, calculateElevatorWeight } from '../utils/calculations';
import { validateStep, getStepValidationMessage, canProceedToNextStep } from '../utils/stepValidation';

const FormContainer = styled.div`
  padding: 2rem;
  overflow: visible;
`;

const StepContainer = styled.div`
  min-height: 500px;
  overflow: visible;
`;

const NavigationContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 3rem;
  padding: 2rem;
  background: linear-gradient(135deg, #f8f9ff 0%, #e8f4fd 100%);
  border-radius: 16px;
  border: 1px solid #e1e5e9;
  box-shadow: 0 4px 16px rgba(0,0,0,0.05);
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  align-items: center;
`;

const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
  font-size: 1.2rem;
  color: #6c757d;
`;

const ErrorContainer = styled.div`
  background: #f8d7da;
  border: 1px solid #f5c6cb;
  color: #721c24;
  padding: 1rem;
  border-radius: 8px;
  margin: 1rem 0;
`;

const ValidationMessageContainer = styled.div`
  margin: 1rem 0;
  padding: 1rem;
  border-radius: 12px;
  border: 2px solid;
  background: ${props => {
    switch (props.type) {
      case 'error': return 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)';
      case 'warning': return 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)';
      case 'success': return 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)';
      default: return '#f8f9fa';
    }
  }};
  border-color: ${props => {
    switch (props.type) {
      case 'error': return '#fca5a5';
      case 'warning': return '#fbbf24';
      case 'success': return '#86efac';
      default: return '#e5e7eb';
    }
  }};
`;

const ValidationTitle = styled.h4`
  margin: 0 0 0.5rem 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: ${props => {
    switch (props.type) {
      case 'error': return '#dc2626';
      case 'warning': return '#d97706';
      case 'success': return '#16a34a';
      default: return '#374151';
    }
  }};
`;

const ValidationMessage = styled.p`
  margin: 0 0 0.5rem 0;
  color: #4b5563;
`;

const ValidationDetails = styled.ul`
  margin: 0.5rem 0 0 0;
  padding-right: 1.5rem;
  color: #6b7280;
  
  li {
    margin-bottom: 0.25rem;
  }
`;

const ALL_STEPS = [
  { id: 1, title: 'انتخاب نوع درخواست', component: BasicInfoStep, required: true },
  { id: 2, title: 'درب و ریل', component: DoorRailStepNew, requiredFor: ['door_rail'] },
  { id: 3, title: 'متعلقات', component: AccessoriesTableStep, requiredFor: ['door_rail'] },
  { id: 4, title: 'مکانیک کاری', component: MechanicalWorkStep, requiredFor: ['mechanical'] },
  { id: 5, title: 'نصب و راه‌اندازی', component: InstallationStep, requiredFor: ['installation'] },
  { id: 6, title: 'محاسبات', component: CalculationStep, required: true },
  { id: 7, title: 'خلاصه و ارسال', component: SummaryStep, required: true }
];

// تابع برای تعیین مراحل فعال بر اساس انتخاب‌های کاربر
const getActiveSteps = (invoiceTypes) => {
  if (!invoiceTypes || invoiceTypes.length === 0) {
    return [ALL_STEPS[0], ALL_STEPS[6]]; // انتخاب نوع درخواست و خلاصه
  }
  
  const activeSteps = [ALL_STEPS[0]]; // همیشه انتخاب نوع درخواست
  
  // بررسی مراحل مورد نیاز
  ALL_STEPS.slice(1, -2).forEach(step => {
    if (step.requiredFor && step.requiredFor.some(type => invoiceTypes.includes(type))) {
      activeSteps.push(step);
    }
  });
  
  activeSteps.push(ALL_STEPS[5]); // محاسبات
  activeSteps.push(ALL_STEPS[6]); // خلاصه در آخر
  
  return activeSteps;
};

const ElevatorInquiryForm = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [validationMessage, setValidationMessage] = useState(null);
  const [formData, setFormData] = useState({
    // Invoice Types (array for multiple selection)
    invoiceTypes: [],
    
    // Door & Rail
    doorType: '',
    railType: '',
    railRange: '',
    railBrand: '',
    
    // Door Auto
    doorAutoSize: '',
    doorAutoBrand: '',
    doorAutoColor: '',
    doorAutoHeight: '',
    doorAutoDirection: '',
    doorAutoLeaves: '',
    
    // Door Semi
    doorSemiBrand: '',
    doorSemiSize: '',
    doorSemiDirection: '',
    
    // Accessories
    accessoryType: 'with',
    accessories: [],
    
    // Mechanical
    mechanicalCategory: '',
    mechanicalBrand: '',
    movementType: '',
    speed: '',
    capacity: '',
    
    // Installation
    installationType: '',
    installationBrand: '',
    installationPhase: '',
    warrantyPeriod: '',
    installationStartDate: '',
    
    // Building Info (for calculations)
    buildingType: '',
    floors: 0,
    stops: 0,
    floorHeight: 0, // ارتفاع میانگین طبقات (متر)
    pitDepth: 0, // طول چاله آسانسور (متر)
    heights: []
  });

  const { catalog, loading, error, submitInquiry } = useElevatorData();

  const updateFormData = (updates) => {
    setFormData(prev => {
      const newData = { ...prev, ...updates };
      
      // اگر invoiceTypes تغییر کرد، مرحله فعلی را reset کن
      if (updates.invoiceTypes && JSON.stringify(prev.invoiceTypes) !== JSON.stringify(updates.invoiceTypes)) {
        setCurrentStep(1); // برگرد به مرحله اول
      }
      
      return newData;
    });
  };

  const nextStep = () => {
    const activeSteps = getActiveSteps(formData.invoiceTypes);
    const currentStepData = activeSteps[currentStep - 1];
    
    if (!currentStepData) return;
    
    // Validate current step
    const validation = validateStep(currentStepData.id, formData);
    const message = getStepValidationMessage(currentStepData.id, validation);
    
    if (!validation.isValid) {
      setValidationMessage(message);
      return;
    }
    
    // Clear validation message and proceed
    setValidationMessage(null);
    
    if (currentStep < activeSteps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    setValidationMessage(null); // Clear validation message when going back
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const goToStep = (step) => {
    const activeSteps = getActiveSteps(formData.invoiceTypes);
    if (step >= 1 && step <= activeSteps.length) {
      setValidationMessage(null); // Clear validation message when navigating
      setCurrentStep(step);
    }
  };

  const handleSubmit = async () => {
    try {
      // Calculate additional values
      const cableLengths = calculateCableLengths(formData);
      const weightCalc = calculateElevatorWeight(formData);
      
      const inquiryData = {
        ...formData,
        cableLengths,
        weightCalc,
        timestamp: new Date().toISOString()
      };

      await submitInquiry(inquiryData);
      alert('استعلام شما با موفقیت ثبت شد!');
    } catch (error) {
      console.error('Error submitting inquiry:', error);
      alert('خطا در ثبت استعلام. لطفاً دوباره تلاش کنید.');
    }
  };

  if (loading) {
    return (
      <FormContainer>
        <LoadingContainer>
          در حال بارگذاری داده‌ها...
        </LoadingContainer>
      </FormContainer>
    );
  }

  if (error) {
    return (
      <FormContainer>
        <ErrorContainer>
          <h3>خطا در بارگذاری داده‌ها</h3>
          <p>{error}</p>
          <button onClick={() => window.location.reload()} className="btn btn-primary">
            تلاش مجدد
          </button>
        </ErrorContainer>
      </FormContainer>
    );
  }

  const activeSteps = getActiveSteps(formData.invoiceTypes);
  const CurrentStepComponent = activeSteps[currentStep - 1]?.component;

  return (
    <FormContainer>
      <StepIndicator 
        steps={activeSteps} 
        currentStep={currentStep} 
        onStepClick={goToStep}
      />
      
      <StepContainer>
        <CurrentStepComponent
          formData={formData}
          updateFormData={updateFormData}
          catalog={catalog}
          onNext={nextStep}
          onPrev={prevStep}
          onSubmit={handleSubmit}
          isFirstStep={currentStep === 1}
          isLastStep={currentStep === activeSteps.length}
        />
        
        {validationMessage && (
          <ValidationMessageContainer type={validationMessage.type}>
            <ValidationTitle type={validationMessage.type}>
              {validationMessage.title}
            </ValidationTitle>
            <ValidationMessage>
              {validationMessage.message}
            </ValidationMessage>
            {validationMessage.details && validationMessage.details.length > 0 && (
              <ValidationDetails>
                {validationMessage.details.map((detail, index) => (
                  <li key={index}>{detail}</li>
                ))}
              </ValidationDetails>
            )}
          </ValidationMessageContainer>
        )}
      </StepContainer>

      <NavigationContainer>
        <ButtonGroup>
          {currentStep > 1 && (
            <ProfessionalButton 
              variant="secondary" 
              onClick={prevStep}
              icon={<Icon name="arrowRight" size="medium" />}
              iconPosition="right"
            >
              مرحله قبل
            </ProfessionalButton>
          )}
        </ButtonGroup>
        
        <ButtonGroup>
          {currentStep < activeSteps.length ? (
            <ProfessionalButton 
              variant="primary" 
              onClick={nextStep}
              icon={<Icon name="arrowLeft" size="medium" />}
              iconPosition="left"
              disabled={!canProceedToNextStep(currentStep, formData)}
            >
              مرحله بعد
            </ProfessionalButton>
          ) : (
            <ProfessionalButton 
              variant="success" 
              onClick={handleSubmit}
              icon={<Icon name="send" size="medium" />}
              iconPosition="left"
            >
              ارسال استعلام
            </ProfessionalButton>
          )}
        </ButtonGroup>
      </NavigationContainer>
    </FormContainer>
  );
};

export default ElevatorInquiryForm;

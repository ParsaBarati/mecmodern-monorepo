import React from 'react';
import styled from 'styled-components';
import ProfessionalValidator from './ProfessionalValidator';
import ProfessionalFormGroup from './ProfessionalFormGroup';

const InputContainer = styled.div`
  position: relative;
  width: 100%;
`;

const StyledInput = styled.input`
  width: 100%;
  padding: 14px 16px;
  border: 2px solid ${props => {
    if (props.$hasError) return '#dc2626';
    if (props.$hasWarning) return '#d97706';
    if (props.$hasSuccess) return '#16a34a';
    return '#e1e5e9';
  }};
  border-radius: 12px;
  background: white;
  text-align: right;
  direction: rtl;
  font-size: 1rem;
  font-weight: 500;
  color: #2c3e50;
  transition: all 0.3s ease;
  font-family: 'Yekan Bakh', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
  box-shadow: ${props => {
    if (props.$hasError) return '0 4px 20px rgba(220, 38, 38, 0.15)';
    if (props.$hasWarning) return '0 4px 20px rgba(217, 119, 6, 0.15)';
    if (props.$hasSuccess) return '0 4px 20px rgba(22, 163, 74, 0.15)';
    return '0 2px 8px rgba(0,0,0,0.05)';
  }};
  
  &:focus {
    outline: none;
    border-color: ${props => {
      if (props.$hasError) return '#dc2626';
      if (props.$hasWarning) return '#d97706';
      if (props.$hasSuccess) return '#16a34a';
      return '#667eea';
    }};
    box-shadow: ${props => {
      if (props.$hasError) return '0 0 0 4px rgba(220, 38, 38, 0.1)';
      if (props.$hasWarning) return '0 0 0 4px rgba(217, 119, 6, 0.1)';
      if (props.$hasSuccess) return '0 0 0 4px rgba(22, 163, 74, 0.1)';
      return '0 0 0 4px rgba(102, 126, 234, 0.1)';
    }};
  }
  
  &:hover {
    border-color: ${props => {
      if (props.$hasError) return '#dc2626';
      if (props.$hasWarning) return '#d97706';
      if (props.$hasSuccess) return '#16a34a';
      return '#667eea';
    }};
    box-shadow: ${props => {
      if (props.$hasError) return '0 4px 20px rgba(220, 38, 38, 0.2)';
      if (props.$hasWarning) return '0 4px 20px rgba(217, 119, 6, 0.2)';
      if (props.$hasSuccess) return '0 4px 20px rgba(22, 163, 74, 0.2)';
      return '0 4px 20px rgba(102, 126, 234, 0.1)';
    }};
  }
  
  &::placeholder {
    color: #6c757d;
  }
  
  &:disabled {
    background: #f8f9fa;
    color: #6c757d;
    cursor: not-allowed;
    opacity: 0.6;
  }
`;

const ProfessionalInput = ({
  value,
  onChange,
  type = 'text',
  placeholder = '',
  label,
  helpText,
  required = false,
  disabled = false,
  validationRules = [],
  showProgress = false,
  className = '',
  ...props
}) => {
  const [validation, setValidation] = React.useState({
    isValid: true,
    type: 'success',
    hasError: false,
    hasWarning: false,
    hasSuccess: false
  });

  const handleValidationChange = (validationResult) => {
    setValidation({
      isValid: validationResult.isValid,
      type: validationResult.type,
      hasError: validationResult.type === 'error',
      hasWarning: validationResult.type === 'warning',
      hasSuccess: validationResult.type === 'success' && value
    });
  };

  return (
    <ProfessionalValidator
      value={value}
      rules={validationRules}
      showProgress={showProgress}
      onValidationChange={handleValidationChange}
      className={className}
    >
      <InputContainer>
        <ProfessionalFormGroup
          label={label}
          helpText={helpText}
          required={required}
        >
          <StyledInput
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            disabled={disabled}
            $hasError={validation.hasError}
            $hasWarning={validation.hasWarning}
            $hasSuccess={validation.hasSuccess}
            {...props}
          />
        </ProfessionalFormGroup>
      </InputContainer>
    </ProfessionalValidator>
  );
};

export default ProfessionalInput;

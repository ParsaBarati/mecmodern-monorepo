import React from 'react';
import styled from 'styled-components';
import Icon from './Icon';

const FormGroupContainer = styled.div`
  margin-bottom: ${props => props.spacing || '24px'};
  font-family: 'Yekan Bakh', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #495057;
  font-size: 0.95rem;
  text-align: right;
  
  &.required::after {
    content: ' *';
    color: #dc3545;
    font-weight: bold;
  }
`;

const HelpText = styled.div`
  margin-top: 6px;
  font-size: 0.85rem;
  color: #6c757d;
  text-align: right;
  line-height: 1.4;
`;

const ErrorMessage = styled.div`
  margin-top: 6px;
  color: #dc3545;
  font-size: 0.85rem;
  font-weight: 500;
  text-align: right;
  display: flex;
  align-items: center;
  gap: 4px;
`;

const SuccessMessage = styled.div`
  margin-top: 6px;
  color: #28a745;
  font-size: 0.85rem;
  font-weight: 500;
  text-align: right;
  display: flex;
  align-items: center;
  gap: 4px;
`;

const InputWrapper = styled.div`
  position: relative;
  overflow: visible;
`;

const ProfessionalFormGroup = ({
  children,
  label,
  helpText,
  error,
  success,
  required = false,
  spacing,
  className = '',
  ...props
}) => {
  return (
    <FormGroupContainer spacing={spacing} className={className} {...props}>
      {label && (
        <Label className={required ? 'required' : ''}>
          {label}
        </Label>
      )}
      
      <InputWrapper>
        {children}
      </InputWrapper>
      
      {helpText && !error && !success && (
        <HelpText>{helpText}</HelpText>
      )}
      
      {error && (
        <ErrorMessage>
          <Icon name="error" size="small" color="#dc3545" />
          {error}
        </ErrorMessage>
      )}
      {success && (
        <SuccessMessage>
          <Icon name="success" size="small" color="#28a745" />
          {success}
        </SuccessMessage>
      )}
    </FormGroupContainer>
  );
};

export default ProfessionalFormGroup;

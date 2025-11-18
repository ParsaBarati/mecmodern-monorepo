import React, { createContext, useState, useEffect } from 'react';
import styled from 'styled-components';
import Icon from './Icon';

export const ValidationContext = createContext(null);

const ValidationContainer = styled.div`
  position: relative;
  width: 100%;
`;

const ValidationMessage = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 500;
  margin-top: 8px;
  transition: all 0.3s ease;
  font-family: 'Yekan Bakh', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
  
  ${props => {
    switch (props.type) {
      case 'error':
        return `
          background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
          border: 1px solid #fecaca;
          color: #dc2626;
        `;
      case 'warning':
        return `
          background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
          border: 1px solid #fed7aa;
          color: #d97706;
        `;
      case 'success':
        return `
          background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
          border: 1px solid #bbf7d0;
          color: #16a34a;
        `;
      case 'info':
        return `
          background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
          border: 1px solid #bfdbfe;
          color: #2563eb;
        `;
      default:
        return `
          background: #f8f9fa;
          border: 1px solid #e9ecef;
          color: #6c757d;
        `;
    }
  }}
`;

const ValidationIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  flex-shrink: 0;
`;

const ValidationText = styled.div`
  flex: 1;
  text-align: right;
  line-height: 1.4;
`;

const ValidationList = styled.ul`
  margin: 8px 0 0 0;
  padding: 0;
  list-style: none;
`;

const ValidationItem = styled.li`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 0;
  font-size: 0.85rem;
  color: inherit;
  
  &::before {
    content: '•';
    font-weight: bold;
    flex-shrink: 0;
  }
`;

const ProgressBar = styled.div`
  width: 100%;
  height: 4px;
  background: #e5e7eb;
  border-radius: 2px;
  overflow: hidden;
  margin-top: 8px;
`;

const ProgressFill = styled.div`
  height: 100%;
  background: ${props => {
    switch (props.type) {
      case 'error': return 'linear-gradient(90deg, #dc2626 0%, #ef4444 100%)';
      case 'warning': return 'linear-gradient(90deg, #d97706 0%, #f59e0b 100%)';
      case 'success': return 'linear-gradient(90deg, #16a34a 0%, #22c55e 100%)';
      case 'info': return 'linear-gradient(90deg, #2563eb 0%, #3b82f6 100%)';
      default: return 'linear-gradient(90deg, #6b7280 0%, #9ca3af 100%)';
    }
  }};
  width: ${props => props.progress}%;
  transition: width 0.3s ease;
`;

const ProfessionalValidator = ({
  value,
  rules = [],
  showProgress = false,
  className = '',
  onValidationChange,
  children,
  ...props
}) => {
  const [validation, setValidation] = useState({
    isValid: true,
    type: 'success',
    message: '',
    errors: [],
    warnings: [],
    progress: 100
  });

  useEffect(() => {
    validateValue(value, rules);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, rules]);

  useEffect(() => {
    if (typeof onValidationChange === 'function') {
      onValidationChange(validation);
    }
  }, [validation, onValidationChange]);

  const validateValue = (val, validationRules) => {
    const errors = [];
    const warnings = [];
    let isValid = true;
    let type = 'success';
    let message = '';
    let progress = 100;

    // Run all validation rules
    validationRules.forEach(rule => {
      const result = rule.validator(val, rule);
      
      if (result && !result.isValid) {
        if (rule.level === 'warning') {
          warnings.push(result.message);
        } else {
          errors.push(result.message);
          isValid = false;
          type = 'error';
        }
      }
    });

    // Calculate progress
    if (showProgress && validationRules.length > 0) {
      const passedRules = validationRules.length - errors.length - warnings.length;
      progress = Math.max(0, (passedRules / validationRules.length) * 100);
    }

    // Set message based on validation results
    if (errors.length > 0) {
      message = errors[0]; // Show first error
      type = 'error';
    } else if (warnings.length > 0) {
      message = warnings[0]; // Show first warning
      type = 'warning';
    }

    setValidation({
      isValid,
      type,
      message,
      errors,
      warnings,
      progress
    });
  };

  const getIconName = (type) => {
    switch (type) {
      case 'error': return 'error';
      case 'warning': return 'warning';
      case 'success': return 'success';
      case 'info': return 'info';
      default: return 'info';
    }
  };

  const getIconColor = (type) => {
    switch (type) {
      case 'error': return '#dc2626';
      case 'warning': return '#d97706';
      case 'success': return '#16a34a';
      case 'info': return '#2563eb';
      default: return '#6b7280';
    }
  };

  return (
    <ValidationContext.Provider value={validation}>
      <ValidationContainer className={className} data-validation-type={validation.type} {...props}>
        {children}
        
        {(validation.message || validation.errors.length > 0 || validation.warnings.length > 0) && (
          <ValidationMessage type={validation.type}>
            <ValidationIcon>
              <Icon 
                name={getIconName(validation.type)} 
                size="small" 
                color={getIconColor(validation.type)} 
              />
            </ValidationIcon>
            
            <ValidationText>
              {validation.message}
              
              {(validation.errors.length > 1 || validation.warnings.length > 1) && (
                <ValidationList>
                  {validation.errors.slice(1).map((error, index) => (
                    <ValidationItem key={`error-${index}`}>
                      {error}
                    </ValidationItem>
                  ))}
                  {validation.warnings.slice(1).map((warning, index) => (
                    <ValidationItem key={`warning-${index}`}>
                      {warning}
                    </ValidationItem>
                  ))}
                </ValidationList>
              )}
            </ValidationText>
          </ValidationMessage>
        )}
        
        {showProgress && (
          <ProgressBar>
            <ProgressFill 
              type={validation.type} 
              progress={validation.progress} 
            />
          </ProgressBar>
        )}
      </ValidationContainer>
    </ValidationContext.Provider>
  );
};

// Validation Rules Factory
export const createValidationRules = {
  required: (message = 'این فیلد الزامی است') => ({
    validator: (value) => ({
      isValid: value !== '' && value !== null && value !== undefined,
      message: message
    }),
    level: 'error'
  }),

  minLength: (min, message) => ({
    validator: (value) => ({
      isValid: !value || value.length >= min,
      message: message || `حداقل ${min} کاراکتر وارد کنید`
    }),
    level: 'error'
  }),

  maxLength: (max, message) => ({
    validator: (value) => ({
      isValid: !value || value.length <= max,
      message: message || `حداکثر ${max} کاراکتر وارد کنید`
    }),
    level: 'error'
  }),

  email: (message = 'ایمیل معتبر وارد کنید') => ({
    validator: (value) => {
      if (!value) return { isValid: true };
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return {
        isValid: emailRegex.test(value),
        message: message
      };
    },
    level: 'error'
  }),

  phone: (message = 'شماره تلفن معتبر وارد کنید') => ({
    validator: (value) => {
      if (!value) return { isValid: true };
      const phoneRegex = /^(\+98|0)?9\d{9}$/;
      return {
        isValid: phoneRegex.test(value.replace(/\s/g, '')),
        message: message
      };
    },
    level: 'error'
  }),

  number: (message = 'عدد معتبر وارد کنید') => ({
    validator: (value) => {
      if (!value) return { isValid: true };
      return {
        isValid: !isNaN(value) && !isNaN(parseFloat(value)),
        message: message
      };
    },
    level: 'error'
  }),

  min: (min, message) => ({
    validator: (value) => {
      if (!value) return { isValid: true };
      const num = parseFloat(value);
      return {
        isValid: !isNaN(num) && num >= min,
        message: message || `حداقل مقدار ${min} است`
      };
    },
    level: 'error'
  }),

  max: (max, message) => ({
    validator: (value) => {
      if (!value) return { isValid: true };
      const num = parseFloat(value);
      return {
        isValid: !isNaN(num) && num <= max,
        message: message || `حداکثر مقدار ${max} است`
      };
    },
    level: 'error'
  }),

  pattern: (regex, message) => ({
    validator: (value) => {
      if (!value) return { isValid: true };
      return {
        isValid: regex.test(value),
        message: message
      };
    },
    level: 'error'
  }),

  custom: (validator, message, level = 'error') => ({
    validator: (value) => {
      const result = validator(value);
      return {
        isValid: result,
        message: message
      };
    },
    level: level
  })
};

export default ProfessionalValidator;

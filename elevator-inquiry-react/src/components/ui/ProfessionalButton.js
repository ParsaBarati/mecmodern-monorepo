import React from 'react';
import styled from 'styled-components';

const ButtonContainer = styled.button`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: ${props => {
    switch (props.size) {
      case 'small': return '8px 16px';
      case 'large': return '16px 32px';
      default: return '12px 24px';
    }
  }};
  border: none;
  border-radius: 12px;
  font-family: 'Yekan Bakh', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
  font-size: ${props => {
    switch (props.size) {
      case 'small': return '0.875rem';
      case 'large': return '1.125rem';
      default: return '1rem';
    }
  }};
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  text-decoration: none;
  min-width: ${props => props.$fullWidth ? '100%' : 'auto'};
  box-shadow: ${props => {
    if (props.variant === 'primary') return '0 4px 16px rgba(102, 126, 234, 0.3)';
    if (props.variant === 'success') return '0 4px 16px rgba(40, 167, 69, 0.3)';
    if (props.variant === 'danger') return '0 4px 16px rgba(220, 53, 69, 0.3)';
    return '0 2px 8px rgba(0,0,0,0.1)';
  }};
  
  /* Primary variant */
  ${props => props.variant === 'primary' && `
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    
    &:hover:not(:disabled) {
      background: linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%);
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
    }
  `}
  
  /* Secondary variant */
  ${props => props.variant === 'secondary' && `
    background: #6c757d;
    color: white;
    
    &:hover:not(:disabled) {
      background: #5a6268;
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(108, 117, 125, 0.4);
    }
  `}
  
  /* Success variant */
  ${props => props.variant === 'success' && `
    background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
    color: white;
    
    &:hover:not(:disabled) {
      background: linear-gradient(135deg, #218838 0%, #1ea085 100%);
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(40, 167, 69, 0.4);
    }
  `}
  
  /* Danger variant */
  ${props => props.variant === 'danger' && `
    background: linear-gradient(135deg, #dc3545 0%, #e74c3c 100%);
    color: white;
    
    &:hover:not(:disabled) {
      background: linear-gradient(135deg, #c82333 0%, #c0392b 100%);
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(220, 53, 69, 0.4);
    }
  `}
  
  /* Outline variant */
  ${props => props.variant === 'outline' && `
    background: transparent;
    color: #667eea;
    border: 2px solid #667eea;
    box-shadow: none;
    
    &:hover:not(:disabled) {
      background: #667eea;
      color: white;
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(102, 126, 234, 0.3);
    }
  `}
  
  /* Ghost variant */
  ${props => props.variant === 'ghost' && `
    background: transparent;
    color: #6c757d;
    box-shadow: none;
    
    &:hover:not(:disabled) {
      background: #f8f9fa;
      color: #495057;
    }
  `}
  
  /* Disabled state */
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none !important;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1) !important;
  }
  
  /* Loading state */
  ${props => props.$loading && `
    pointer-events: none;
    opacity: 0.8;
  `}
  
  /* Active state */
  &:active:not(:disabled) {
    transform: translateY(0);
    box-shadow: 0 2px 8px rgba(0,0,0,0.2);
  }
`;

const LoadingSpinner = styled.div`
  width: 16px;
  height: 16px;
  border: 2px solid transparent;
  border-top: 2px solid currentColor;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const IconWrapper = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2em;
`;

const ProfessionalButton = ({
  children,
  variant = 'primary',
  size = 'medium',
  fullWidth = false,
  loading = false,
  disabled = false,
  icon,
  iconPosition = 'left',
  onClick,
  type = 'button',
  className = '',
  ...props
}) => {
  const isDisabled = disabled || loading;

  return (
    <ButtonContainer
      variant={variant}
      size={size}
      $fullWidth={fullWidth}
      $loading={loading}
      disabled={isDisabled}
      onClick={onClick}
      type={type}
      className={className}
      {...props}
    >
      {loading && <LoadingSpinner />}
      
      {!loading && icon && iconPosition === 'left' && (
        <IconWrapper>{icon}</IconWrapper>
      )}
      
      {!loading && children}
      
      {!loading && icon && iconPosition === 'right' && (
        <IconWrapper>{icon}</IconWrapper>
      )}
    </ButtonContainer>
  );
};

export default ProfessionalButton;

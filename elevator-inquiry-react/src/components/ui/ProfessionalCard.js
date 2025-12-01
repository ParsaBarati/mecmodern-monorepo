import React from 'react';
import styled from 'styled-components';

const CardContainer = styled.div`
  background: white;
  border-radius: 16px;
  box-shadow: ${props => {
    switch (props.elevation) {
      case 'low': return '0 2px 8px rgba(0,0,0,0.08)';
      case 'medium': return '0 4px 16px rgba(0,0,0,0.12)';
      case 'high': return '0 8px 32px rgba(0,0,0,0.16)';
      default: return '0 4px 16px rgba(0,0,0,0.12)';
    }
  }};
  border: ${props => props.$bordered ? '1px solid #e1e5e9' : 'none'};
  overflow: visible;
  transition: all 0.3s ease;
  font-family: 'Yekan Bakh', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
  
  &:hover {
    transform: ${props => props.$hoverable ? 'translateY(-4px)' : 'none'};
    box-shadow: ${props => {
      if (!props.$hoverable) return 'none';
      switch (props.elevation) {
        case 'low': return '0 4px 16px rgba(0,0,0,0.12)';
        case 'medium': return '0 8px 24px rgba(0,0,0,0.16)';
        case 'high': return '0 12px 40px rgba(0,0,0,0.20)';
        default: return '0 8px 24px rgba(0,0,0,0.16)';
      }
    }};
  }
`;

const CardHeader = styled.div`
  padding: 24px 24px 0 24px;
  border-bottom: ${props => props.$divider ? '1px solid #e1e5e9' : 'none'};
  margin-bottom: ${props => props.$divider ? '24px' : '0'};
`;

const CardTitle = styled.h3`
  margin: 0 0 8px 0;
  font-size: 1.5rem;
  font-weight: 700;
  color: #2c3e50;
  text-align: right;
`;

const CardSubtitle = styled.p`
  margin: 0;
  font-size: 1rem;
  color: #6c757d;
  text-align: right;
  line-height: 1.5;
`;

const CardContent = styled.div`
  padding: ${props => props.$noPadding ? '0' : '24px'};
  color: #495057;
  line-height: 1.6;
  overflow: visible;
  position: relative;
`;

const CardFooter = styled.div`
  padding: 0 24px 24px 24px;
  border-top: ${props => props.$divider ? '1px solid #e1e5e9' : 'none'};
  margin-top: ${props => props.$divider ? '24px' : '0'};
  display: flex;
  justify-content: ${props => {
    switch (props.align) {
      case 'left': return 'flex-start';
      case 'center': return 'center';
      case 'right': return 'flex-end';
      case 'space-between': return 'space-between';
      default: return 'flex-end';
    }
  }};
  gap: 12px;
`;

const CardIcon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: ${props => {
    switch (props.variant) {
      case 'primary': return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
      case 'success': return 'linear-gradient(135deg, #28a745 0%, #20c997 100%)';
      case 'warning': return 'linear-gradient(135deg, #ffc107 0%, #fd7e14 100%)';
      case 'danger': return 'linear-gradient(135deg, #dc3545 0%, #e74c3c 100%)';
      default: return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
    }
  }};
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.5rem;
  margin-bottom: 16px;
`;

const ProfessionalCard = ({
  children,
  title,
  subtitle,
  icon,
  iconVariant = 'primary',
  header,
  footer,
  footerAlign = 'right',
  elevation = 'medium',
  hoverable = false,
  bordered = false,
  noPadding = false,
  className = '',
  ...props
}) => {
  return (
    <CardContainer
      elevation={elevation}
      $hoverable={hoverable}
      $bordered={bordered}
      className={className}
      {...props}
    >
      {(title || subtitle || icon || header) && (
        <CardHeader $divider={!!children}>
          {icon && <CardIcon variant={iconVariant}>{icon}</CardIcon>}
          {header || (
            <>
              {title && <CardTitle>{title}</CardTitle>}
              {subtitle && <CardSubtitle>{subtitle}</CardSubtitle>}
            </>
          )}
        </CardHeader>
      )}
      
      {children && (
        <CardContent $noPadding={noPadding}>
          {children}
        </CardContent>
      )}
      
      {footer && (
        <CardFooter align={footerAlign} $divider={!!children}>
          {footer}
        </CardFooter>
      )}
    </CardContainer>
  );
};

export default ProfessionalCard;

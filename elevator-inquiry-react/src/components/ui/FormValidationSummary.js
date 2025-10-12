import React from 'react';
import styled from 'styled-components';
import Icon from './Icon';

const SummaryContainer = styled.div`
  background: ${props => {
    switch (props.type) {
      case 'error': return 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)';
      case 'warning': return 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)';
      case 'success': return 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)';
      default: return 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)';
    }
  }};
  border: 2px solid ${props => {
    switch (props.type) {
      case 'error': return '#fecaca';
      case 'warning': return '#fed7aa';
      case 'success': return '#bbf7d0';
      default: return '#bfdbfe';
    }
  }};
  border-radius: 16px;
  padding: 1.5rem;
  margin: 1rem 0;
  box-shadow: ${props => {
    switch (props.type) {
      case 'error': return '0 8px 32px rgba(220, 38, 38, 0.15)';
      case 'warning': return '0 8px 32px rgba(217, 119, 6, 0.15)';
      case 'success': return '0 8px 32px rgba(22, 163, 74, 0.15)';
      default: return '0 8px 32px rgba(37, 99, 235, 0.15)';
    }
  }};
  font-family: 'Yekan Bakh', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
`;

const SummaryHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 1rem;
`;

const SummaryIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: ${props => {
    switch (props.type) {
      case 'error': return '#dc2626';
      case 'warning': return '#d97706';
      case 'success': return '#16a34a';
      default: return '#2563eb';
    }
  }};
  color: white;
`;

const SummaryTitle = styled.h4`
  margin: 0;
  font-size: 1.1rem;
  font-weight: 700;
  color: ${props => {
    switch (props.type) {
      case 'error': return '#dc2626';
      case 'warning': return '#d97706';
      case 'success': return '#16a34a';
      default: return '#2563eb';
    }
  }};
`;

const SummaryList = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;
`;

const SummaryItem = styled.li`
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 8px 0;
  border-bottom: 1px solid ${props => {
    switch (props.type) {
      case 'error': return '#fecaca';
      case 'warning': return '#fed7aa';
      case 'success': return '#bbf7d0';
      default: return '#bfdbfe';
    }
  }};
  
  &:last-child {
    border-bottom: none;
  }
`;

const ItemIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  margin-top: 2px;
  flex-shrink: 0;
`;

const ItemText = styled.div`
  flex: 1;
  font-size: 0.95rem;
  line-height: 1.4;
  color: ${props => {
    switch (props.type) {
      case 'error': return '#991b1b';
      case 'warning': return '#92400e';
      case 'success': return '#166534';
      default: return '#1e40af';
    }
  }};
`;

const ProgressContainer = styled.div`
  margin-top: 1rem;
`;

const ProgressBar = styled.div`
  width: 100%;
  height: 6px;
  background: ${props => {
    switch (props.type) {
      case 'error': return '#fecaca';
      case 'warning': return '#fed7aa';
      case 'success': return '#bbf7d0';
      default: return '#bfdbfe';
    }
  }};
  border-radius: 3px;
  overflow: hidden;
`;

const ProgressFill = styled.div`
  height: 100%;
  background: ${props => {
    switch (props.type) {
      case 'error': return 'linear-gradient(90deg, #dc2626 0%, #ef4444 100%)';
      case 'warning': return 'linear-gradient(90deg, #d97706 0%, #f59e0b 100%)';
      case 'success': return 'linear-gradient(90deg, #16a34a 0%, #22c55e 100%)';
      default: return 'linear-gradient(90deg, #2563eb 0%, #3b82f6 100%)';
    }
  }};
  width: ${props => props.progress}%;
  transition: width 0.3s ease;
`;

const ProgressText = styled.div`
  text-align: center;
  margin-top: 8px;
  font-size: 0.85rem;
  font-weight: 600;
  color: ${props => {
    switch (props.type) {
      case 'error': return '#dc2626';
      case 'warning': return '#d97706';
      case 'success': return '#16a34a';
      default: return '#2563eb';
    }
  }};
`;

const FormValidationSummary = ({
  errors = [],
  warnings = [],
  successes = [],
  showProgress = false,
  className = ''
}) => {
  const getIconName = (type) => {
    switch (type) {
      case 'error': return 'error';
      case 'warning': return 'warning';
      case 'success': return 'success';
      default: return 'info';
    }
  };

  const totalItems = errors.length + warnings.length + successes.length;
  const completedItems = successes.length;
  const progress = totalItems > 0 ? (completedItems / totalItems) * 100 : 100;

  // Determine the primary type based on priority
  let primaryType = 'info';
  if (errors.length > 0) {
    primaryType = 'error';
  } else if (warnings.length > 0) {
    primaryType = 'warning';
  } else if (successes.length > 0) {
    primaryType = 'success';
  }

  const getTitle = () => {
    switch (primaryType) {
      case 'error': return `خطاهای موجود (${errors.length})`;
      case 'warning': return `هشدارها (${warnings.length})`;
      case 'success': return `موارد تکمیل شده (${successes.length})`;
      default: return 'خلاصه فرم';
    }
  };

  if (totalItems === 0) {
    return null;
  }

  return (
    <SummaryContainer type={primaryType} className={className}>
      <SummaryHeader>
        <SummaryIcon type={primaryType}>
          <Icon 
            name={getIconName(primaryType)} 
            size="medium" 
            color="white" 
          />
        </SummaryIcon>
        <SummaryTitle type={primaryType}>
          {getTitle()}
        </SummaryTitle>
      </SummaryHeader>

      <SummaryList>
        {errors.map((error, index) => (
          <SummaryItem key={`error-${index}`} type="error">
            <ItemIcon>
              <Icon name="error" size="small" color="#dc2626" />
            </ItemIcon>
            <ItemText type="error">{error}</ItemText>
          </SummaryItem>
        ))}
        
        {warnings.map((warning, index) => (
          <SummaryItem key={`warning-${index}`} type="warning">
            <ItemIcon>
              <Icon name="warning" size="small" color="#d97706" />
            </ItemIcon>
            <ItemText type="warning">{warning}</ItemText>
          </SummaryItem>
        ))}
        
        {successes.map((success, index) => (
          <SummaryItem key={`success-${index}`} type="success">
            <ItemIcon>
              <Icon name="success" size="small" color="#16a34a" />
            </ItemIcon>
            <ItemText type="success">{success}</ItemText>
          </SummaryItem>
        ))}
      </SummaryList>

      {showProgress && (
        <ProgressContainer>
          <ProgressBar type={primaryType}>
            <ProgressFill type={primaryType} progress={progress} />
          </ProgressBar>
          <ProgressText type={primaryType}>
            {Math.round(progress)}% تکمیل شده
          </ProgressText>
        </ProgressContainer>
      )}
    </SummaryContainer>
  );
};

export default FormValidationSummary;

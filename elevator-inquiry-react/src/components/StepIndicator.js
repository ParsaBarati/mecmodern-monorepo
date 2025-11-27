import React from 'react';
import styled from 'styled-components';

const StepIndicatorContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 3rem;
  padding: 2rem;
  background: linear-gradient(135deg, #f8f9ff 0%, #e8f4fd 100%);
  border-radius: 20px;
  border: 1px solid #e1e5e9;
  box-shadow: 0 8px 32px rgba(0,0,0,0.08);
`;

const Step = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
  }
`;

const StepCircle = styled.div`
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: ${props => {
    if (props.$completed) return 'linear-gradient(135deg, #28a745 0%, #20c997 100%)';
    if (props.$active) return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
    return '#e9ecef';
  }};
  color: ${props => {
    if (props.$completed || props.$active) return 'white';
    return '#6c757d';
  }};
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 1.2rem;
  margin-bottom: 0.75rem;
  transition: all 0.3s ease;
  box-shadow: ${props => {
    if (props.$active) return '0 8px 24px rgba(102, 126, 234, 0.4)';
    if (props.$completed) return '0 4px 16px rgba(40, 167, 69, 0.3)';
    return '0 2px 8px rgba(0,0,0,0.1)';
  }};
  border: 3px solid ${props => {
    if (props.$completed) return '#28a745';
    if (props.$active) return '#667eea';
    return 'transparent';
  }};
`;

const StepTitle = styled.span`
  font-size: 1rem;
  font-weight: 600;
  color: ${props => {
    if (props.$completed) return '#28a745';
    if (props.$active) return '#667eea';
    return '#6c757d';
  }};
  text-align: center;
  max-width: 100px;
  line-height: 1.3;
  font-family: 'Yekan Bakh', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
`;

const Connector = styled.div`
  width: 50px;
  height: 3px;
  background: ${props => props.$completed ? 'linear-gradient(90deg, #28a745 0%, #20c997 100%)' : '#e9ecef'};
  margin: 0 15px;
  align-self: center;
  transition: all 0.3s ease;
  border-radius: 2px;
  box-shadow: ${props => props.$completed ? '0 2px 8px rgba(40, 167, 69, 0.3)' : 'none'};
`;

const StepIndicator = ({ steps, currentStep, onStepClick }) => {
  return (
    <StepIndicatorContainer>
      {steps.map((step, index) => {
        const stepNumber = index + 1;
        const isActive = stepNumber === currentStep;
        const isCompleted = stepNumber < currentStep;
        
        return (
          <React.Fragment key={step.id}>
            <Step onClick={() => onStepClick(stepNumber)}>
              <StepCircle 
                $active={isActive}
                $completed={isCompleted}
              >
                {isCompleted ? '✓' : stepNumber}
              </StepCircle>
              <StepTitle 
                $active={isActive}
                $completed={isCompleted}
              >
                {step.title}
              </StepTitle>
            </Step>
            {index < steps.length - 1 && (
              <Connector $completed={isCompleted} />
            )}
          </React.Fragment>
        );
      })}
    </StepIndicatorContainer>
  );
};

export default StepIndicator;

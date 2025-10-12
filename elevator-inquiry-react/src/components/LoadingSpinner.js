import React from 'react';
import styled, { keyframes } from 'styled-components';

const spin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

const SpinnerContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: ${props => props.fullHeight ? '100vh' : '200px'};
  padding: 2rem;
`;

const Spinner = styled.div`
  width: ${props => props.size || '40px'};
  height: ${props => props.size || '40px'};
  border: 4px solid #f3f3f3;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  animation: ${spin} 1s linear infinite;
  margin-bottom: 1rem;
`;

const LoadingText = styled.p`
  color: #6c757d;
  font-size: 1.1rem;
  margin: 0;
  text-align: center;
`;

const LoadingSpinner = ({ 
  size = '40px', 
  text = 'در حال بارگذاری...', 
  fullHeight = false 
}) => {
  return (
    <SpinnerContainer fullHeight={fullHeight}>
      <Spinner size={size} />
      <LoadingText>{text}</LoadingText>
    </SpinnerContainer>
  );
};

export default LoadingSpinner;

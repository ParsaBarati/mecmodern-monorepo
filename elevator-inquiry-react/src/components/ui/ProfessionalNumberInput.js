import React, { useState, useRef } from 'react';
import styled from 'styled-components';

const NumberInputContainer = styled.div`
  position: relative;
  width: 100%;
  font-family: 'Yekan Bakh', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
`;

const InputWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
`;

const NumberInput = styled.input`
  flex: 1;
  padding: 14px 16px;
  border: 2px solid ${props => props.$isFocused ? '#667eea' : '#e1e5e9'};
  border-radius: 12px;
  background: white;
  font-size: 1rem;
  font-weight: 500;
  color: #2c3e50;
  text-align: right;
  direction: rtl;
  transition: all 0.3s ease;
  box-shadow: ${props => props.$isFocused ? '0 4px 20px rgba(102, 126, 234, 0.15)' : '0 2px 8px rgba(0,0,0,0.05)'};
  
  &:focus {
    outline: none;
  }
  
  &:hover {
    border-color: #667eea;
    box-shadow: 0 4px 20px rgba(102, 126, 234, 0.1);
  }
  
  &::placeholder {
    color: #6c757d;
  }
  
  /* Hide default number input arrows */
  &::-webkit-outer-spin-button,
  &::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
  
  &[type=number] {
    -moz-appearance: textfield;
  }
`;

const ButtonContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const ArrowButton = styled.button`
  width: 32px;
  height: 32px;
  border: none;
  background: ${props => props.disabled ? '#f8f9fa' : '#667eea'};
  color: ${props => props.disabled ? '#adb5bd' : 'white'};
  border-radius: 8px;
  cursor: ${props => props.disabled ? 'not-allowed' : 'pointer'};
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  font-size: 14px;
  font-weight: bold;
  
  &:hover {
    background: ${props => props.disabled ? '#f8f9fa' : '#5a6fd8'};
    transform: ${props => props.disabled ? 'none' : 'scale(1.05)'};
  }
  
  &:active {
    transform: ${props => props.disabled ? 'none' : 'scale(0.95)'};
  }
`;

const ArrowIcon = styled.div`
  width: 0;
  height: 0;
  
  &.up {
    border-left: 6px solid transparent;
    border-right: 6px solid transparent;
    border-bottom: 8px solid currentColor;
  }
  
  &.down {
    border-left: 6px solid transparent;
    border-right: 6px solid transparent;
    border-top: 8px solid currentColor;
  }
`;

const Label = styled.label`
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #495057;
  font-size: 0.95rem;
`;

const ErrorMessage = styled.div`
  margin-top: 6px;
  color: #dc3545;
  font-size: 0.85rem;
  font-weight: 500;
`;

const ProfessionalNumberInput = ({
  value,
  onChange,
  min = 0,
  max = 999999,
  step = 1,
  placeholder = "عدد وارد کنید...",
  label,
  error,
  disabled = false,
  className = "",
  precision = 0,
  hideArrows = false
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef(null);

  const handleIncrement = () => {
    if (disabled) return;
    const currentValue = parseFloat(value) || 0;
    const newValue = Math.min(currentValue + step, max);
    onChange(precision > 0 ? parseFloat(newValue.toFixed(precision)) : Math.round(newValue));
  };

  const handleDecrement = () => {
    if (disabled) return;
    const currentValue = parseFloat(value) || 0;
    const newValue = Math.max(currentValue - step, min);
    onChange(precision > 0 ? parseFloat(newValue.toFixed(precision)) : Math.round(newValue));
  };

  const handleInputChange = (e) => {
    const inputValue = e.target.value;
    
    // اجازه دادن به کاربر برای خالی کردن فیلد
    if (inputValue === '') {
      onChange('');
      return;
    }
    
    // اجازه دادن به کاربر برای تایپ اعداد اعشاری (مثل "3." یا "3.6")
    // بدون گرد کردن فوری
    const numValue = parseFloat(inputValue);
    if (!isNaN(numValue)) {
      // فقط بررسی محدوده، بدون گرد کردن
      if (numValue >= min && numValue <= max) {
        onChange(inputValue);
      } else {
        // اگر خارج از محدوده است، محدود کن
        const clampedValue = Math.min(Math.max(numValue, min), max);
        onChange(precision > 0 ? parseFloat(clampedValue.toFixed(precision)) : Math.round(clampedValue));
      }
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    
    // وقتی کاربر از فیلد خارج می‌شود، مقدار را فرمت کن
    if (value !== '') {
      const numValue = parseFloat(value);
      if (!isNaN(numValue)) {
        const clampedValue = Math.min(Math.max(numValue, min), max);
        const formattedValue = precision > 0 ? parseFloat(clampedValue.toFixed(precision)) : Math.round(clampedValue);
        onChange(formattedValue);
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      handleIncrement();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      handleDecrement();
    }
  };

  const isIncrementDisabled = disabled || (parseFloat(value) || 0) >= max;
  const isDecrementDisabled = disabled || (parseFloat(value) || 0) <= min;

  return (
    <NumberInputContainer className={className}>
      {label && <Label>{label}</Label>}
      <InputWrapper>
        <NumberInput
          ref={inputRef}
          type="number"
          value={value}
          onChange={handleInputChange}
          onFocus={() => setIsFocused(true)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          $isFocused={isFocused}
        />
        
        {!hideArrows && (
          <ButtonContainer>
            <ArrowButton
              onClick={handleIncrement}
              disabled={isIncrementDisabled}
              type="button"
            >
              <ArrowIcon className="up" />
            </ArrowButton>
            
            <ArrowButton
              onClick={handleDecrement}
              disabled={isDecrementDisabled}
              type="button"
            >
              <ArrowIcon className="down" />
            </ArrowButton>
          </ButtonContainer>
        )}
      </InputWrapper>
      {error && <ErrorMessage>{error}</ErrorMessage>}
    </NumberInputContainer>
  );
};

export default ProfessionalNumberInput;

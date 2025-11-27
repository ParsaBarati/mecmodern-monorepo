import React, { useState, useRef, useEffect, useContext, useMemo } from 'react';
import styled from 'styled-components';
import { ValidationContext } from './ProfessionalValidator';

// Global z-index counter for managing dropdown layering
// Start from a very high z-index to ensure dropdowns appear above all other content
let zIndexCounter = 9999999;

const SelectContainer = styled.div`
  position: relative;
  width: 100%;
  font-family: 'Yekan Bakh', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
  overflow: visible;
  z-index: ${props => props.$isOpen ? (props.$zIndex || 9999999) : 'auto'};
`;

const SelectButton = styled.button`
  width: 100%;
  padding: 14px 16px;
  border: 2px solid ${props => {
    if (props.$validationStatus === 'error') return '#dc2626';
    if (props.$validationStatus === 'warning') return '#d97706';
    if (props.$validationStatus === 'success') return '#16a34a';
    if (props.$isOpen) return '#667eea';
    return '#e1e5e9';
  }};
  border-radius: 12px;
  background: white;
  text-align: right;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1rem;
  font-weight: 500;
  color: ${props => props.$hasValue ? '#2c3e50' : '#6c757d'};
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: ${props => {
    if (props.$validationStatus === 'error') return '0 4px 20px rgba(220, 38, 38, 0.15)';
    if (props.$validationStatus === 'warning') return '0 4px 20px rgba(217, 119, 6, 0.15)';
    if (props.$validationStatus === 'success') return '0 4px 20px rgba(22, 163, 74, 0.15)';
    return props.$isOpen ? '0 4px 20px rgba(102, 126, 234, 0.15)' : '0 2px 8px rgba(0,0,0,0.05)';
  }};
  
  &:hover {
    border-color: ${props => {
      if (props.$validationStatus === 'error') return '#dc2626';
      if (props.$validationStatus === 'warning') return '#d97706';
      if (props.$validationStatus === 'success') return '#16a34a';
      return '#667eea';
    }};
    box-shadow: ${props => {
      if (props.$validationStatus === 'error') return '0 4px 20px rgba(220, 38, 38, 0.2)';
      if (props.$validationStatus === 'warning') return '0 4px 20px rgba(217, 119, 6, 0.2)';
      if (props.$validationStatus === 'success') return '0 4px 20px rgba(22, 163, 74, 0.2)';
      return '0 4px 20px rgba(102, 126, 234, 0.1)';
    }};
  }
  
  &:focus {
    outline: none;
    border-color: ${props => {
      if (props.$validationStatus === 'error') return '#dc2626';
      if (props.$validationStatus === 'warning') return '#d97706';
      if (props.$validationStatus === 'success') return '#16a34a';
      return '#667eea';
    }};
    box-shadow: ${props => {
      if (props.$validationStatus === 'error') return '0 0 0 4px rgba(220, 38, 38, 0.1)';
      if (props.$validationStatus === 'warning') return '0 0 0 4px rgba(217, 119, 6, 0.1)';
      if (props.$validationStatus === 'success') return '0 0 0 4px rgba(22, 163, 74, 0.1)';
      return '0 0 0 4px rgba(102, 126, 234, 0.1)';
    }};
  }
`;

const SelectText = styled.span`
  flex: 1;
  text-align: right;
`;

const SelectIcon = styled.div`
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.3s ease;
  transform: ${props => props.$isOpen ? 'rotate(180deg)' : 'rotate(0deg)'};
  
  &::after {
    content: '';
    width: 0;
    height: 0;
    border-left: 6px solid transparent;
    border-right: 6px solid transparent;
    border-top: 8px solid #6c757d;
  }
`;

const Dropdown = styled.div`
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 2px solid ${props => {
    if (props.$validationStatus === 'error') return '#dc2626';
    if (props.$validationStatus === 'warning') return '#d97706';
    if (props.$validationStatus === 'success') return '#16a34a';
    return '#e1e5e9';
  }};
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.12);
  z-index: ${props => props.$zIndex ? props.$zIndex + 1 : 99999999};
  max-height: 300px;
  overflow-y: auto;
  margin-top: 4px;
  display: ${props => props.$isOpen ? 'block' : 'none'};
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 12px 16px;
  border: none;
  border-bottom: 1px solid #e1e5e9;
  border-radius: 12px 12px 0 0;
  font-size: 1rem;
  text-align: right;
  background: #f8f9fa;
  
  &:focus {
    outline: none;
    background: white;
  }
  
  &::placeholder {
    color: #6c757d;
  }
`;

const OptionList = styled.div`
  max-height: 200px;
  overflow-y: auto;
`;

const Option = styled.div`
  padding: 12px 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  border-bottom: 1px solid #f1f3f4;
  text-align: right;
  font-size: 1rem;
  color: #2c3e50;
  
  &:hover {
    background: #f8f9fa;
    color: #667eea;
  }
  
  &:last-child {
    border-bottom: none;
  }
  
  &.selected {
    background: #e8f4fd;
    color: #667eea;
    font-weight: 600;
  }
`;

const NoResults = styled.div`
  padding: 20px;
  text-align: center;
  color: #6c757d;
  font-style: italic;
`;

const ProfessionalSelect = ({ 
  options = [], 
  value, 
  onChange, 
  placeholder = "انتخاب کنید...",
  searchable = true,
  disabled = false,
  className = "",
  hideArrow = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [zIndex, setZIndex] = useState(null);
  const selectRef = useRef(null);
  const searchRef = useRef(null);
  const dropdownRef = useRef(null);
  const validation = useContext(ValidationContext);

  const filteredOptions = options.filter(option =>
    option.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedOption = options.find(option => option.value === value);

  useEffect(() => {
    if (isOpen) {
      // Increment z-index counter and assign it to this dropdown
      zIndexCounter += 1;
      setZIndex(zIndexCounter);
    } else {
      // Reset z-index when closed
      setZIndex(null);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (selectRef.current && !selectRef.current.contains(event.target) &&
          dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && searchable && searchRef.current) {
      searchRef.current.focus();
    }
  }, [isOpen, searchable]);

  const handleSelect = (option) => {
    onChange(option.value);
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      setSearchTerm('');
    }
  };

  const validationStatus = useMemo(() => {
    if (!validation) return null;
    if (validation.type === 'error') return 'error';
    if (validation.type === 'warning') return 'warning';
    if (validation.type === 'success' && value) return 'success';
    return null;
  }, [validation, value]);

  return (
    <SelectContainer ref={selectRef} className={className} $isOpen={isOpen} $zIndex={zIndex}>
      <SelectButton
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        $isOpen={isOpen}
        $hasValue={!!selectedOption}
        disabled={disabled}
        onKeyDown={handleKeyDown}
        $validationStatus={validationStatus}
      >
        <SelectText>
          {selectedOption ? selectedOption.label : placeholder}
        </SelectText>
        {!hideArrow && <SelectIcon $isOpen={isOpen} />}
      </SelectButton>
      
      <Dropdown 
        ref={dropdownRef}
        $isOpen={isOpen} 
        $validationStatus={validationStatus}
        $zIndex={zIndex || 9999999}
      >
        {searchable && (
          <SearchInput
            ref={searchRef}
            type="text"
            placeholder="جستجو..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        )}
        
        <OptionList>
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option) => (
              <Option
                key={option.value}
                className={option.value === value ? 'selected' : ''}
                onClick={() => handleSelect(option)}
              >
                {option.label}
              </Option>
            ))
          ) : (
            <NoResults>نتیجه‌ای یافت نشد</NoResults>
          )}
        </OptionList>
      </Dropdown>
    </SelectContainer>
  );
};

export default ProfessionalSelect;

import React, { useState } from 'react';
import styled from 'styled-components';

const StepContainer = styled.div`
  max-width: 800px;
  margin: 0 auto;
`;

const Section = styled.div`
  background: white;
  border-radius: 12px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
`;

const SectionTitle = styled.h3`
  color: #495057;
  margin-bottom: 1.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #e9ecef;
`;

const AccessoryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1rem;
`;

const AccessoryItem = styled.div`
  border: 2px solid ${props => props.selected ? '#28a745' : '#e1e5e9'};
  border-radius: 12px;
  padding: 1.5rem;
  cursor: pointer;
  transition: all 0.3s ease;
  background: ${props => props.selected ? '#f8fff8' : 'white'};
  
  &:hover {
    border-color: #28a745;
    transform: translateY(-2px);
  }
`;

const AccessoryHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
`;

const AccessoryName = styled.h4`
  margin: 0;
  color: ${props => props.selected ? '#28a745' : '#495057'};
`;

const AccessoryPrice = styled.span`
  font-weight: bold;
  color: #28a745;
`;

const AccessoryDescription = styled.p`
  color: #6c757d;
  margin-bottom: 1rem;
  font-size: 0.9rem;
`;

const QuantityContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const QuantityLabel = styled.label`
  font-weight: 500;
  color: #495057;
`;

const QuantityInput = styled.input`
  width: 80px;
  padding: 8px 12px;
  border: 2px solid #e1e5e9;
  border-radius: 6px;
  text-align: center;
  
  &:focus {
    outline: none;
    border-color: #28a745;
  }
`;

const AccessoriesStep = ({ formData, updateFormData }) => {
  const [accessories, setAccessories] = useState(formData.accessories || []);

  const availableAccessories = [
    {
      id: 'mirror',
      name: 'آینه',
      description: 'آینه دیواری برای کابین',
      price: 500000,
      unit: 'عدد'
    },
    {
      id: 'handrail',
      name: 'دستگیره',
      description: 'دستگیره دیواری کابین',
      price: 300000,
      unit: 'عدد'
    },
    {
      id: 'emergency_phone',
      name: 'تلفن اضطراری',
      description: 'تلفن اضطراری در کابین',
      price: 2000000,
      unit: 'عدد'
    },
    {
      id: 'cctv',
      name: 'دوربین مداربسته',
      description: 'دوربین نظارت در کابین',
      price: 3000000,
      unit: 'عدد'
    },
    {
      id: 'music_system',
      name: 'سیستم صوتی',
      description: 'سیستم پخش موسیقی در کابین',
      price: 1500000,
      unit: 'عدد'
    },
    {
      id: 'air_conditioning',
      name: 'تهویه مطبوع',
      description: 'سیستم تهویه مطبوع کابین',
      price: 5000000,
      unit: 'عدد'
    },
    {
      id: 'floor_display',
      name: 'نمایشگر طبقه',
      description: 'نمایشگر دیجیتال طبقه',
      price: 800000,
      unit: 'عدد'
    },
    {
      id: 'voice_announcement',
      name: 'اعلان صوتی',
      description: 'سیستم اعلان صوتی طبقات',
      price: 1200000,
      unit: 'عدد'
    }
  ];

  const toggleAccessory = (accessory) => {
    const existingIndex = accessories.findIndex(a => a.id === accessory.id);
    
    if (existingIndex >= 0) {
      // Remove accessory
      const newAccessories = accessories.filter(a => a.id !== accessory.id);
      setAccessories(newAccessories);
      updateFormData({ accessories: newAccessories });
    } else {
      // Add accessory
      const newAccessories = [...accessories, { ...accessory, quantity: 1 }];
      setAccessories(newAccessories);
      updateFormData({ accessories: newAccessories });
    }
  };

  const updateQuantity = (accessoryId, quantity) => {
    const newAccessories = accessories.map(a => 
      a.id === accessoryId ? { ...a, quantity: parseInt(quantity) || 1 } : a
    );
    setAccessories(newAccessories);
    updateFormData({ accessories: newAccessories });
  };

  const isSelected = (accessoryId) => {
    return accessories.some(a => a.id === accessoryId);
  };

  const getQuantity = (accessoryId) => {
    const accessory = accessories.find(a => a.id === accessoryId);
    return accessory ? accessory.quantity : 1;
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('fa-IR').format(price) + ' ریال';
  };

  return (
    <StepContainer>
      <Section>
        <SectionTitle>تجهیزات جانبی</SectionTitle>
        <p style={{ color: '#6c757d', marginBottom: '2rem' }}>
          تجهیزات اضافی مورد نیاز برای آسانسور را انتخاب کنید:
        </p>
        
        <AccessoryGrid>
          {availableAccessories.map(accessory => (
            <AccessoryItem
              key={accessory.id}
              selected={isSelected(accessory.id)}
              onClick={() => toggleAccessory(accessory)}
            >
              <AccessoryHeader>
                <AccessoryName selected={isSelected(accessory.id)}>
                  {accessory.name}
                </AccessoryName>
                <AccessoryPrice>
                  {formatPrice(accessory.price)}
                </AccessoryPrice>
              </AccessoryHeader>
              
              <AccessoryDescription>
                {accessory.description}
              </AccessoryDescription>
              
              {isSelected(accessory.id) && (
                <QuantityContainer>
                  <QuantityLabel>تعداد:</QuantityLabel>
                  <QuantityInput
                    type="number"
                    value={getQuantity(accessory.id)}
                    onChange={(e) => updateQuantity(accessory.id, e.target.value)}
                    min="1"
                    max="10"
                    onClick={(e) => e.stopPropagation()}
                  />
                  <span>{accessory.unit}</span>
                </QuantityContainer>
              )}
            </AccessoryItem>
          ))}
        </AccessoryGrid>
      </Section>

      {accessories.length > 0 && (
        <Section>
          <SectionTitle>خلاصه تجهیزات انتخاب شده</SectionTitle>
          <div style={{ background: '#f8f9fa', padding: '1.5rem', borderRadius: '8px' }}>
            {accessories.map(accessory => (
              <div key={accessory.id} style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: '0.5rem 0',
                borderBottom: '1px solid #e9ecef'
              }}>
                <div>
                  <strong>{accessory.name}</strong>
                  <span style={{ color: '#6c757d', marginRight: '1rem' }}>
                    × {accessory.quantity} {accessory.unit}
                  </span>
                </div>
                <div style={{ color: '#28a745', fontWeight: 'bold' }}>
                  {formatPrice(accessory.price * accessory.quantity)}
                </div>
              </div>
            ))}
            
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              padding: '1rem 0 0 0',
              borderTop: '2px solid #28a745',
              marginTop: '1rem'
            }}>
              <strong>مجموع تجهیزات:</strong>
              <strong style={{ color: '#28a745', fontSize: '1.2rem' }}>
                {formatPrice(accessories.reduce((sum, a) => sum + (a.price * a.quantity), 0))}
              </strong>
            </div>
          </div>
        </Section>
      )}
    </StepContainer>
  );
};

export default AccessoriesStep;

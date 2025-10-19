import React, { useState, useEffect, useMemo, useCallback } from 'react';
import styled from 'styled-components';
import { 
  ProfessionalCard, 
  ProfessionalNumberInput, 
  Icon 
} from '../ui';

const StepContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 1rem;
`;

const AccessoryTypeContainer = styled.div`
  display: flex;
  justify-content: center;
  gap: 2rem;
  margin-bottom: 2rem;
`;

const AccessoryTypeOption = styled.div`
  border: 2px solid ${props => props.selected ? '#28a745' : '#e1e5e9'};
  border-radius: 12px;
  padding: 1.5rem 2rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: ${props => props.selected ? '#f8fff8' : 'white'};
  min-width: 200px;
  
  &:hover {
    border-color: #28a745;
    transform: translateY(-2px);
  }
`;

const AccessoryTypeTitle = styled.h4`
  margin-bottom: 0.5rem;
  color: ${props => props.selected ? '#28a745' : '#495057'};
`;

const AccessoriesTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-top: 2rem;
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
`;

const TableHeader = styled.thead`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
`;

const TableHeaderCell = styled.th`
  padding: 1rem;
  text-align: center;
  font-weight: 600;
  border: none;
`;

const TableBody = styled.tbody``;

const TableRow = styled.tr`
  &:nth-child(even) {
    background: #f8f9fa;
  }
  
  &:hover {
    background: #e8f5e8;
  }
`;

const TableCell = styled.td`
  padding: 1rem;
  text-align: center;
  border-bottom: 1px solid #e9ecef;
`;

const QuantityContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
`;

const PriceCell = styled.td`
  padding: 1rem;
  text-align: center;
  border-bottom: 1px solid #e9ecef;
  font-weight: 600;
  color: #28a745;
`;

const TotalRow = styled.tr`
  background: linear-gradient(135deg, #28a745 0%, #20c997 100%) !important;
  color: white;
  font-weight: bold;
`;

const TotalCell = styled.td`
  padding: 1rem;
  text-align: center;
  font-size: 1.1rem;
  font-weight: bold;
`;

const AccessoriesTableStep = ({ formData, updateFormData }) => {
  const [accessoryType, setAccessoryType] = useState(formData.accessoryType || 'with');
  const [accessories, setAccessories] = useState(formData.accessories || []);

  // قیمت‌های پایه متعلقات (بر اساس نوع ریل)
  const getRailPrice = useCallback((capacity) => {
    // انتخاب نوع ریل بر اساس ظرفیت (مطابق اکسل)
    if (capacity <= 9) {
      return { name: 'T5T9', price: 850000 };
    } else if (capacity >= 16) {
      return { name: 'T5T16', price: 1200000 };
    } else {
      return { name: 'T5T16 کشش سرد تیغه 90 چین', price: 1350000 };
    }
  }, []);

  // قیمت‌های پایه سایر متعلقات
  const basePrices = useMemo(() => ({
    door: 2000000, // ریال
    bolt8: 5000, // ریال
    bolt10: 7000, // ریال
    bolt12: 10000, // ریال
    locme5: 15000, // ریال
    locme9: 25000, // ریال
    bracketWeight: 100000, // ریال
    bracketCabin: 150000, // ریال
    backSupport: 80000 // ریال
  }), []);

  // محاسبه خودکار تعداد بر اساس انتخاب‌های قبلی
  const calculateQuantities = useCallback(() => {
    const quantities = {
      railCold: 0,
      door: 0,
      bolt8: 0,
      bolt10: 0,
      bolt12: 0,
      locme5: 0,
      locme9: 0,
      bracketWeight: 0,
      bracketCabin: 0,
      backSupport: 0
    };

    // محاسبه ریل بر اساس ظرفیت و تعداد توقف (مطابق اکسل)
    const capacity = parseInt(formData.capacity) || 0;
    const stops = parseInt(formData.stops) || parseInt(formData.floors) || 0;
    
    // تعیین نوع ریل بر اساس ظرفیت
    const railInfo = getRailPrice(capacity);
    
    // محاسبه برای همه ظرفیت‌ها (مطابق اکسل)
    if (capacity > 0 && stops > 0) {
      let pitDepth;
      
      // اگر کاربر طول چاله را وارد کرده، از آن استفاده کن
      if (formData.pitDepth && formData.pitDepth > 0) {
        pitDepth = parseFloat(formData.pitDepth);
        console.log('طول چاله توسط کاربر وارد شد:', pitDepth);
      } else {
        // وگرنه محاسبه کن
        // ارتفاع طبقه بر اساس نوع کاربری (مطابق lookup table)
        const buildingTypeHeights = {
          'مسکونی': 3.6,
          'اداری': 4.5,
          'تجاری': 6,
          'بیمارستان': 4.5
        };
        const floorHeight = buildingTypeHeights[formData.buildingType] || 3.6;
        
        // فرمول: pitDepth = ((stops-1) * floorHeight) + 6
        pitDepth = ((stops - 1) * floorHeight) + 6;
        console.log('طول چاله به صورت خودکار محاسبه شد:', {
          buildingType: formData.buildingType,
          floorHeight,
          stops,
          pitDepth
        });
      }
      
      // فرمول: railQuantity = roundup(((pitDepth/5)*2)) - گرد به عدد صحیح
      quantities.railCold = Math.ceil((pitDepth / 5) * 2);
      
      console.log('ریل محاسبه شد:', {
        capacity,
        railType: railInfo.name,
        railPrice: railInfo.price,
        stops,
        pitDepth,
        railQuantity: quantities.railCold
      });
    } else {
      console.log('محاسبه ریل: ظرفیت یا تعداد توقف وارد نشده', { capacity, stops });
    }

    // محاسبه درب (بر اساس نوع درب انتخاب شده)
    if (formData.doorType) {
      quantities.door = 1; // One door type selected
    }

    // محاسبه پیچ و مهره (بر اساس تعداد طبقات)
    if (formData.floors) {
      quantities.bolt8 = formData.floors * 4;
      quantities.bolt10 = formData.floors * 6;
      quantities.bolt12 = formData.floors * 2;
    }

    // محاسبه لقمه (بر اساس نوع درب)
    if (formData.doorType === 'auto') {
      quantities.locme5 = 2;
      quantities.locme9 = 1;
    } else if (formData.doorType === 'semi') {
      quantities.locme5 = 1;
    }

    // محاسبه براکت‌ها (بر اساس تعداد طبقات)
    if (formData.floors) {
      quantities.bracketWeight = formData.floors;
      quantities.bracketCabin = formData.floors;
    }

    // محاسبه پشت بند (بر اساس ارتفاع)
    if (formData.heights && formData.heights.length > 0) {
      const totalHeight = formData.heights.reduce((sum, h) => sum + (parseFloat(h.height) || 0), 0);
      quantities.backSupport = Math.ceil(totalHeight / 300); // هر 300 سانتی‌متر یک پشت بند
    }

    return quantities;
  }, [formData.doorType, formData.floors, formData.heights, formData.capacity, formData.stops, formData.buildingType, formData.pitDepth, getRailPrice]);

  useEffect(() => {
    // فقط در صورت تغییر در formData.doorType, formData.floors, formData.heights محاسبه کن
    // و نه در صورت تغییر در accessories (که توسط کاربر انجام شده)
    const quantities = calculateQuantities();
    const capacity = parseInt(formData.capacity) || 0;
    const railInfo = getRailPrice(capacity);
    
    const newAccessories = [
      {
        id: 'railCold',
        name: `ریل - ${railInfo.name}`,
        unit: 'متر',
        basePrice: railInfo.price,
        quantity: quantities.railCold,
        totalPrice: quantities.railCold * railInfo.price
      },
      {
        id: 'door',
        name: 'درب',
        unit: 'عدد',
        basePrice: basePrices.door,
        quantity: quantities.door,
        totalPrice: quantities.door * basePrices.door
      },
      {
        id: 'bolt8',
        name: 'پیچ و مهره ۸',
        unit: 'عدد',
        basePrice: basePrices.bolt8,
        quantity: quantities.bolt8,
        totalPrice: quantities.bolt8 * basePrices.bolt8
      },
      {
        id: 'bolt10',
        name: 'پیچ و مهره ۱۰',
        unit: 'عدد',
        basePrice: basePrices.bolt10,
        quantity: quantities.bolt10,
        totalPrice: quantities.bolt10 * basePrices.bolt10
      },
      {
        id: 'bolt12',
        name: 'پیچ و مهره ۱۲',
        unit: 'عدد',
        basePrice: basePrices.bolt12,
        quantity: quantities.bolt12,
        totalPrice: quantities.bolt12 * basePrices.bolt12
      },
      {
        id: 'locme5',
        name: 'لقمه ۵',
        unit: 'عدد',
        basePrice: basePrices.locme5,
        quantity: quantities.locme5,
        totalPrice: quantities.locme5 * basePrices.locme5
      },
      {
        id: 'locme9',
        name: 'لقمه ۹',
        unit: 'عدد',
        basePrice: basePrices.locme9,
        quantity: quantities.locme9,
        totalPrice: quantities.locme9 * basePrices.locme9
      },
      {
        id: 'bracketWeight',
        name: 'براکت وزنه',
        unit: 'عدد',
        basePrice: basePrices.bracketWeight,
        quantity: quantities.bracketWeight,
        totalPrice: quantities.bracketWeight * basePrices.bracketWeight
      },
      {
        id: 'bracketCabin',
        name: 'براکت کابین',
        unit: 'عدد',
        basePrice: basePrices.bracketCabin,
        quantity: quantities.bracketCabin,
        totalPrice: quantities.bracketCabin * basePrices.bracketCabin
      },
      {
        id: 'backSupport',
        name: 'پشت بند',
        unit: 'عدد',
        basePrice: basePrices.backSupport,
        quantity: quantities.backSupport,
        totalPrice: quantities.backSupport * basePrices.backSupport
      }
    ];

    setAccessories(newAccessories);
    updateFormData({ accessories: newAccessories, accessoryType });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.doorType, formData.floors, formData.heights, formData.capacity, accessoryType, basePrices, calculateQuantities, getRailPrice]);

  const handleQuantityChange = (id, quantity) => {
    const newAccessories = accessories.map(accessory => {
      if (accessory.id === id) {
        return {
          ...accessory,
          quantity: parseInt(quantity) || 0,
          totalPrice: (parseInt(quantity) || 0) * accessory.basePrice
        };
      }
      return accessory;
    });
    setAccessories(newAccessories);
    updateFormData({ accessories: newAccessories });
  };

  const handleAccessoryTypeChange = (type) => {
    setAccessoryType(type);
    updateFormData({ accessoryType: type });
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('fa-IR').format(price) + ' ریال';
  };

  const totalAmount = accessories.reduce((sum, accessory) => sum + accessory.totalPrice, 0);

  return (
    <StepContainer>
      <ProfessionalCard 
        title="انتخاب متعلقات" 
        icon={<Icon name="gear" size="large" />}
        elevation={2}
        subtitle="آیا آسانسور با متعلقات مورد نیاز است؟"
      >
        <AccessoryTypeContainer>
          <AccessoryTypeOption
            selected={accessoryType === 'with'}
            onClick={() => handleAccessoryTypeChange('with')}
          >
            <AccessoryTypeTitle selected={accessoryType === 'with'}>
              با متعلقات
            </AccessoryTypeTitle>
          </AccessoryTypeOption>
          <AccessoryTypeOption
            selected={accessoryType === 'without'}
            onClick={() => handleAccessoryTypeChange('without')}
          >
            <AccessoryTypeTitle selected={accessoryType === 'without'}>
              بی متعلقات
            </AccessoryTypeTitle>
          </AccessoryTypeOption>
        </AccessoryTypeContainer>
      </ProfessionalCard>

      {accessoryType === 'with' && (
        <ProfessionalCard 
          title="جدول متعلقات" 
          icon={<Icon name="ruler" size="large" />}
          elevation={2}
          subtitle="تعداد متعلقات بر اساس انتخاب‌های قبلی شما محاسبه شده است. در صورت نیاز می‌توانید تغییر دهید."
        >
          <AccessoriesTable>
            <TableHeader>
              <tr>
                <TableHeaderCell>شرح کالا</TableHeaderCell>
                <TableHeaderCell>تعداد</TableHeaderCell>
                <TableHeaderCell>قیمت واحد</TableHeaderCell>
                <TableHeaderCell>قیمت کل</TableHeaderCell>
              </tr>
            </TableHeader>
            <TableBody>
              {accessories.map(accessory => (
                <TableRow key={accessory.id}>
                  <TableCell>{accessory.name}</TableCell>
                  <TableCell>
                    <QuantityContainer>
                      <ProfessionalNumberInput
                        value={accessory.quantity}
                        onChange={(value) => handleQuantityChange(accessory.id, value)}
                        min={0}
                        step={1}
                        size="small"
                        style={{ width: '120px' }}
                      />
                      <div style={{ fontSize: '0.8rem', color: '#6c757d' }}>
                        {accessory.unit}
                      </div>
                    </QuantityContainer>
                  </TableCell>
                  <PriceCell>{formatPrice(accessory.basePrice)}</PriceCell>
                  <PriceCell>{formatPrice(accessory.totalPrice)}</PriceCell>
                </TableRow>
              ))}
              <TotalRow>
                <TotalCell colSpan="3">مجموع کل</TotalCell>
                <TotalCell>{formatPrice(totalAmount)}</TotalCell>
              </TotalRow>
            </TableBody>
          </AccessoriesTable>
        </ProfessionalCard>
      )}
    </StepContainer>
  );
};

export default AccessoriesTableStep;

import React from 'react';
import styled from 'styled-components';
import { formatPrice } from '../../utils/calculations';
import jsPDF from 'jspdf';
// Import both ways to ensure compatibility
import 'jspdf-autotable';
import autoTable from 'jspdf-autotable';

const StepContainer = styled.div`
  max-width: 1000px;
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

const SummaryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
`;

const SummaryItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;
  margin-bottom: 0.5rem;
`;

const SummaryLabel = styled.span`
  font-weight: 500;
  color: #495057;
`;

const SummaryValue = styled.span`
  color: #667eea;
  font-weight: 600;
`;


const PartsSection = styled.div`
  background: #e8f5e8;
  border: 2px solid #28a745;
  border-radius: 12px;
  padding: 2rem;
  margin-bottom: 2rem;
`;

const PartsTitle = styled.h3`
  color: #28a745;
  margin-bottom: 1.5rem;
  text-align: center;
`;

const PartsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1rem;
`;

const PartItem = styled.div`
  background: white;
  padding: 1rem;
  border-radius: 8px;
  border: 1px solid #28a745;
`;

const PartName = styled.div`
  font-weight: bold;
  color: #28a745;
  margin-bottom: 0.5rem;
`;

const PartDetails = styled.div`
  font-size: 0.9rem;
  color: #495057;
`;

const TotalCost = styled.div`
  background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
  color: white;
  border-radius: 12px;
  padding: 2rem;
  text-align: center;
  margin-bottom: 2rem;
`;

const TotalCostTitle = styled.h2`
  color: white;
  margin-bottom: 1rem;
`;

const TotalCostValue = styled.div`
  font-size: 2rem;
  font-weight: bold;
`;

const InvoiceTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-top: 1rem;
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
`;

const InvoiceTableHeader = styled.th`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1rem;
  text-align: center;
  font-weight: 600;
  border: 1px solid #e1e5e9;
`;

const InvoiceTableCell = styled.td`
  padding: 0.75rem 1rem;
  text-align: center;
  border: 1px solid #e1e5e9;
  color: #495057;
`;

const InvoiceTableRow = styled.tr`
  &:nth-child(even) {
    background: #f8f9fa;
  }
  
  &:hover {
    background: #e8f2ff;
  }
`;

const DownloadButtonsContainer = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-top: 2rem;
`;

const DownloadButton = styled.button`
  padding: 1rem 2rem;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  ${props => props.variant === 'excel' && `
    background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
    color: white;
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(40, 167, 69, 0.3);
    }
  `}
  
  ${props => props.variant === 'pdf' && `
    background: linear-gradient(135deg, #dc3545 0%, #c82333 100%);
    color: white;
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(220, 53, 69, 0.3);
    }
  `}
`;

const InvoiceHeader = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  margin-bottom: 1.5rem;
  padding: 1.5rem;
  background: #f8f9fa;
  border-radius: 8px;
`;

const InvoiceHeaderItem = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 0.5rem;
  border-bottom: 1px solid #dee2e6;
`;

const SummaryStep = ({ formData, onSubmit }) => {

  // Calculate door price based on number of leaves
  const calculateDoorPrice = () => {
    if (formData.doorType === 'auto' && formData.doorAutoPrice && formData.doorAutoLeaves) {
      const leavesCount = parseInt(formData.doorAutoLeaves) || 1;
      return formData.doorAutoPrice * leavesCount;
    } else if (formData.doorType === 'semi' && formData.doorSemiPrice) {
      return formData.doorSemiPrice;
    }
    return 0;
  };

  // Get formatted door price
  const getFormattedDoorPrice = () => {
    const totalDoorPrice = calculateDoorPrice();
    if (totalDoorPrice > 0) {
      const currency = formData.doorType === 'auto' ? formData.doorAutoCurrency : formData.doorSemiCurrency;
      return `${totalDoorPrice.toLocaleString('fa-IR')} ${currency || 'ریال'}`;
    }
    return null;
  };

  const calculateTotalCost = () => {
    let total = 0;
    
    // Add rail cost
    if (formData.railTotalPrice) {
      total += parseFloat(formData.railTotalPrice);
    } else if (formData.railQuantity) {
      const unitPrice = formData.selectedRailUnitPrice || formData.railPrice || 0;
      if (unitPrice > 0) {
        total += formData.railQuantity * unitPrice;
      }
    }
    
    // Add automatic door cost
    if (formData.floorDoorType === 'automatic' || formData.floorDoorType === 'combined') {
      if (formData.automaticDoorPrice) {
        const quantity = formData.floorDoorType === 'combined' 
          ? (formData.automaticDoorCount || 0)
          : (formData.totalFloorDoors || formData.stops || 0);
        total += parseFloat(formData.automaticDoorPrice || 0) * quantity;
      }
    }
    
    // Add hinged door cost
    if (formData.floorDoorType === 'hinged' || formData.floorDoorType === 'combined') {
      if (formData.hingedDoorPrice) {
        const quantity = formData.floorDoorType === 'combined' 
          ? (formData.hingedDoorCount || 0)
          : (formData.totalFloorDoors || formData.stops || 0);
        total += parseFloat(formData.hingedDoorPrice || 0) * quantity;
      }
    }
    
    // Add door cost (legacy - for backward compatibility, only if new door system is not used)
    if (!formData.floorDoorType) {
      total += calculateDoorPrice();
    }
    
    // Add motor cost
    if (formData.motorPrice) {
      total += formData.motorPrice;
    }
    
    // Add accessories cost from separate fields
    // براکت T9
    if (formData.bracket_t9 && parseInt(formData.bracket_t9) > 0) {
      total += parseInt(formData.bracket_t9) * 850000;
    }
    // براکت T5
    if (formData.bracket_t5 && parseInt(formData.bracket_t5) > 0) {
      total += parseInt(formData.bracket_t5) * 400000;
    }
    // لقمه T9
    if (formData.loghme_t9 && parseInt(formData.loghme_t9) > 0) {
      total += parseInt(formData.loghme_t9) * 75000;
    }
    // لقمه T5
    if (formData.loghme_t5 && parseInt(formData.loghme_t5) > 0) {
      total += parseInt(formData.loghme_t5) * 50000;
    }
    // پشت‌بند T5
    if (formData.pashtband_t5 && parseInt(formData.pashtband_t5) > 0) {
      const unitPrice = parseFloat(formData.pashtbandT5Price) || 1000;
      total += parseInt(formData.pashtband_t5) * unitPrice;
    }
    // پشت‌بند T9
    if (formData.pashtband_t9 && parseInt(formData.pashtband_t9) > 0) {
      const unitPrice = parseFloat(formData.pashtbandT9Price) || 2000;
      total += parseInt(formData.pashtband_t9) * unitPrice;
    }
    // پشت‌بند T16
    if (formData.pashtband_t16 && parseInt(formData.pashtband_t16) > 0) {
      const unitPrice = parseFloat(formData.pashtbandT16Price) || 3000;
      total += parseInt(formData.pashtband_t16) * unitPrice;
    }
    // پیچ نمره ۸
    if (formData.screw_8 && parseInt(formData.screw_8) > 0) {
      total += parseInt(formData.screw_8) * 5000;
    }
    // پیچ نمره ۱۰
    if (formData.screw_10 && parseInt(formData.screw_10) > 0) {
      total += parseInt(formData.screw_10) * 7000;
    }
    // پیچ نمره ۱۲
    if (formData.screw_12 && parseInt(formData.screw_12) > 0) {
      total += parseInt(formData.screw_12) * 10000;
    }
    
    // Add accessories cost from array
    if (formData.accessories && Array.isArray(formData.accessories) && formData.accessories.length > 0) {
      // نمایش متعلقاتی که quantity > 0 دارند (بدون توجه به accessoryType)
      total += formData.accessories.reduce((sum, accessory) => {
        const quantity = parseInt(accessory.quantity) || 0;
        if (quantity > 0) {
          const basePrice = parseFloat(accessory.basePrice) || parseFloat(accessory.unitPrice) || parseFloat(accessory.price) || 0;
          return sum + (parseFloat(accessory.totalPrice) || (quantity * basePrice));
        }
        return sum;
      }, 0);
    }
    
    // Add calculated parts cost if available
    if (formData.calculatedParts) {
      // استفاده از totals اگر موجود باشد
      if (formData.calculatedParts.totals && formData.calculatedParts.totals.totalPrice) {
        total += formData.calculatedParts.totals.totalPrice;
      } 
      // در غیر این صورت، محاسبه از parts
      else if (formData.calculatedParts.parts && typeof formData.calculatedParts.parts === 'object') {
        Object.values(formData.calculatedParts.parts).forEach(partData => {
          if (partData && typeof partData === 'object') {
            const quantity = partData.quantity || 0;
            if (quantity > 0) {
              const unitPrice = partData.unitPrice || 0;
              total += partData.totalPrice || (quantity * unitPrice);
            }
          }
        });
      }
    }
    
    return total;
  };

  const totalCost = calculateTotalCost();

  // تابع برای جمع‌آوری آیتم‌های پیش‌فاکتور
  const getInvoiceItems = () => {
    const items = [];
    let rowNumber = 1;

    // اضافه کردن ریل
    if (formData.railType && formData.railVariant && formData.railCountry) {
      // استفاده از railPrice یا selectedRailUnitPrice
      const unitPrice = formData.selectedRailUnitPrice || formData.railPrice || 0;
      const quantity = formData.railQuantity || 0;
      // محاسبه قیمت کل اگر موجود نباشد
      const totalPrice = formData.railTotalPrice > 0 ? formData.railTotalPrice : (quantity * unitPrice);
      
      if (quantity > 0 && unitPrice > 0) {
        items.push({
          row: rowNumber++,
          code: formData.railCode || 'R001',
          description: `ریل ${formData.railType || ''} ${formData.railVariant || ''} ${formData.railCountry || ''}`,
          unit: formData.railUnit || 'جفت',
          quantity: quantity,
          unitPrice: unitPrice,
          totalPrice: totalPrice,
          discount: 0,
          afterDiscount: totalPrice
        });
      }
    }

    // اضافه کردن درب اتوماتیک
    if (formData.floorDoorType === 'automatic' || formData.floorDoorType === 'combined') {
      if (formData.selectedFloorDoorId && formData.automaticDoorPrice) {
        const quantity = formData.floorDoorType === 'combined' 
          ? (formData.automaticDoorCount || 0)
          : (formData.totalFloorDoors || formData.stops || 0);
        const totalPrice = parseFloat(formData.automaticDoorPrice || 0) * quantity;
        items.push({
          row: rowNumber++,
          code: formData.automaticDoorProductCode || 'D001',
          description: formData.automaticDoorDescription || `درب اتوماتیک ${formData.automaticDoorSize || ''} - ${formData.automaticDoorBrand || ''}`,
          unit: formData.automaticDoorUnit || 'عدد',
          quantity: quantity,
          unitPrice: parseFloat(formData.automaticDoorPrice || 0),
          totalPrice: totalPrice,
          discount: 0,
          afterDiscount: totalPrice
        });
      }

      // اضافه کردن روکش استیل درب طبقه (اگر انتخاب شده باشد)
      if (formData.selectedAutomaticDoorSteelCoverId && formData.automaticDoorSteelCoverPrice) {
        const quantity = formData.floorDoorType === 'combined' 
          ? (formData.automaticDoorCount || 0)
          : (formData.totalFloorDoors || formData.stops || 0);
        const totalPrice = parseFloat(formData.automaticDoorSteelCoverPrice || 0) * quantity;
        items.push({
          row: rowNumber++,
          code: formData.automaticDoorSteelCoverProductCode || 'SC001',
          description: formData.automaticDoorSteelCoverDescription || `روکش استیل درب طبقه`,
          unit: formData.automaticDoorSteelCoverUnit || 'عدد',
          quantity: quantity,
          unitPrice: parseFloat(formData.automaticDoorSteelCoverPrice || 0),
          totalPrice: totalPrice,
          discount: 0,
          afterDiscount: totalPrice
        });
      }
    }

    // اضافه کردن درب لولایی
    if (formData.floorDoorType === 'hinged' || formData.floorDoorType === 'combined') {
      if (formData.selectedHingedDoorId && formData.hingedDoorPrice) {
        const quantity = formData.floorDoorType === 'combined' 
          ? (formData.hingedDoorCount || 0)
          : (formData.totalFloorDoors || formData.stops || 0);
        const totalPrice = parseFloat(formData.hingedDoorPrice || 0) * quantity;
        items.push({
          row: rowNumber++,
          code: formData.hingedDoorProductCode || 'D002',
          description: formData.hingedDoorDescription || `درب لولایی ${formData.hingedDoorSize || ''} - ${formData.hingedDoorBrand || ''}`,
          unit: formData.hingedDoorUnit || 'عدد',
          quantity: quantity,
          unitPrice: parseFloat(formData.hingedDoorPrice || 0),
          totalPrice: totalPrice,
          discount: 0,
          afterDiscount: totalPrice
        });
      }
    }

    // اضافه کردن موتور
    if (formData.motorPrice) {
      items.push({
        row: rowNumber++,
        code: 'M001',
        description: `موتور ${formData.mechanicalBrand || ''} - ${formData.capacity || ''} نفر`,
        unit: 'دستگاه',
        quantity: 1,
        unitPrice: formData.motorPrice,
        totalPrice: formData.motorPrice,
        discount: 0,
        afterDiscount: formData.motorPrice
      });
    }

    // اضافه کردن متعلقات محاسبه شده
    if (formData.calculatedParts && formData.calculatedParts.parts && typeof formData.calculatedParts.parts === 'object') {
      Object.entries(formData.calculatedParts.parts).forEach(([partName, partData]) => {
        // بررسی اینکه partData یک object معتبر است
        if (partData && typeof partData === 'object') {
          const quantity = parseInt(partData.quantity) || 0;
          if (quantity > 0) {
            const unitPrice = parseFloat(partData.unitPrice) || 0;
            const totalPrice = parseFloat(partData.totalPrice) || (quantity * unitPrice);
            items.push({
              row: rowNumber++,
              code: partData.code || partData.id || `P${rowNumber}`,
              description: partData.itemName || partData.name || partName,
              unit: partData.unit || 'عدد',
              quantity: quantity,
              unitPrice: unitPrice,
              totalPrice: totalPrice,
              discount: 0,
              afterDiscount: totalPrice
            });
          }
        }
      });
    }

    // اضافه کردن متعلقات از فیلدهای جداگانه formData
    // این متعلقات در DoorRailCombinedStep ذخیره می‌شوند
    const accessoriesFromFields = [];
    
    // براکت T9 (براکت کابین)
    if (formData.bracket_t9 && parseInt(formData.bracket_t9) > 0) {
      const quantity = parseInt(formData.bracket_t9);
      const unitPrice = 850000; // قیمت براکت کابین T9
      accessoriesFromFields.push({
        name: 'براکت T9',
        description: 'براکت کابین',
        quantity: quantity,
        unitPrice: unitPrice,
        totalPrice: quantity * unitPrice,
        unit: 'عدد'
      });
    }
    
    // براکت T5 (براکت وزنه)
    if (formData.bracket_t5 && parseInt(formData.bracket_t5) > 0) {
      const quantity = parseInt(formData.bracket_t5);
      const unitPrice = 400000; // قیمت براکت وزنه T5
      accessoriesFromFields.push({
        name: 'براکت T5',
        description: 'براکت وزنه',
        quantity: quantity,
        unitPrice: unitPrice,
        totalPrice: quantity * unitPrice,
        unit: 'عدد'
      });
    }
    
    // لقمه T9
    if (formData.loghme_t9 && parseInt(formData.loghme_t9) > 0) {
      const quantity = parseInt(formData.loghme_t9);
      const unitPrice = 75000; // قیمت لقمه T9
      accessoriesFromFields.push({
        name: 'لقمه T9',
        description: 'لقمه T9',
        quantity: quantity,
        unitPrice: unitPrice,
        totalPrice: quantity * unitPrice,
        unit: 'عدد'
      });
    }
    
    // لقمه T5
    if (formData.loghme_t5 && parseInt(formData.loghme_t5) > 0) {
      const quantity = parseInt(formData.loghme_t5);
      const unitPrice = 50000; // قیمت لقمه T5
      accessoriesFromFields.push({
        name: 'لقمه T5',
        description: 'لقمه T5',
        quantity: quantity,
        unitPrice: unitPrice,
        totalPrice: quantity * unitPrice,
        unit: 'عدد'
      });
    }
    
    // پشت‌بند T5
    if (formData.pashtband_t5 && parseInt(formData.pashtband_t5) > 0) {
      const quantity = parseInt(formData.pashtband_t5);
      // استفاده از قیمت از formData یا قیمت پیش‌فرض
      const unitPrice = parseFloat(formData.pashtbandT5Price) || 1000; // قیمت پشت‌بند T5 از API
      accessoriesFromFields.push({
        name: 'پشت‌بند T5',
        description: 'پشت‌بند T5',
        quantity: quantity,
        unitPrice: unitPrice,
        totalPrice: quantity * unitPrice,
        unit: 'عدد'
      });
    }
    
    // پشت‌بند T9
    if (formData.pashtband_t9 && parseInt(formData.pashtband_t9) > 0) {
      const quantity = parseInt(formData.pashtband_t9);
      // استفاده از قیمت از formData یا قیمت پیش‌فرض
      const unitPrice = parseFloat(formData.pashtbandT9Price) || 2000; // قیمت پشت‌بند T9 از API
      accessoriesFromFields.push({
        name: 'پشت‌بند T9',
        description: 'پشت‌بند T9',
        quantity: quantity,
        unitPrice: unitPrice,
        totalPrice: quantity * unitPrice,
        unit: 'عدد'
      });
    }
    
    // پشت‌بند T16
    if (formData.pashtband_t16 && parseInt(formData.pashtband_t16) > 0) {
      const quantity = parseInt(formData.pashtband_t16);
      // استفاده از قیمت از formData یا قیمت پیش‌فرض
      const unitPrice = parseFloat(formData.pashtbandT16Price) || 3000; // قیمت پشت‌بند T16 از API
      accessoriesFromFields.push({
        name: 'پشت‌بند T16',
        description: 'پشت‌بند T16',
        quantity: quantity,
        unitPrice: unitPrice,
        totalPrice: quantity * unitPrice,
        unit: 'عدد'
      });
    }
    
    // پیچ نمره ۸
    if (formData.screw_8 && parseInt(formData.screw_8) > 0) {
      const quantity = parseInt(formData.screw_8);
      const unitPrice = 5000; // قیمت پیچ نمره ۸
      accessoriesFromFields.push({
        name: 'پیچ نمره ۸',
        description: 'پیچ نمره ۸',
        quantity: quantity,
        unitPrice: unitPrice,
        totalPrice: quantity * unitPrice,
        unit: 'عدد'
      });
    }
    
    // پیچ نمره ۱۰
    if (formData.screw_10 && parseInt(formData.screw_10) > 0) {
      const quantity = parseInt(formData.screw_10);
      const unitPrice = 7000; // قیمت پیچ نمره ۱۰
      accessoriesFromFields.push({
        name: 'پیچ نمره ۱۰',
        description: 'پیچ نمره ۱۰',
        quantity: quantity,
        unitPrice: unitPrice,
        totalPrice: quantity * unitPrice,
        unit: 'عدد'
      });
    }
    
    // پیچ نمره ۱۲
    if (formData.screw_12 && parseInt(formData.screw_12) > 0) {
      const quantity = parseInt(formData.screw_12);
      const unitPrice = 10000; // قیمت پیچ نمره ۱۲
      accessoriesFromFields.push({
        name: 'پیچ نمره ۱۲',
        description: 'پیچ نمره ۱۲',
        quantity: quantity,
        unitPrice: unitPrice,
        totalPrice: quantity * unitPrice,
        unit: 'عدد'
      });
    }
    
    // اضافه کردن متعلقات از فیلدهای جداگانه
    accessoriesFromFields.forEach((accessory) => {
      items.push({
        row: rowNumber++,
        code: accessory.code || `A${rowNumber}`,
        description: accessory.description ? `${accessory.name} - ${accessory.description}` : accessory.name,
        unit: accessory.unit || 'عدد',
        quantity: accessory.quantity,
        unitPrice: accessory.unitPrice,
        totalPrice: accessory.totalPrice,
        discount: 0,
        afterDiscount: accessory.totalPrice
      });
    });
    
    // اضافه کردن متعلقات دستی (از آرایه accessories)
    if (formData.accessories && Array.isArray(formData.accessories) && formData.accessories.length > 0) {
      // نمایش متعلقاتی که quantity > 0 دارند (بدون توجه به accessoryType)
      formData.accessories.forEach((accessory) => {
        // نمایش متعلقاتی که quantity > 0 دارند
        const quantity = parseInt(accessory.quantity) || 0;
        if (quantity > 0) {
          const basePrice = parseFloat(accessory.basePrice) || parseFloat(accessory.unitPrice) || parseFloat(accessory.price) || 0;
          const totalPrice = parseFloat(accessory.totalPrice) || (quantity * basePrice);
          
          items.push({
            row: rowNumber++,
            code: accessory.code || accessory.id || `A${rowNumber}`,
            description: accessory.name || accessory.description || accessory.title || 'متعلقات',
            unit: accessory.unit || 'عدد',
            quantity: quantity,
            unitPrice: basePrice,
            totalPrice: totalPrice,
            discount: 0,
            afterDiscount: totalPrice
          });
        }
      });
    }

    return items;
  };

  // تابع دانلود PDF
  const handleDownloadPDF = () => {
    try {
      const doc = new jsPDF('p', 'mm', 'a4');
      
      // محاسبه مبالغ
      const invoiceItems = getInvoiceItems();
      const totalAfterDiscount = invoiceItems.reduce((sum, item) => sum + (item.afterDiscount || item.totalPrice), 0);
      const totalDiscount = invoiceItems.reduce((sum, item) => sum + (item.discount || 0), 0);
      const deductions = 0;
      const tax = 0;
      const payable = totalAfterDiscount - deductions + tax;

      // هدر PDF
      doc.setFontSize(18);
      doc.setTextColor(102, 126, 234);
      doc.text('فاکتور فروش کالا و خدمات', 105, 20, { align: 'center' });

      // اطلاعات هدر
      let yPos = 35;
      doc.setFontSize(10);
      doc.setTextColor(0, 0, 0);
      
      const addInfoRow = (label, value, x = 20) => {
        doc.setFontSize(9);
        doc.setTextColor(108, 117, 125);
        doc.text(label + ':', x, yPos);
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(10);
        const textValue = String(value || '-');
        const splitText = doc.splitTextToSize(textValue, 80);
        doc.text(splitText, x + 30, yPos);
        yPos += splitText.length * 5 + 3;
      };

      addInfoRow('تاریخ', new Date().toLocaleDateString('fa-IR'), 20);
      addInfoRow('شماره فاکتور', formData.invoiceNumber || '۶۵۲', 20);
      addInfoRow('خریدار', formData.fullName || formData.customerName || 'عباسی عباس', 20);
      addInfoRow('تلفن', formData.mobileNumber || formData.mobile || '', 20);
      
      yPos = 35;
      addInfoRow('فروشنده', formData.sellerName || 'نرم افزار لیام', 110);
      addInfoRow('آدرس', formData.sellerAddress || '', 110);
      
      yPos += 10;

      // جدول آیتم‌ها
      const tableData = invoiceItems.map(item => [
        new Intl.NumberFormat('fa-IR').format(item.row),
        item.code || '-',
        item.description || '-',
        new Intl.NumberFormat('fa-IR').format(item.quantity),
        item.unit || '-',
        new Intl.NumberFormat('fa-IR').format(item.unitPrice),
        new Intl.NumberFormat('fa-IR').format(item.totalPrice),
        new Intl.NumberFormat('fa-IR').format(item.discount || 0),
        new Intl.NumberFormat('fa-IR').format(item.afterDiscount || item.totalPrice)
      ]);

      // Use autoTable function - check both methods
      if (typeof autoTable === 'function') {
        autoTable(doc, {
          head: [['ردیف', 'کد کالا', 'شرح کالا یا خدمات', 'تعداد', 'واحد', 'مبلغ واحد (ریال)', 'مبلغ کل (ریال)', 'مبلغ تخفیف', 'مبلغ بعد از تخفیف (ریال)']],
          body: tableData,
          startY: yPos,
          styles: { fontSize: 8, cellPadding: 2 },
          headStyles: { fillColor: [102, 126, 234], textColor: 255, fontStyle: 'bold' },
          alternateRowStyles: { fillColor: [248, 249, 250] },
          columnStyles: {
            0: { cellWidth: 15 },
            1: { cellWidth: 25 },
            2: { cellWidth: 50 },
            3: { cellWidth: 20 },
            4: { cellWidth: 20 },
            5: { cellWidth: 30 },
            6: { cellWidth: 30 },
            7: { cellWidth: 25 },
            8: { cellWidth: 35 }
          }
        });
      } else if (typeof doc.autoTable === 'function') {
        doc.autoTable({
          head: [['ردیف', 'کد کالا', 'شرح کالا یا خدمات', 'تعداد', 'واحد', 'مبلغ واحد (ریال)', 'مبلغ کل (ریال)', 'مبلغ تخفیف', 'مبلغ بعد از تخفیف (ریال)']],
          body: tableData,
          startY: yPos,
          styles: { fontSize: 8, cellPadding: 2 },
          headStyles: { fillColor: [102, 126, 234], textColor: 255, fontStyle: 'bold' },
          alternateRowStyles: { fillColor: [248, 249, 250] },
          columnStyles: {
            0: { cellWidth: 15 },
            1: { cellWidth: 25 },
            2: { cellWidth: 50 },
            3: { cellWidth: 20 },
            4: { cellWidth: 20 },
            5: { cellWidth: 30 },
            6: { cellWidth: 30 },
            7: { cellWidth: 25 },
            8: { cellWidth: 35 }
          }
        });
      } else {
        throw new Error('autoTable is not available. Please restart the dev server and ensure jspdf-autotable is installed.');
      }

      // خلاصه مالی - استفاده از lastAutoTable به صورت ایمن
      let finalY = yPos + (tableData.length * 8) + 20; // محاسبه تقریبی موقعیت
      if (doc.lastAutoTable && doc.lastAutoTable.finalY) {
        finalY = doc.lastAutoTable.finalY + 10;
      }
      
      doc.setFontSize(10);
      doc.setTextColor(0, 0, 0);
      doc.setFont('helvetica', 'normal');
      
      doc.text('مبلغ بعد از تخفیف:', 140, finalY);
      doc.text(new Intl.NumberFormat('fa-IR').format(totalAfterDiscount) + ' ریال', 170, finalY);
      
      doc.text('کسورات:', 140, finalY + 7);
      doc.text(new Intl.NumberFormat('fa-IR').format(deductions) + ' ریال', 170, finalY + 7);
      
      doc.text('مالیات:', 140, finalY + 14);
      doc.text(new Intl.NumberFormat('fa-IR').format(tax) + ' ریال', 170, finalY + 14);
      
      doc.setFontSize(12);
      doc.setTextColor(102, 126, 234);
      doc.setFont('helvetica', 'bold');
      doc.text('قابل پرداخت:', 140, finalY + 21);
      doc.text(new Intl.NumberFormat('fa-IR').format(payable) + ' ریال', 170, finalY + 21);

      // فوتتر
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.setFont('helvetica', 'normal');
      doc.text(`تاریخ تولید: ${new Date().toLocaleDateString('fa-IR')}`, 105, 280, { align: 'center' });

      // دانلود فایل
      const fileName = `فاکتور-${formData.invoiceNumber || '652'}-${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(fileName);
    } catch (error) {
      console.error('خطا در دانلود PDF:', error);
      alert('خطا در دانلود فایل PDF: ' + (error.message || error));
    }
  };

  // Helper function to render section only if it has data
  const renderSection = (title, children, condition = true) => {
    if (!condition) return null;
    return (
      <Section>
        <SectionTitle>{title}</SectionTitle>
        {children}
      </Section>
    );
  };

  // Helper function to render item only if value exists
  const renderItem = (label, value, condition = true) => {
    if (!condition || !value) return null;
    return (
      <SummaryItem>
        <SummaryLabel>{label}:</SummaryLabel>
        <SummaryValue>{value}</SummaryValue>
      </SummaryItem>
    );
  };

  return (
    <StepContainer>
      {/* Basic Info Section */}
      {renderSection('اطلاعات کلی', (
        <SummaryGrid>
          <div>
            {renderItem('نوع درخواست', 
              formData.invoiceTypes && formData.invoiceTypes.length > 0 
                  ? formData.invoiceTypes.map(type => {
                      const typeNames = {
                        'invoice': 'صدور استعلام',
                        'door_rail': 'درب و ریل',
                        'mechanical': 'مکانیک کاری',
                        'installation': 'نصب و راه‌اندازی'
                      };
                      return typeNames[type];
                    }).join(' + ')
                : null
            )}
          </div>
        </SummaryGrid>
      ), formData.invoiceTypes && formData.invoiceTypes.length > 0)}

      {/* Door and Rail Section */}
      {renderSection('درب و ریل', (
        <SummaryGrid>
          <div>
            {renderItem('نوع درب', 
              formData.doorType 
                ? (formData.doorType === 'auto' ? 'اتومات' : 'نیمه اتومات')
                : null
            )}
            {renderItem('مدل ریل', formData.railModel)}
            {renderItem('نوع ریل', formData.railType)}
            {renderItem('کشور سازنده ریل', formData.railCountry)}
            {renderItem('واحد ریل', formData.railUnit || formData.selectedRailUnit)}
            {renderItem('تعداد ریل', formData.railQuantity ? new Intl.NumberFormat('fa-IR').format(Number(formData.railQuantity)) : null)}
            {renderItem('قیمت واحد ریل', formData.railPriceFormatted || (formData.selectedRailUnitPrice ? `${Number(formData.selectedRailUnitPrice).toLocaleString('fa-IR')} ریال` : null))}
            {renderItem('قیمت کل ریل', formData.railTotalPrice ? `${Math.round(Number(formData.railTotalPrice)).toLocaleString('fa-IR')} ریال` : null)}
          </div>
          <div>
            {/* Door Auto Details */}
            {formData.doorType === 'auto' && (
              <>
                {renderItem('ابعاد درب اتومات', formData.doorAutoSize)}
                {renderItem('مدل درب اتومات', formData.doorAutoModel)}
                {renderItem('شرکت سازنده', formData.doorAutoBrand)}
                {renderItem('تعداد لت درب اتومات', formData.doorAutoLeaves)}
                {renderItem('قیمت واحد درب طبقه', formData.doorAutoPriceFormatted)}
                {renderItem('قیمت کل درب طبقه (براساس تعداد لت)', getFormattedDoorPrice())}
                {renderItem('جهت درب اتومات', formData.doorAutoDirection)}
              </>
            )}
            {/* Door Semi Details */}
            {formData.doorType === 'semi' && (
              <>
                {renderItem('ابعاد درب نیمه اتومات', formData.doorSemiSize)}
                {renderItem('مدل درب نیمه اتومات', formData.doorSemiModel)}
                {renderItem('شرکت سازنده', formData.doorSemiBrand)}
                {renderItem('قیمت درب طبقه', formData.doorSemiPriceFormatted)}
                {renderItem('جهت درب نیمه اتومات', formData.doorSemiDirection)}
              </>
            )}
          </div>
        </SummaryGrid>
      ), formData.doorType)}

      {/* Mechanical Work Section */}
      {renderSection('مکانیک کاری', (
        <SummaryGrid>
          <div>
            {renderItem('دسته بندی مکانیک', 
              formData.mechanicalCategory === 'gearbox' ? 'گیربکس' : 
              formData.mechanicalCategory === 'gearless' ? 'گیرلس' : null
            )}
            {renderItem('برند مکانیک', formData.mechanicalBrand)}
            {renderItem('نوع حرکت', formData.movementType)}
          </div>
          <div>
            {renderItem('سرعت', formData.speed ? `${formData.speed} m/s` : null)}
            {renderItem('ظرفیت', formData.capacity)}
            {renderItem('قیمت موتور', formData.motorPriceFormatted)}
          </div>
        </SummaryGrid>
      ), formData.mechanicalCategory)}

      {/* Installation Section */}
      {renderSection('نصب و راه‌اندازی', (
        <SummaryGrid>
          <div>
            {renderItem('نوع نصب', formData.installationType)}
            {renderItem('برند نصب', formData.installationBrand)}
            {renderItem('فاز نصب', formData.installationPhase)}
          </div>
          <div>
            {renderItem('دوره گارانتی', formData.warrantyPeriod)}
            {renderItem('تاریخ شروع', formData.installationStartDate)}
          </div>
        </SummaryGrid>
      ), formData.installationType)}

      {/* Calculated Parts Section */}
      {formData.calculatedParts && formData.calculatedParts.parts && Object.keys(formData.calculatedParts.parts).length > 0 && (
        <PartsSection style={{ background: '#fff3cd', borderColor: '#ffc107' }}>
          <PartsTitle style={{ color: '#856404' }}>📊 متعلقات محاسبه شده</PartsTitle>
          
          {/* Building Info */}
          {formData.calculatedParts.building_info && Object.keys(formData.calculatedParts.building_info).length > 0 && (
            <div style={{ background: 'white', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
              <h4 style={{ color: '#856404', marginBottom: '0.5rem' }}>اطلاعات ساختمان:</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.5rem' }}>
                {Object.entries(formData.calculatedParts.building_info).map(([key, value]) => (
                  <div key={key} style={{ fontSize: '0.9rem', color: '#495057' }}>
                    <strong>{key}:</strong> {value}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Parts Grid */}
          <PartsGrid>
            {Object.entries(formData.calculatedParts.parts).map(([partName, partData]) => (
              <PartItem key={partName} style={{ borderColor: '#ffc107' }}>
                <PartName style={{ color: '#856404' }}>
                  {partData.itemName || partName}
                </PartName>
                <PartDetails>
                  {partData.quantity && `تعداد: ${new Intl.NumberFormat('fa-IR').format(partData.quantity)}`}
                  {partData.unitPrice && ` | قیمت واحد: ${formatPrice(partData.unitPrice)}`}
                  {partData.totalPrice && ` | قیمت کل: ${formatPrice(partData.totalPrice)}`}
                </PartDetails>
              </PartItem>
            ))}
          </PartsGrid>

          {/* Calculated Total */}
          {formData.calculatedParts.totals && formData.calculatedParts.totals.totalPrice > 0 && (
            <div style={{ 
              marginTop: '1rem', 
              padding: '1rem', 
              background: 'white', 
              borderRadius: '8px',
              textAlign: 'center',
              border: '2px solid #ffc107'
            }}>
              <strong style={{ color: '#856404', fontSize: '1.2rem' }}>
                💰 جمع کل محاسبه شده: {formatPrice(formData.calculatedParts.totals.totalPrice)}
              </strong>
            </div>
          )}
        </PartsSection>
      )}

      {/* Accessories Section */}
      {formData.accessoryType === 'with' && formData.accessories && formData.accessories.length > 0 && (
        <PartsSection>
          <PartsTitle>جدول متعلقات</PartsTitle>
          <PartsGrid>
            {formData.accessories
              .filter(accessory => accessory.quantity > 0) // Only show accessories with quantity > 0
              .map(accessory => (
              <PartItem key={accessory.id}>
                <PartName>{accessory.name}</PartName>
                <PartDetails>
                  تعداد: {accessory.quantity} {accessory.unit} | 
                  قیمت واحد: {formatPrice(accessory.basePrice)} | 
                  قیمت کل: {formatPrice(accessory.totalPrice)}
                </PartDetails>
              </PartItem>
            ))}
          </PartsGrid>
        </PartsSection>
      )}

      {/* پیش‌فاکتور */}
      <Section style={{ marginTop: '2rem' }}>
        <SectionTitle>پیش‌فاکتور - خلاصه و ارسال</SectionTitle>
        
        {/* هدر پیش‌فاکتور */}
        <InvoiceHeader>
          <div style={{ gridColumn: '1 / -1', marginBottom: '1rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <strong>نرم افزار لیام</strong>
              </div>
              <div style={{ textAlign: 'left' }}>
                <strong>فاکتور فروش کالا و خدمات</strong>
              </div>
            </div>
          </div>
          <InvoiceHeaderItem>
            <strong>تاریخ:</strong>
            <span>{new Date().toLocaleDateString('fa-IR')}</span>
          </InvoiceHeaderItem>
          <InvoiceHeaderItem>
            <strong>شماره دستی:</strong>
            <span>{formData.manualNumber || '۶۵۲'}</span>
          </InvoiceHeaderItem>
          <InvoiceHeaderItem>
            <strong>شماره ثبت:</strong>
            <span>{formData.registrationNumber || ''}</span>
          </InvoiceHeaderItem>
          <InvoiceHeaderItem>
            <strong>تلفن:</strong>
            <span>{formData.phone || ''}</span>
          </InvoiceHeaderItem>
          <InvoiceHeaderItem>
            <strong>صفحه:</strong>
            <span>۲ از ۲</span>
          </InvoiceHeaderItem>
          <InvoiceHeaderItem>
            <strong>شماره فاکتور فروش:</strong>
            <span>{formData.invoiceNumber || '۶۵۲'}</span>
          </InvoiceHeaderItem>
          <InvoiceHeaderItem>
            <strong>شماره حواله:</strong>
            <span>{formData.consignmentNumber || '۶۹۹'}</span>
          </InvoiceHeaderItem>
          <InvoiceHeaderItem>
            <strong>فروشنده:</strong>
            <span>{formData.sellerName || ''}</span>
          </InvoiceHeaderItem>
          <InvoiceHeaderItem>
            <strong>آدرس فروشنده:</strong>
            <span>{formData.sellerAddress || ''}</span>
          </InvoiceHeaderItem>
          <InvoiceHeaderItem>
            <strong>خریدار:</strong>
            <span>{formData.fullName || formData.customerName || 'عباسی عباس'}</span>
          </InvoiceHeaderItem>
          <InvoiceHeaderItem>
            <strong>آدرس خریدار:</strong>
            <span>{formData.customerAddress || ''}</span>
          </InvoiceHeaderItem>
          <InvoiceHeaderItem>
            <strong>تلفن:</strong>
            <span>{formData.mobileNumber || formData.mobile || ''}</span>
          </InvoiceHeaderItem>
        </InvoiceHeader>

        {/* نکته توضیحی */}
      

        {/* جدول پیش‌فاکتور */}
        <div style={{ overflowX: 'auto' }}>
          <InvoiceTable>
            <thead>
              <tr>
                <InvoiceTableHeader>ردیف</InvoiceTableHeader>
                <InvoiceTableHeader>کد کالا</InvoiceTableHeader>
                <InvoiceTableHeader>شرح کالا یا خدمات</InvoiceTableHeader>
                <InvoiceTableHeader>تعداد</InvoiceTableHeader>
                <InvoiceTableHeader>واحد</InvoiceTableHeader>
                <InvoiceTableHeader>مبلغ واحد (ریال)</InvoiceTableHeader>
                <InvoiceTableHeader>مبلغ کل (ریال)</InvoiceTableHeader>
                <InvoiceTableHeader>مبلغ تخفیف</InvoiceTableHeader>
                <InvoiceTableHeader>مبلغ بعد از تخفیف (ریال)</InvoiceTableHeader>
              </tr>
            </thead>
            <tbody>
              {getInvoiceItems().length > 0 ? (
                getInvoiceItems().map((item) => (
                  <InvoiceTableRow key={item.row}>
                    <InvoiceTableCell>{new Intl.NumberFormat('fa-IR').format(item.row)}</InvoiceTableCell>
                    <InvoiceTableCell>{item.code || '-'}</InvoiceTableCell>
                    <InvoiceTableCell style={{ textAlign: 'right' }}>{item.description || '-'}</InvoiceTableCell>
                    <InvoiceTableCell>{new Intl.NumberFormat('fa-IR').format(item.quantity)}</InvoiceTableCell>
                    <InvoiceTableCell>{item.unit || '-'}</InvoiceTableCell>
                    <InvoiceTableCell>{formatPrice(item.unitPrice)}</InvoiceTableCell>
                    <InvoiceTableCell>{formatPrice(item.totalPrice)}</InvoiceTableCell>
                    <InvoiceTableCell>{formatPrice(item.discount || 0)}</InvoiceTableCell>
                    <InvoiceTableCell>{formatPrice(item.afterDiscount || item.totalPrice)}</InvoiceTableCell>
                  </InvoiceTableRow>
                ))
              ) : (
                <InvoiceTableRow>
                  <InvoiceTableCell colSpan="9" style={{ textAlign: 'center', padding: '2rem' }}>
                    هیچ آیتمی برای نمایش وجود ندارد
                  </InvoiceTableCell>
                </InvoiceTableRow>
              )}
              
              {/* ردیف خلاصه مالی */}
              {getInvoiceItems().length > 0 && (() => {
                const totalAfterDiscount = getInvoiceItems().reduce((sum, item) => sum + (item.afterDiscount || item.totalPrice), 0);
                const totalDiscount = getInvoiceItems().reduce((sum, item) => sum + (item.discount || 0), 0);
                const deductions = 0; // می‌تواند از formData گرفته شود
                const tax = 0; // می‌تواند از formData گرفته شود
                const payable = totalAfterDiscount - deductions + tax;
                
                return (
                  <>
                    <InvoiceTableRow style={{ background: '#f8f9fa', fontWeight: 'bold' }}>
                      <InvoiceTableCell colSpan="2" style={{ textAlign: 'right' }}>
                        <strong>تخفیف اقلام:</strong>
                      </InvoiceTableCell>
                      <InvoiceTableCell colSpan="6"></InvoiceTableCell>
                      <InvoiceTableCell>{formatPrice(totalDiscount)}</InvoiceTableCell>
                    </InvoiceTableRow>
                    <InvoiceTableRow style={{ background: '#f8f9fa', fontWeight: 'bold' }}>
                      <InvoiceTableCell colSpan="2" style={{ textAlign: 'right' }}>
                        <strong>مبلغ بعد از تخفیف:</strong>
                      </InvoiceTableCell>
                      <InvoiceTableCell colSpan="6"></InvoiceTableCell>
                      <InvoiceTableCell>{formatPrice(totalAfterDiscount)}</InvoiceTableCell>
                    </InvoiceTableRow>
                    <InvoiceTableRow style={{ background: '#f8f9fa', fontWeight: 'bold' }}>
                      <InvoiceTableCell colSpan="2" style={{ textAlign: 'right' }}>
                        <strong>کسورات:</strong>
                      </InvoiceTableCell>
                      <InvoiceTableCell colSpan="6"></InvoiceTableCell>
                      <InvoiceTableCell>{formatPrice(deductions)}</InvoiceTableCell>
                    </InvoiceTableRow>
                    <InvoiceTableRow style={{ background: '#f8f9fa', fontWeight: 'bold' }}>
                      <InvoiceTableCell colSpan="2" style={{ textAlign: 'right' }}>
                        <strong>مالیات:</strong>
                      </InvoiceTableCell>
                      <InvoiceTableCell colSpan="6"></InvoiceTableCell>
                      <InvoiceTableCell>{formatPrice(tax)}</InvoiceTableCell>
                    </InvoiceTableRow>
                    <InvoiceTableRow style={{ background: '#e8f4fd', fontWeight: 'bold', fontSize: '1.1rem' }}>
                      <InvoiceTableCell colSpan="2" style={{ textAlign: 'right' }}>
                        <strong>قابل پرداخت:</strong>
                      </InvoiceTableCell>
                      <InvoiceTableCell colSpan="6"></InvoiceTableCell>
                      <InvoiceTableCell style={{ fontSize: '1.2rem' }}>{formatPrice(payable)}</InvoiceTableCell>
                    </InvoiceTableRow>
                  </>
                );
              })()}
            </tbody>
          </InvoiceTable>
        </div>

        {/* اطلاعات اضافی پیش‌فاکتور */}
        <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f8f9fa', borderRadius: '8px' }}>
          {(() => {
            const totalAfterDiscount = getInvoiceItems().reduce((sum, item) => sum + (item.afterDiscount || item.totalPrice), 0);
            const deductions = 0;
            const tax = 0;
            const payable = totalAfterDiscount - deductions + tax;
            
            // تبدیل عدد به حروف فارسی
            const numberToWords = (num) => {
              // این تابع باید پیاده‌سازی شود یا از کتابخانه استفاده شود
              // برای حالا یک نمونه ساده:
              if (num >= 1000000000) {
                const billions = Math.floor(num / 1000000000);
                const remainder = num % 1000000000;
                if (remainder === 0) {
                  return `${billions} میلیارد ریال`;
                } else {
                  return `${billions} میلیارد و ${numberToWords(remainder)}`;
                }
              } else if (num >= 1000000) {
                const millions = Math.floor(num / 1000000);
                const remainder = num % 1000000;
                if (remainder === 0) {
                  return `${millions} میلیون ریال`;
                } else {
                  return `${millions} میلیون و ${numberToWords(remainder)}`;
                }
              }
              return `${num.toLocaleString('fa-IR')} ریال`;
            };
            
            return (
              <div style={{ marginTop: '1rem', padding: '0.5rem', background: 'white', borderRadius: '4px' }}>
                <strong>مبلغ به حروف:</strong> {formData.amountInWords || numberToWords(payable)}
              </div>
            );
          })()}
          
          <div style={{ marginTop: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
            <div>
              <div style={{ marginTop: '2rem', borderTop: '1px solid #dee2e6', paddingTop: '0.5rem' }}></div>
            </div>
            <div>
              <div style={{ marginTop: '2rem', borderTop: '1px solid #dee2e6', paddingTop: '0.5rem' }}></div>
            </div>
            <div>
              <div style={{ marginTop: '2rem', borderTop: '1px solid #dee2e6', paddingTop: '0.5rem' }}></div>
            </div>
          </div>
        </div>

        {/* دکمه‌های دانلود */}
        <DownloadButtonsContainer>
          <DownloadButton variant="pdf" onClick={handleDownloadPDF}>
            <span>📄</span>
            <span>دانلود فرمت PDF</span>
          </DownloadButton>
        </DownloadButtonsContainer>

      </Section>

      {/* Total Cost Section */}
      <TotalCost>
        <TotalCostTitle>مبلغ قابل پرداخت</TotalCostTitle>
        <TotalCostValue>
          {(() => {
            const invoiceItems = getInvoiceItems();
            const totalAfterDiscount = invoiceItems.reduce((sum, item) => sum + (item.afterDiscount || item.totalPrice), 0);
            const deductions = 0;
            const tax = 0;
            const payable = totalAfterDiscount - deductions + tax;
            return payable > 0 ? formatPrice(payable) : '0 ریال';
          })()}
        </TotalCostValue>
      </TotalCost>
    </StepContainer>
  );
};

export default SummaryStep;

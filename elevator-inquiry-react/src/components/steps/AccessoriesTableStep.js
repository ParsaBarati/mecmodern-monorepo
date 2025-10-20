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

const DropdownSelect = styled.select`
  width: 100%;
  padding: 0.5rem;
  border: 2px solid #e1e5e9;
  border-radius: 6px;
  font-family: 'Yekan Bakh', sans-serif;
  font-size: 0.9rem;
  background: white;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #667eea;
  }
  
  &:hover {
    border-color: #667eea;
  }
`;

const AccessoriesTableStep = ({ formData, updateFormData }) => {
  const [accessoryType, setAccessoryType] = useState(formData.accessoryType || 'with');
  const [accessories, setAccessories] = useState(formData.accessories || []);

  // State for dropdown selections
  const [selectedCabinDoor, setSelectedCabinDoor] = useState(formData.selectedCabinDoor || '');
  const [selectedBracketCabin, setSelectedBracketCabin] = useState(formData.selectedBracketCabin || '');
  const [selectedBracketWeight, setSelectedBracketWeight] = useState(formData.selectedBracketWeight || '');
  const [selectedCabinSteelCover, setSelectedCabinSteelCover] = useState(formData.selectedCabinSteelCover || '');
  const [selectedFloorSteelCover, setSelectedFloorSteelCover] = useState(formData.selectedFloorSteelCover || '');
  const [selectedBicycleGuide, setSelectedBicycleGuide] = useState(formData.selectedBicycleGuide || '');
  const [selectedWallFisher, setSelectedWallFisher] = useState(formData.selectedWallFisher || '');
  
  // Dropdown options with placeholders
  const cabinDoorOptions = {
    placeholder: 'نوع درب کابین را انتخاب کنید',
    options: [
      { value: 'درب کابین اتوماتیک', price: 2500000 },
      { value: 'درب کابین نیمه اتوماتیک', price: 2000000 },
      { value: 'درب کابین دستی', price: 1500000 }
    ]
  };
  
  const bracketCabinOptions = {
    placeholder: 'نوع براکت کابین را انتخاب کنید',
    options: [
      { value: 'براکت کابین T9', price: 150000 },
      { value: 'براکت کابین T16', price: 180000 }
    ]
  };
  
  const bracketWeightOptions = {
    placeholder: 'نوع براکت وزنه را انتخاب کنید',
    options: [
      { value: 'براکت وزنه T5', price: 100000 },
      { value: 'براکت وزنه T9', price: 120000 }
    ]
  };
  
  const steelCoverOptions = {
    placeholder: 'نوع روکش استیل را انتخاب کنید',
    options: [
      { value: 'روکش استیل ساده', price: 1200000 },
      { value: 'روکش استیل هش', price: 1500000 },
      { value: 'روکش استیل آینه‌ای', price: 1800000 }
    ]
  };
  
  const bicycleGuideOptions = {
    placeholder: 'طول سیم بیکسل را انتخاب کنید',
    options: [
      { value: 'سیم بیکسل 10 متر', price: 120000 },
      { value: 'سیم بیکسل 15 متر', price: 180000 },
      { value: 'سیم بیکسل 20 متر', price: 240000 }
    ]
  };
  
  const wallFisherOptions = {
    placeholder: 'نوع فلکه هرزگرد را انتخاب کنید',
    options: [
      { value: 'فلکه 10*4*5 40 آسان شیلان', price: 8000 },
      { value: 'فلکه 10*5*5 40 آسان الوند', price: 9000 }
    ]
  };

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

  // قیمت‌های پایه سایر متعلقات (بر اساس فایل اکسل)
  const basePrices = useMemo(() => ({
    // ریل
    railT5T9: 850000,
    railT5T16: 1200000,
    
    // براکت‌ها
    bracketCabinT9: 150000,
    bracketCabinT16: 180000,
    bracketWeightT5: 100000,
    bracketWeightT9: 120000,
    
    // فیشر و لقمه
    fisherT9: 8000,
    fisherT16: 12000,
    locmeT5: 15000,
    locmeT9: 25000,
    locmeT16: 35000,
    
    // بکسل و قلاب
    bushing: 45000,
    bushingHook: 5000,
    doorSpring: 8000,
    
    // درب‌ها
    floorDoor: 2000000,
    cabinDoor: 2500000,
    
    // روکش استیل
    cabinSteelCover: 1500000,
    floorSteelCover: 1200000,
    
    // روکش استیل هش
    steelHashCover304: 3000000,
    
    // پیچ و مهره
    bolt8: 5000,
    bolt10: 7000,
    bolt12: 10000,
    bolt16: 15000,
    
    // کابل
    cableTravelingRatio2to1: 150000, // کابل 1:1 نسبت استیل اقتصادی (موتوری)
    cableTravelingRatio1to1: 180000, // افزایش ارتفاع مبدل کابین هر 10 سانتی‌متر (انوا پیل)
    
    // سایر
    oilTank: 50000, // تبدیل هر مقطع کابین به شیشه‌ای (انوا پیل)
    wallFisher: 8000, // فلکه هرزگرد جنبی 10*4*5 40 آسان شیلان و 10*5*5 40 آسان الوند
    bicycleGuide: 120000, // سیم بیکسل گوستا چین مرحله 1 (تحت لیسانس آلمان) بمدت 10 متر کلفی
    hook: 25000, // فلاب سر بیکسل (شماره 2*)
    gribi: 8000, // گریبی 8
    gribi6: 6000, // گریبی 6
    gribi16: 16000, // پیچ 16
    governor: 8000000, // گاورنر 30 متر بر ثانیه 1 متر از مینیتا
    bicycleGuideChain: 120000, // سیم بیکسل گوستا چین مرحله 1 (تحت لیسانس آلمان) بمدت 6 متر کلفی
    counterweight: 150000, // وزنه فلزی
    oilCable: 80000, // تراول کابل اصلی دریگر تریکه 24 رشته
    oilPump: 120000, // پمپت تراول
    oilFilter: 45000, // فقل درب لولایی اوستا
    decorator: 80000, // دیکوراتور سیاهدین
    roghDan: 50000, // روغ دان
    systemNumber4: 180000, // سیتم شماره 4 (درجه 1)
    systemNumber75: 250000, // سیتم 75 (درجه 1)
    coupling: 120000, // کلیدک
    telescopicNumber6: 180000, // سیتم تلفظی (6 زوج) شماره مسی
    telescopicNumber13: 250000, // لوله خرطومی شماره 13 فلکسی (معمولی)
    limitSwitch: 45000, // پایانکار
    duct90: 35000, // داکت 90
    ductBox: 80000, // استپ فرچی (کلیده جعبه کلید فرچی)
    overload: 120000, // OverLoad پیم سل
    overspeedGovernor: 8000000, // تابلو برق 3 فاز درجه 1
    inverterBox: 2500000, // پست کیربندی 20 سنتی‌متری
    floorPlate: 150000, // پنل طبقه پنا (فقره، طبقی، پلکسی) سگمنت فرم انوا ایل (موخنتره)
    oilSeal: 25000, // فوسیل نظمادی
    oilSealWeco: 30000, // فوسیل ریدوفای weco
    chainBracket: 45000, // لوار چیپ برق درجه 1
    componentBracket: 80000 // اجزاء تصیب یک از ای هر توقف
  }), []);

  // محاسبه خودکار تعداد بر اساس انتخاب‌های قبلی
  const calculateQuantities = useCallback(() => {
    const quantities = {
      // ریل
      railCold: 0,
      
      // براکت‌ها
      bracketCabin: 0,
      bracketWeight: 0,
      
      // فیشر و لقمه
      wallFisher: 0,
      locmeCabin: 0,
      locmeWeight: 0,
      
      // بکسل و قلاب
      bushing: 0,
      bushingHook: 0,
      doorSpring: 0,
      
      // درب‌ها
      floorDoor: 0,
      cabinDoor: 0,
      
      // روکش استیل
      cabinSteelCover: 0,
      floorSteelCover: 0,
      
      // روکش استیل هش
      steelHashCover304Cabin: 0,
      steelHashCover304Floor: 0,
      
      // پیچ و مهره
      bolt8: 0,
      bolt10: 0,
      bolt12: 0,
      bolt16: 0,
      
      // کابل
      cableTravelingRatio2to1: 0,
      cableTravelingRatio1to1: 0,
      
      // سایر
      oilTank: 0,
      bicycleGuide: 0,
      hook: 0,
      gribi8: 0,
      gribi6: 0,
      gribi16: 0,
      governor: 0,
      bicycleGuideChain: 0,
      counterweight: 0,
      oilCable: 0,
      oilPump: 0,
      oilFilter: 0,
      decorator: 0,
      roghDan: 0,
      systemNumber4: 0,
      systemNumber75: 0,
      coupling: 0,
      telescopicNumber6: 0,
      telescopicNumber13: 0,
      limitSwitch: 0,
      duct90: 0,
      ductBox: 0,
      overload: 0,
      overspeedGovernor: 0,
      inverterBox: 0,
      floorPlate: 0,
      oilSeal: 0,
      oilSealWeco: 0,
      chainBracket: 0,
      componentBracket: 0
    };

    // محاسبه ریل بر اساس ظرفیت و تعداد توقف (مطابق اکسل)
    const capacity = parseInt(formData.capacity) || 0;
    const stops = parseInt(formData.stops) || parseInt(formData.floors) || 0;
    const floors = parseInt(formData.floors) || 0;
    
    // تعیین نوع ریل بر اساس ظرفیت
    const railInfo = getRailPrice(capacity);
    
    // استفاده از pitDepth که در صفحه اول محاسبه شده است
    const pitDepth = parseFloat(formData.pitDepth) || 0;
    
    if (capacity > 0 && stops > 0 && pitDepth > 0) {
      // فرمول: railQuantity = roundup(((pitDepth/5)*2)) - گرد به عدد صحیح
      quantities.railCold = Math.ceil((pitDepth / 5) * 2);
      
      // براکت کابین: (railQuantity*3)+4
      quantities.bracketCabin = (quantities.railCold * 3) + 4;
      
      // براکت وزنه: برابر با براکت کابین
      quantities.bracketWeight = quantities.bracketCabin;
      
      // فیشر دیوار: bracketCabin * 2
      quantities.wallFisher = quantities.bracketCabin * 2;
      
      // فلکه هرزگرد کابین: bracketWeight * 2
      quantities.locmeCabin = quantities.bracketWeight * 2;
      
      // فلکه هرزگرد وزنه: محاسبه شرطی
      // if(and(contains(wallFisherName, 'T16'), contains(cabinWheelName, 'T9')), 2*(wallFisherQuantity + ((railQuantity-2)*8)), wallFisherQuantity + ((railQuantity-2)*8))
      quantities.locmeWeight = quantities.wallFisher + ((quantities.railCold - 2) * 8);
      
      // بکسل: شرطی - if(counterweightWheelQuantity == (2*(wallFisherQuantity + ((railQuantity-2)*8))), 0, cabinWheelQuantity)
      quantities.bushing = 0; // پیش‌فرض 0
      
      // قلاب سر بکسل: if(cabinWheelName == 'لقمه T5', (railQuantity-2)*8, 0)
      quantities.bushingHook = 0; // پیش‌فرض 0
    }

    // محاسبه درب‌ها
    if (floors > 0) {
      quantities.floorDoor = floors; // درب طبقات
      quantities.cabinDoor = 1; // درب کابین
      quantities.doorSpring = floors; // فنر عقب بکسل
    }

    // روکش استیل
    if (floors > 0) {
      quantities.cabinSteelCover = 1; // روکش استیل درب کابین
      quantities.floorSteelCover = floors; // روکش استیل درب طبقه
    }

    // روکش استیل هش 304
    quantities.steelHashCover304Cabin = 1;
    quantities.steelHashCover304Floor = 1;

    // پیچ و مهره
    quantities.bolt8 = 1;
    quantities.bolt10 = 1;
    quantities.bolt12 = 1;
    quantities.bolt16 = 1;

    // کابل (بر اساس نسبت موتور)
    if (formData.motorRatio === '2:1') {
      quantities.cableTravelingRatio2to1 = 1;
    } else if (formData.motorRatio === '1:1') {
      quantities.cableTravelingRatio1to1 = 1;
    }

    // سایر آیتم‌ها (مقادیر پیش‌فرض)
    quantities.oilTank = 1;
    quantities.bicycleGuide = 1;
    quantities.hook = 1;
    quantities.gribi8 = 1;
    quantities.gribi6 = 1;
    quantities.gribi16 = 1;
    quantities.governor = 1;
    quantities.bicycleGuideChain = 1;
    quantities.counterweight = 1;
    quantities.oilCable = 1;
    quantities.oilPump = 1;
    quantities.oilFilter = 1;
    quantities.decorator = 1;
    quantities.roghDan = 1;
    quantities.systemNumber4 = 1;
    quantities.systemNumber75 = 1;
    quantities.coupling = 1;
    quantities.telescopicNumber6 = 1;
    quantities.telescopicNumber13 = 1;
    quantities.limitSwitch = 1;
    quantities.duct90 = 1;
    quantities.ductBox = 1;
    quantities.overload = 1;
    quantities.overspeedGovernor = 1;
    quantities.inverterBox = 1;
    if (floors > 0) {
      quantities.floorPlate = floors;
    }
    quantities.oilSeal = 1;
    quantities.oilSealWeco = 1;
    quantities.chainBracket = 1;
    if (stops > 0) {
      quantities.componentBracket = stops;
    }

    return quantities;
  }, [formData.doorType, formData.floors, formData.heights, formData.capacity, formData.stops, formData.pitDepth, formData.floorHeight, formData.motorRatio, getRailPrice]);

  useEffect(() => {
    const quantities = calculateQuantities();
    const capacity = parseInt(formData.capacity) || 0;
    const railInfo = getRailPrice(capacity); // eslint-disable-line no-unused-vars
    
    // Get prices from dropdown selections
    const cabinDoorPrice = cabinDoorOptions.options.find(opt => opt.value === selectedCabinDoor)?.price || basePrices.cabinDoor;
    const bracketCabinPrice = bracketCabinOptions.options.find(opt => opt.value === selectedBracketCabin)?.price || basePrices.bracketCabinT16;
    const bracketWeightPrice = bracketWeightOptions.options.find(opt => opt.value === selectedBracketWeight)?.price || basePrices.bracketWeightT5;
    const cabinSteelCoverPrice = steelCoverOptions.options.find(opt => opt.value === selectedCabinSteelCover)?.price || basePrices.cabinSteelCover;
    const floorSteelCoverPrice = steelCoverOptions.options.find(opt => opt.value === selectedFloorSteelCover)?.price || basePrices.floorSteelCover;
    const bicycleGuidePrice = bicycleGuideOptions.options.find(opt => opt.value === selectedBicycleGuide)?.price || basePrices.bicycleGuide;
    const wallFisherPrice = wallFisherOptions.options.find(opt => opt.value === selectedWallFisher)?.price || basePrices.wallFisher;
    
    const newAccessories = [
      // براکت‌ها (با dropdown)
      {
        id: 'bracketCabinT16',
        name: selectedBracketCabin || 'براکت کابین',
        unit: 'عدد',
        basePrice: bracketCabinPrice,
        quantity: quantities.bracketCabin,
        totalPrice: quantities.bracketCabin * bracketCabinPrice,
        isDropdown: true,
        dropdownOptions: bracketCabinOptions.options,
        placeholder: bracketCabinOptions.placeholder,
        selectedValue: selectedBracketCabin
      },
      {
        id: 'bracketWeightT5',
        name: selectedBracketWeight || 'براکت وزنه',
        unit: 'عدد',
        basePrice: bracketWeightPrice,
        quantity: quantities.bracketWeight,
        totalPrice: quantities.bracketWeight * bracketWeightPrice,
        isDropdown: true,
        dropdownOptions: bracketWeightOptions.options,
        placeholder: bracketWeightOptions.placeholder,
        selectedValue: selectedBracketWeight
      },
      
      // فیشر و لقمه
      {
        id: 'wallFisher',
        name: 'فیشر دیوار',
        unit: 'عدد',
        basePrice: basePrices.fisherT16,
        quantity: quantities.wallFisher,
        totalPrice: quantities.wallFisher * basePrices.fisherT16
      },
      {
        id: 'locmeCabin',
        name: 'فلکه هرزگرد کابین',
        unit: 'عدد',
        basePrice: basePrices.locmeT9,
        quantity: quantities.locmeCabin,
        totalPrice: quantities.locmeCabin * basePrices.locmeT9
      },
      {
        id: 'locmeWeight',
        name: 'فلکه هرزگرد وزنه',
        unit: 'عدد',
        basePrice: basePrices.locmeT5,
        quantity: quantities.locmeWeight,
        totalPrice: quantities.locmeWeight * basePrices.locmeT5
      },
      
      // بکسل و قلاب
      {
        id: 'bushing',
        name: 'بکسل',
        unit: 'عدد',
        basePrice: basePrices.bushing,
        quantity: quantities.bushing,
        totalPrice: quantities.bushing * basePrices.bushing
      },
      {
        id: 'bushingHook',
        name: 'قلاب سر بکسل',
        unit: 'عدد',
        basePrice: basePrices.bushingHook,
        quantity: quantities.bushingHook,
        totalPrice: quantities.bushingHook * basePrices.bushingHook
      },
      {
        id: 'doorSpring',
        name: 'فنر عقب بکسل',
        unit: 'عدد',
        basePrice: basePrices.doorSpring,
        quantity: quantities.doorSpring,
        totalPrice: quantities.doorSpring * basePrices.doorSpring
      },
      
      // درب‌ها
      {
        id: 'floorDoor',
        name: 'درب طبقات',
        unit: 'عدد',
        basePrice: basePrices.floorDoor,
        quantity: quantities.floorDoor,
        totalPrice: quantities.floorDoor * basePrices.floorDoor
      },
      {
        id: 'cabinDoor',
        name: selectedCabinDoor || 'درب کابین',
        unit: 'عدد',
        basePrice: cabinDoorPrice,
        quantity: quantities.cabinDoor,
        totalPrice: quantities.cabinDoor * cabinDoorPrice,
        isDropdown: true,
        dropdownOptions: cabinDoorOptions.options,
        placeholder: cabinDoorOptions.placeholder,
        selectedValue: selectedCabinDoor
      },
      
      // روکش استیل (با dropdown)
      {
        id: 'cabinSteelCover',
        name: selectedCabinSteelCover || 'روکش استیل درب کابین',
        unit: 'عدد',
        basePrice: cabinSteelCoverPrice,
        quantity: quantities.cabinSteelCover,
        totalPrice: quantities.cabinSteelCover * cabinSteelCoverPrice,
        isDropdown: true,
        dropdownOptions: steelCoverOptions.options,
        placeholder: steelCoverOptions.placeholder,
        selectedValue: selectedCabinSteelCover
      },
      {
        id: 'floorSteelCover',
        name: selectedFloorSteelCover || 'روکش استیل درب طبقه',
        unit: 'عدد',
        basePrice: floorSteelCoverPrice,
        quantity: quantities.floorSteelCover,
        totalPrice: quantities.floorSteelCover * floorSteelCoverPrice,
        isDropdown: true,
        dropdownOptions: steelCoverOptions.options,
        placeholder: steelCoverOptions.placeholder,
        selectedValue: selectedFloorSteelCover
      },
      
      // روکش استیل هش 304
      {
        id: 'steelHashCover304Cabin',
        name: 'روکش استیل هش 304 دیگر بودی درب کابین 80*200',
        unit: 'عدد',
        basePrice: basePrices.steelHashCover304,
        quantity: quantities.steelHashCover304Cabin,
        totalPrice: quantities.steelHashCover304Cabin * basePrices.steelHashCover304
      },
      {
        id: 'steelHashCover304Floor',
        name: 'روکش استیل هش 304 دیگر بودی درب طبقه 80*200',
        unit: 'عدد',
        basePrice: basePrices.steelHashCover304,
        quantity: quantities.steelHashCover304Floor,
        totalPrice: quantities.steelHashCover304Floor * basePrices.steelHashCover304
      },
      
      // کابل (حذف شد موتور 2:1، فقط 1:1 باقی ماند)
      {
        id: 'cableTravelingRatio1to1',
        name: 'کابل 1:1 نسبت استیل اقتصادی (موتوری)',
        unit: 'عدد',
        basePrice: basePrices.cableTravelingRatio1to1,
        quantity: quantities.cableTravelingRatio1to1,
        totalPrice: quantities.cableTravelingRatio1to1 * basePrices.cableTravelingRatio1to1
      },
      
      // پیچ و مهره
      {
        id: 'bolt8',
        name: 'پیچ 8',
        unit: 'عدد',
        basePrice: basePrices.bolt8,
        quantity: quantities.bolt8,
        totalPrice: quantities.bolt8 * basePrices.bolt8
      },
      {
        id: 'bolt10',
        name: 'پیچ 10',
        unit: 'عدد',
        basePrice: basePrices.bolt10,
        quantity: quantities.bolt10,
        totalPrice: quantities.bolt10 * basePrices.bolt10
      },
      {
        id: 'bolt12',
        name: 'پیچ 12',
        unit: 'عدد',
        basePrice: basePrices.bolt12,
        quantity: quantities.bolt12,
        totalPrice: quantities.bolt12 * basePrices.bolt12
      },
      {
        id: 'bolt16',
        name: 'پیچ 16',
        unit: 'عدد',
        basePrice: basePrices.bolt16,
        quantity: quantities.bolt16,
        totalPrice: quantities.bolt16 * basePrices.bolt16
      },
      
      // سایر آیتم‌ها
      {
        id: 'oilTank',
        name: 'افزایش ارتفاع مبدل کابین هر 10 سانتی‌متر (انوا پیل)',
        unit: 'عدد',
        basePrice: basePrices.oilTank,
        quantity: quantities.oilTank,
        totalPrice: quantities.oilTank * basePrices.oilTank
      },
      {
        id: 'wallFisherItem',
        name: selectedWallFisher || 'فلکه هرزگرد جنبی',
        unit: 'عدد',
        basePrice: wallFisherPrice,
        quantity: quantities.wallFisher,
        totalPrice: quantities.wallFisher * wallFisherPrice,
        isDropdown: true,
        dropdownOptions: wallFisherOptions.options,
        placeholder: wallFisherOptions.placeholder,
        selectedValue: selectedWallFisher
      },
      {
        id: 'hook',
        name: selectedBicycleGuide || 'سیم بیکسل گوستا چین مرحله 1 (تحت لیسانس آلمان)',
        unit: 'عدد',
        basePrice: bicycleGuidePrice,
        quantity: quantities.hook,
        totalPrice: quantities.hook * bicycleGuidePrice,
        isDropdown: true,
        dropdownOptions: bicycleGuideOptions.options,
        placeholder: bicycleGuideOptions.placeholder,
        selectedValue: selectedBicycleGuide
      },
      {
        id: 'gribi8',
        name: 'فلاب سر بیکسل (شماره 2*)',
        unit: 'عدد',
        basePrice: basePrices.gribi,
        quantity: quantities.gribi8,
        totalPrice: quantities.gribi8 * basePrices.gribi
      },
      {
        id: 'gribi6',
        name: 'گریبی 6',
        unit: 'عدد',
        basePrice: basePrices.gribi6,
        quantity: quantities.gribi6,
        totalPrice: quantities.gribi6 * basePrices.gribi6
      },
      {
        id: 'gribi16',
        name: 'گریبی 16',
        unit: 'عدد',
        basePrice: basePrices.gribi16,
        quantity: quantities.gribi16,
        totalPrice: quantities.gribi16 * basePrices.gribi16
      },
      {
        id: 'governor',
        name: 'گاورنر 30 متر بر ثانیه 1 متر از مینیتا',
        unit: 'عدد',
        basePrice: basePrices.governor,
        quantity: quantities.governor,
        totalPrice: quantities.governor * basePrices.governor
      },
      {
        id: 'bicycleGuideChain',
        name: 'سیم بیکسل گوستا چین مرحله 1 (تحت لیسانس آلمان) بمدت 6 متر کلفی',
        unit: 'عدد',
        basePrice: basePrices.bicycleGuideChain,
        quantity: quantities.bicycleGuideChain,
        totalPrice: quantities.bicycleGuideChain * basePrices.bicycleGuideChain
      },
      {
        id: 'counterweight',
        name: 'وزنه فلزی',
        unit: 'عدد',
        basePrice: basePrices.counterweight,
        quantity: quantities.counterweight,
        totalPrice: quantities.counterweight * basePrices.counterweight
      },
      {
        id: 'oilCable',
        name: 'تراول کابل اصلی دریگر تریکه 24 رشته',
        unit: 'عدد',
        basePrice: basePrices.oilCable,
        quantity: quantities.oilCable,
        totalPrice: quantities.oilCable * basePrices.oilCable
      },
      {
        id: 'oilPump',
        name: 'پمپت تراول',
        unit: 'عدد',
        basePrice: basePrices.oilPump,
        quantity: quantities.oilPump,
        totalPrice: quantities.oilPump * basePrices.oilPump
      },
      {
        id: 'oilFilter',
        name: 'فقل درب لولایی اوستا',
        unit: 'عدد',
        basePrice: basePrices.oilFilter,
        quantity: quantities.oilFilter,
        totalPrice: quantities.oilFilter * basePrices.oilFilter
      },
      {
        id: 'decorator',
        name: 'دیکوراتور سیاهدین',
        unit: 'عدد',
        basePrice: basePrices.decorator,
        quantity: quantities.decorator,
        totalPrice: quantities.decorator * basePrices.decorator
      },
      {
        id: 'roghDan',
        name: 'روغ دان',
        unit: 'عدد',
        basePrice: basePrices.roghDan,
        quantity: quantities.roghDan,
        totalPrice: quantities.roghDan * basePrices.roghDan
      },
      {
        id: 'systemNumber4',
        name: 'سیتم شماره 4 (درجه 1)',
        unit: 'عدد',
        basePrice: basePrices.systemNumber4,
        quantity: quantities.systemNumber4,
        totalPrice: quantities.systemNumber4 * basePrices.systemNumber4
      },
      {
        id: 'systemNumber75',
        name: 'سیتم 75 (درجه 1)',
        unit: 'عدد',
        basePrice: basePrices.systemNumber75,
        quantity: quantities.systemNumber75,
        totalPrice: quantities.systemNumber75 * basePrices.systemNumber75
      },
      {
        id: 'coupling',
        name: 'کلیدک',
        unit: 'عدد',
        basePrice: basePrices.coupling,
        quantity: quantities.coupling,
        totalPrice: quantities.coupling * basePrices.coupling
      },
      {
        id: 'telescopicNumber6',
        name: 'سیتم تلفظی (6 زوج) شماره مسی',
        unit: 'عدد',
        basePrice: basePrices.telescopicNumber6,
        quantity: quantities.telescopicNumber6,
        totalPrice: quantities.telescopicNumber6 * basePrices.telescopicNumber6
      },
      {
        id: 'telescopicNumber13',
        name: 'لوله خرطومی شماره 13 فلکسی (معمولی)',
        unit: 'عدد',
        basePrice: basePrices.telescopicNumber13,
        quantity: quantities.telescopicNumber13,
        totalPrice: quantities.telescopicNumber13 * basePrices.telescopicNumber13
      },
      {
        id: 'limitSwitch',
        name: 'پایانکار',
        unit: 'عدد',
        basePrice: basePrices.limitSwitch,
        quantity: quantities.limitSwitch,
        totalPrice: quantities.limitSwitch * basePrices.limitSwitch
      },
      {
        id: 'duct90',
        name: 'داکت 90',
        unit: 'عدد',
        basePrice: basePrices.duct90,
        quantity: quantities.duct90,
        totalPrice: quantities.duct90 * basePrices.duct90
      },
      {
        id: 'ductBox',
        name: 'استپ فرچی (کلیده جعبه کلید فرچی)',
        unit: 'عدد',
        basePrice: basePrices.ductBox,
        quantity: quantities.ductBox,
        totalPrice: quantities.ductBox * basePrices.ductBox
      },
      {
        id: 'overload',
        name: 'OverLoad پیم سل',
        unit: 'عدد',
        basePrice: basePrices.overload,
        quantity: quantities.overload,
        totalPrice: quantities.overload * basePrices.overload
      },
      {
        id: 'overspeedGovernor',
        name: 'تابلو برق 3 فاز درجه 1',
        unit: 'عدد',
        basePrice: basePrices.overspeedGovernor,
        quantity: quantities.overspeedGovernor,
        totalPrice: quantities.overspeedGovernor * basePrices.overspeedGovernor
      },
      {
        id: 'inverterBox',
        name: 'پست کیربندی 20 سنتی‌متری',
        unit: 'عدد',
        basePrice: basePrices.inverterBox,
        quantity: quantities.inverterBox,
        totalPrice: quantities.inverterBox * basePrices.inverterBox
      },
      {
        id: 'floorPlate',
        name: 'پنل طبقه پنا (فقره، طبقی، پلکسی) سگمنت فرم انوا ایل (موخنتره)',
        unit: 'عدد',
        basePrice: basePrices.floorPlate,
        quantity: quantities.floorPlate,
        totalPrice: quantities.floorPlate * basePrices.floorPlate
      },
      {
        id: 'oilSeal',
        name: 'فوسیل نظمادی',
        unit: 'عدد',
        basePrice: basePrices.oilSeal,
        quantity: quantities.oilSeal,
        totalPrice: quantities.oilSeal * basePrices.oilSeal
      },
      {
        id: 'oilSealWeco',
        name: 'فوسیل ریدوفای weco',
        unit: 'عدد',
        basePrice: basePrices.oilSealWeco,
        quantity: quantities.oilSealWeco,
        totalPrice: quantities.oilSealWeco * basePrices.oilSealWeco
      },
      {
        id: 'chainBracket',
        name: 'لوار چیپ برق درجه 1',
        unit: 'عدد',
        basePrice: basePrices.chainBracket,
        quantity: quantities.chainBracket,
        totalPrice: quantities.chainBracket * basePrices.chainBracket
      },
      {
        id: 'componentBracket',
        name: 'اجزاء تصیب یک از ای هر توقف',
        unit: 'عدد',
        basePrice: basePrices.componentBracket,
        quantity: quantities.componentBracket,
        totalPrice: quantities.componentBracket * basePrices.componentBracket
      }
    ];

    setAccessories(newAccessories);
    updateFormData({ accessories: newAccessories, accessoryType });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    formData.doorType, 
    formData.floors, 
    formData.heights, 
    formData.capacity, 
    formData.motorRatio, 
    accessoryType, 
    basePrices, 
    calculateQuantities, 
    getRailPrice,
    selectedCabinDoor,
    selectedBracketCabin,
    selectedBracketWeight,
    selectedCabinSteelCover,
    selectedFloorSteelCover,
    selectedBicycleGuide,
    selectedWallFisher,
    cabinDoorOptions,
    bracketCabinOptions,
    bracketWeightOptions,
    steelCoverOptions,
    bicycleGuideOptions,
    wallFisherOptions
  ]);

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
  
  const handleDropdownChange = (id, value) => {
    // Update the appropriate state based on id
    switch(id) {
      case 'cabinDoor':
        setSelectedCabinDoor(value);
        updateFormData({ selectedCabinDoor: value });
        break;
      case 'bracketCabinT16':
        setSelectedBracketCabin(value);
        updateFormData({ selectedBracketCabin: value });
        break;
      case 'bracketWeightT5':
        setSelectedBracketWeight(value);
        updateFormData({ selectedBracketWeight: value });
        break;
      case 'cabinSteelCover':
        setSelectedCabinSteelCover(value);
        updateFormData({ selectedCabinSteelCover: value });
        break;
      case 'floorSteelCover':
        setSelectedFloorSteelCover(value);
        updateFormData({ selectedFloorSteelCover: value });
        break;
      case 'hook':
        setSelectedBicycleGuide(value);
        updateFormData({ selectedBicycleGuide: value });
        break;
      case 'wallFisherItem':
        setSelectedWallFisher(value);
        updateFormData({ selectedWallFisher: value });
        break;
      default:
        break;
    }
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
                  <TableCell>
                    {accessory.isDropdown ? (
                      <DropdownSelect
                        value={accessory.selectedValue}
                        onChange={(e) => handleDropdownChange(accessory.id, e.target.value)}
                      >
                        <option value="">{accessory.placeholder}</option>
                        {accessory.dropdownOptions.map(option => (
                          <option key={option.value} value={option.value}>
                            {option.value}
                          </option>
                        ))}
                      </DropdownSelect>
                    ) : (
                      accessory.name
                    )}
                  </TableCell>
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

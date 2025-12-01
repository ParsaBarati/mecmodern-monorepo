'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import styled from 'styled-components';
import axios from 'axios';
import StepIndicator from './StepIndicator';
import BasicInfoStep from './steps/BasicInfoStep';
import DoorRailCombinedStep from './steps/DoorRailCombinedStep';
import AccessoriesTableStep from './steps/AccessoriesTableStep';
import MechanicalWorkStep from './steps/MechanicalWorkStep';
import InstallationStep from './steps/InstallationStep';
import SummaryStep from './steps/SummaryStep';
import { ProfessionalButton, Icon } from './ui';
import { useElevatorData } from '../hooks/useElevatorData';
import { calculateCableLengths, calculateElevatorWeight } from '../utils/calculations';
import { validateStep, getStepValidationMessage, canProceedToNextStep } from '../utils/stepValidation';

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5522";

const FormContainer = styled.div`
  padding: 2rem;
  overflow: visible;
`;

const StepContainer = styled.div`
  min-height: 500px;
  overflow: visible;
`;

const NavigationContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 3rem;
  padding: 2rem;
  background: linear-gradient(135deg, #f8f9ff 0%, #e8f4fd 100%);
  border-radius: 16px;
  border: 1px solid #e1e5e9;
  box-shadow: 0 4px 16px rgba(0,0,0,0.05);
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  align-items: center;
`;

const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
  font-size: 1.2rem;
  color: #6c757d;
`;

const ErrorContainer = styled.div`
  background: #f8d7da;
  border: 1px solid #f5c6cb;
  color: #721c24;
  padding: 1rem;
  border-radius: 8px;
  margin: 1rem 0;
`;

const ValidationMessageContainer = styled.div`
  margin: 1rem 0;
  padding: 1rem;
  border-radius: 12px;
  border: 2px solid;
  background: ${props => {
    switch (props.type) {
      case 'error': return 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)';
      case 'warning': return 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)';
      case 'success': return 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)';
      default: return '#f8f9fa';
    }
  }};
  border-color: ${props => {
    switch (props.type) {
      case 'error': return '#fca5a5';
      case 'warning': return '#fbbf24';
      case 'success': return '#86efac';
      default: return '#e5e7eb';
    }
  }};
`;

const ValidationTitle = styled.h4`
  margin: 0 0 0.5rem 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: ${props => {
    switch (props.type) {
      case 'error': return '#dc2626';
      case 'warning': return '#d97706';
      case 'success': return '#16a34a';
      default: return '#374151';
    }
  }};
`;

const ValidationMessage = styled.p`
  margin: 0 0 0.5rem 0;
  color: #4b5563;
`;

const ValidationDetails = styled.ul`
  margin: 0.5rem 0 0 0;
  padding-right: 1.5rem;
  color: #6b7280;
  
  li {
    margin-bottom: 0.25rem;
  }
`;

const ALL_STEPS = [
  { id: 1, title: 'انتخاب نوع درخواست', component: BasicInfoStep, required: true },
  { id: 2, title: 'درب و ریل', component: DoorRailCombinedStep, requiredFor: ['door_rail'] },
  { id: 3, title: 'مکانیک کاری', component: MechanicalWorkStep, requiredFor: ['mechanical'] },
  { id: 4, title: 'متعلقات', component: AccessoriesTableStep, requiredFor: ['installation'] },
  { id: 5, title: 'نصب و راه‌اندازی', component: InstallationStep, requiredFor: ['installation'] },
  { id: 6, title: 'خلاصه و ارسال', component: SummaryStep, required: true }
];

// تابع برای تعیین مراحل فعال بر اساس انتخاب‌های کاربر
const getActiveSteps = (invoiceTypes) => {
  if (!invoiceTypes || invoiceTypes.length === 0) {
    return [ALL_STEPS[0], ALL_STEPS[5]]; // انتخاب نوع درخواست و خلاصه
  }
  
  const activeSteps = [ALL_STEPS[0]]; // همیشه انتخاب نوع درخواست
  
  // بررسی مراحل مورد نیاز
  ALL_STEPS.slice(1, -1).forEach(step => {
    if (step.requiredFor && step.requiredFor.some(type => invoiceTypes.includes(type))) {
      activeSteps.push(step);
    }
  });
  
  activeSteps.push(ALL_STEPS[5]); // خلاصه در آخر
  
  return activeSteps;
};

const ElevatorInquiryForm = () => {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [validationMessage, setValidationMessage] = useState(null);
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [verificationError, setVerificationError] = useState(null);
  const [userToken, setUserToken] = useState(null);
  const [formData, setFormData] = useState({
    // User Registration
    fullName: '',
    mobileNumber: '',
    
    // Invoice Types (array for multiple selection)
    invoiceTypes: [],
    
    // Door & Rail
    doorType: '',
    railType: '',
    railRange: '',
    railBrand: '',
    railVariant: '', // نوع ریل: سوپرساورا/معمولی
    railCountry: '', // کشور سازنده ریل
    railUnit: 'جفت', // واحد ریل
    railPrice: 0, // قیمت واحد ریل
    
    // Door Auto
    doorAutoSize: '',
    doorAutoBrand: '',
    doorAutoColor: '',
    doorAutoHeight: '',
    doorAutoDirection: '',
    doorAutoLeaves: '',
    
    // Door Semi
    doorSemiBrand: '',
    doorSemiSize: '',
    doorSemiDirection: '',
    
    // Accessories
    accessoryType: 'with',
    accessories: [],
    
    // Mechanical
    mechanicalCategory: '',
    mechanicalBrand: '',
    movementType: '',
    speed: '',
    capacity: '',
    
    // Installation
    installationType: '',
    installationBrand: '',
    installationPhase: '',
    warrantyPeriod: '',
    installationStartDate: '',
    
    // Building Info (for calculations)
    buildingType: 'مسکونی', // مقدار پیش‌فرض: مسکونی (حذف شده از UI)
    floors: 0,
    stops: 0,
    floorHeight: 3.6, // ارتفاع میانگین طبقات (متر) - مقدار پیش‌فرض: 3.6
    pitDepth: 0, // طول چاله آسانسور (متر)
    pitDepthNoMachineRoom: 0, // طول چاله بدون موتورخانه
    heights: [],
    hasEngineRoom: '', // موتورخانه: دارد/ندارد
    hasTwoDoors: false, // کابین 2 درب: boolean (چک باکس)
    totalCabinDoors: 0, // کابین 2 درب - تعداد توقف (فقط اگر hasTwoDoors === true)
    manualPitDepth: false, // چک باکس برای ورود دستی طول چاله
    cabinDoorsCount: 1, // تعداد درب کابین (محاسبه خودکار: 1 یا 2)
    floorDoorsCount: 0, // تعداد درب طبقات (محاسبه خودکار)
    // Rail filter fields
    railFilterModel: '', // مدل ریل برای فیلتر
    railFilterType: '', // نوع ریل برای فیلتر
    railFilterCountry: '', // کشور ریل برای فیلتر
    
    // Floor Doors (new step)
    floorDoorType: '', // نوع درب طبقات: automatic/hinged/combined
    totalFloorDoors: 0, // تعداد کل درب طبقات
    automaticDoorCount: 0, // تعداد درب طبقات اتوماتیک
    hingedDoorCount: 0, // تعداد درب طبقات لولایی
    automaticDoorSize: '', // سایز درب اتوماتیک
    automaticDoorBrand: '', // برند درب اتوماتیک
    automaticDoorLeaves: '', // تعداد لت درب اتوماتیک
    hingedDoorSize: '', // سایز درب لولایی
    hingedDoorDirection: '', // جهت درب لولایی
    
    // Calculated values from formulas
    railQuantity: 0, // تعداد ریل محاسبه شده
    railTotalPrice: 0, // قیمت کل ریل محاسبه شده
    systemNumber75Quantity: null, // تعداد سیم 75 محاسبه شده
    autoRailQuantity: null,
    cabinBracketQuantity: 0,
    counterweightBracketQuantity: 0,
    cabinBracketShimQuantity: 0,
    counterweightBracketShimQuantity: 0,
    cabinBracketBackplateQuantity: 0,
    counterweightBracketBackplateQuantity: 0,
    boltSize8Quantity: 0,
    boltSize10Quantity: 0,
    boltSize12Quantity: 0,
    autoCabinBracketQuantity: null,
    autoCounterweightBracketQuantity: null,
    autoCabinBracketShimQuantity: null,
    autoCounterweightBracketShimQuantity: null,
    autoCabinBracketBackplateQuantity: null,
    autoCounterweightBracketBackplateQuantity: null,
    autoBoltSize8Quantity: null,
    autoBoltSize10Quantity: null,
    autoBoltSize12Quantity: null,
    
    // Accessories quantities (for DoorRailCombinedStep)
    bracket_t9: 0,
    bracket_t5: 0,
    bracket_t16: 0,
    loghme_t9: 0,
    loghme_t5: 0,
    loghme_t16: 0,
    pashtband_t9: 0,
    pashtband_t5: 0,
    pashtband_t16: 0,
    pashtbandT9Price: 0,
    pashtbandT5Price: 0,
    pashtbandT16Price: 0,
    screw_8: 0,
    screw_10: 0,
    screw_12: 0,
  });

  console.log('formData', formData);
  
  const { catalog, loading, error } = useElevatorData();

  // Calculate pitDepth separately (only needs building info, not rail data)
  useEffect(() => {
    const calculatePitDepth = async () => {
      // اگر کاربر چک باکس ورود دستی را زده باشد، محاسبه نکن
      if (formData.manualPitDepth) {
        console.log('📝 Manual pit depth mode - skipping calculation');
        return;
      }

      // Only calculate if we have the required building info
      if (!formData.buildingType || !formData.floors || !formData.capacity) {
        console.log('⚠️ Missing required data for pitDepth calculation:', {
          buildingType: formData.buildingType,
          floors: formData.floors,
          capacity: formData.capacity
        });
        return;
      }

      try {
        // Map Persian building types to English for API
        const buildingTypeMap = {
          'مسکونی': 'residential',
          'اداری': 'office',
          'تجاری': 'commercial',
          'بیمارستان': 'office'
        };

        const buildingTypeEn = buildingTypeMap[formData.buildingType] || formData.buildingType;

        // Prepare heights array from floorHeight_1, floorHeight_2, etc.
        const heights = [];
        const floors = parseInt(formData.floors) || 0;
        for (let i = 1; i <= floors; i++) {
          const height = parseFloat(formData[`floorHeight_${i}`]);
          if (height && !isNaN(height) && height > 0) {
            heights.push({ floor: i, height: height });
          }
        }

        const requestData = {
          capacity: parseInt(formData.capacity) || 630,
          floors: parseInt(formData.floors) || 0,
          stops: parseInt(formData.stops) || parseInt(formData.floors) || 0,
          buildingType: buildingTypeEn,
          speed: 1.0, // Default value for pitDepth calculation
          selectedRailUnitPrice: 0, // Not needed for pitDepth
          railUnit: 'متر',
        };

        // Add optional fields only if they have values
        if (formData.hasEngineRoom) {
          requestData.hasEngineRoom = formData.hasEngineRoom;
        }
        if (heights.length > 0) {
          requestData.heights = heights;
        }

        console.log('📤 PitDepth API Request:', JSON.stringify(requestData, null, 2));

        const response = await axios.post(
          `${API_BASE_URL}/api/public/formulas/calculate-parts`,
          requestData
        );

        console.log('📦 PitDepth API Response:', JSON.stringify(response.data, null, 2));
        
        // Check if building_info exists (even if success is false due to other formula errors)
        if (response.data.data && response.data.data.building_info) {
          const buildingInfo = response.data.data.building_info;
          const { pitDepth, pitDepthNoMachineRoom } = buildingInfo;

          console.log('🔍 Building info from API:', {
            pitDepth,
            pitDepthNoMachineRoom,
            hasEngineRoom: formData.hasEngineRoom,
            floors: formData.floors
          });

          // Select the correct pitDepth based on hasEngineRoom
          // Backend already selects the correct formula, so we use pitDepth from building_info
          let finalPitDepth = null;
          
          // Backend sets pitDepth based on hasEngineRoom, so we can use it directly
          if (pitDepth !== undefined && pitDepth !== null) {
            finalPitDepth = pitDepth;
          } else if (pitDepthNoMachineRoom !== undefined && pitDepthNoMachineRoom !== null) {
            // Fallback to pitDepthNoMachineRoom if pitDepth is not available
            finalPitDepth = pitDepthNoMachineRoom;
          }

          if (finalPitDepth !== null && !formData.manualPitDepth) {
            const pitDepthNumber = Number(finalPitDepth);
            if (!Number.isNaN(pitDepthNumber)) {
              // گرد کردن به یک رقم اعشار
              const roundedPitDepth = Math.round(pitDepthNumber * 10) / 10;
              const currentPitDepth = Number(formData.pitDepth) || 0;
              if (Math.abs(currentPitDepth - roundedPitDepth) > 0.01) {
                setFormData((prev) => ({
                  ...prev,
                  pitDepth: roundedPitDepth,
                }));
                console.log('✅ PitDepth calculated and updated:', roundedPitDepth, '(original:', pitDepthNumber, ')');
              } else {
                console.log('⏭️ PitDepth unchanged:', roundedPitDepth);
              }
            }
          } else {
            console.warn('⚠️ No pitDepth value returned from API');
          }
        } else {
          console.warn('⚠️ API response missing building_info:', response.data);
        }
      } catch (error) {
        console.error('❌ Error calculating pitDepth:', error);
      }
    };

    calculatePitDepth();
  }, [
    formData.buildingType,
    formData.floors,
    formData.stops,
    formData.capacity,
    formData.hasEngineRoom,
    formData.floorHeight,
    formData.manualPitDepth,
    formData.floorHeight_1, formData.floorHeight_2, formData.floorHeight_3,
    formData.floorHeight_4, formData.floorHeight_5, formData.floorHeight_6,
    formData.floorHeight_7, formData.floorHeight_8, formData.floorHeight_9,
    formData.floorHeight_10, formData.floorHeight_11, formData.floorHeight_12,
    formData.floorHeight_13, formData.floorHeight_14, formData.floorHeight_15,
    formData.floorHeight_16, formData.floorHeight_17, formData.floorHeight_18,
    formData.floorHeight_19, formData.floorHeight_20,
  ]);

  // Calculate rail quantities and prices using formulas API
  useEffect(() => {
    const calculateRailFormulas = async () => {
      // Debug: Check conditions
      console.log('🔍 Rail formula conditions:', {
        buildingType: formData.buildingType,
        floors: formData.floors,
        speed: formData.speed,
        selectedRailUnitPrice: formData.selectedRailUnitPrice,
        railUnit: formData.railUnit,
      });

      // Only calculate if we have the required data
      if (!formData.buildingType || !formData.floors || !formData.speed || !formData.selectedRailUnitPrice) {
        console.log('⚠️ Missing required data for rail formula calculation');
        return;
      }

      try {
        // Map Persian building types to English for API
        const buildingTypeMap = {
          'مسکونی': 'residential',
          'اداری': 'office',
          'تجاری': 'commercial',
          'بیمارستان': 'office' // Use office as default for hospital
        };

        const buildingTypeEn = buildingTypeMap[formData.buildingType] || formData.buildingType;

        // Prepare heights array from floorHeight_1, floorHeight_2, etc.
        const heights = [];
        const floors = parseInt(formData.floors) || 0;
        for (let i = 1; i <= floors; i++) {
          const height = parseFloat(formData[`floorHeight_${i}`]);
          if (height && !isNaN(height) && height > 0) {
            heights.push({ floor: i, height: height });
          }
        }

        const response = await axios.post(
          `${API_BASE_URL}/api/public/formulas/calculate-parts`,
          {
            capacity: parseInt(formData.capacity) || 630,
            floors: parseInt(formData.floors) || 0,
            stops: parseInt(formData.stops) || parseInt(formData.floors) || 0,
            buildingType: buildingTypeEn,
            speed: parseFloat(formData.speed) || 1.0,
            selectedRailUnitPrice: parseFloat(formData.selectedRailUnitPrice) || 0,
            railUnit: formData.railUnit || 'متر',
            doorType: formData.doorType || undefined, // 'auto' | 'semi'
            hasEngineRoom: formData.hasEngineRoom || undefined, // 'yes' | 'no'
            heights: heights.length > 0 ? heights : undefined, // Array of {floor, height}
          }
        );

        console.log('📦 Full API Response:', JSON.stringify(response.data, null, 2));
        
        if (response.data.success && (response.data.data.parts?.summary || response.data.data.parts?.pricing || response.data.data.parts?.accessories)) {
          const parts = response.data.data.parts || {};
          const summaryData = parts.summary || {};
          const pricingData = parts.pricing || {};
          const accessoriesData = parts.accessories || {};
          const buildingInfo = response.data.data.building_info || {};
          const { floorHeight, pitDepth, pitDepthNoMachineRoom } = buildingInfo;
          const { bicycleGuideLength: rawBicycleGuideLength, field_1762149634767 } = accessoriesData;

          console.log('🔍 Accessories data:', accessoriesData);
          console.log('🔍 All accessories keys:', Object.keys(accessoriesData));

          const finalRailQuantityRaw =
            summaryData.railQuantity !== undefined && summaryData.railQuantity !== null
              ? summaryData.railQuantity
              : pricingData?.railQuantity;
          const newRailQuantityNumeric =
            finalRailQuantityRaw !== undefined && finalRailQuantityRaw !== null
              ? Math.ceil(Number(finalRailQuantityRaw))
              : null;
          const newRailQuantity =
            newRailQuantityNumeric !== null ? newRailQuantityNumeric.toString() : null;

          const rawRailTotalPrice =
            summaryData.railTotalPrice !== undefined && summaryData.railTotalPrice !== null
              ? summaryData.railTotalPrice
              : pricingData?.railTotalPrice;
          const newRailTotalPrice =
            rawRailTotalPrice !== undefined && rawRailTotalPrice !== null
              ? Math.round(Number(rawRailTotalPrice))
              : null;

          const parseNumber = (value) => {
            if (value === null || value === undefined || value === '') {
              return null;
            }
            const num = Number(value);
            return Number.isNaN(num) ? null : num;
          };

          const accessoryValues = {
            cabinBracketQuantity: parseNumber(accessoriesData.cabinBracketQuantity),
            counterweightBracketQuantity: parseNumber(accessoriesData.counterweightBracketQuantity),
            cabinBracketShimQuantity: parseNumber(accessoriesData.cabinBracketShimQuantity),
            counterweightBracketShimQuantity: parseNumber(accessoriesData.counterweightBracketShimQuantity),
            cabinBracketBackplateQuantity: parseNumber(accessoriesData.cabinBracketBackplateQuantity),
            counterweightBracketBackplateQuantity: parseNumber(accessoriesData.counterweightBracketBackplateQuantity),
            boltSize8Quantity: parseNumber(accessoriesData.boltSize8Quantity),
            boltSize10Quantity: parseNumber(accessoriesData.boltSize10Quantity),
            boltSize12Quantity: parseNumber(accessoriesData.boltSize12Quantity),
          };

          const bicycleGuideLengthNumber = parseNumber(rawBicycleGuideLength);
          const newBicycleGuideLength =
            bicycleGuideLengthNumber !== null ? bicycleGuideLengthNumber.toFixed(1) : null;

          const newSystemNumber75Quantity =
            field_1762149634767 !== undefined && field_1762149634767 !== null
              ? Math.round(Number(field_1762149634767)).toString()
              : null;

          const updates = {};

          if (newRailQuantity !== null && formData.railQuantity !== newRailQuantity) {
            updates.railQuantity = newRailQuantity;
          }
          if (newRailQuantityNumeric !== null && formData.autoRailQuantity !== newRailQuantityNumeric) {
            updates.autoRailQuantity = newRailQuantityNumeric;
          }
          if (newRailTotalPrice !== null && formData.railTotalPrice !== newRailTotalPrice) {
            updates.railTotalPrice = newRailTotalPrice;
          }
          if (newBicycleGuideLength !== null && formData.bicycleGuideLength !== newBicycleGuideLength) {
            updates.bicycleGuideLength = newBicycleGuideLength;
          }
          if (
            newSystemNumber75Quantity !== null &&
            formData.systemNumber75Quantity !== newSystemNumber75Quantity
          ) {
            updates.systemNumber75Quantity = newSystemNumber75Quantity;
          }
          if (floorHeight !== undefined && floorHeight !== null) {
            const floorHeightNumber = Number(floorHeight);
            if (!Number.isNaN(floorHeightNumber) && Number(formData.floorHeight) !== floorHeightNumber) {
              updates.floorHeight = floorHeightNumber;
            }
          }
          if (pitDepth !== undefined && pitDepth !== null) {
            const pitDepthNumber = Number(pitDepth);
            if (!Number.isNaN(pitDepthNumber) && Number(formData.pitDepth) !== pitDepthNumber) {
              updates.pitDepth = pitDepthNumber;
            }
          }
          if (pitDepthNoMachineRoom !== undefined && pitDepthNoMachineRoom !== null) {
            const pitDepthNoMachineRoomNumber = Number(pitDepthNoMachineRoom);
            if (
              !Number.isNaN(pitDepthNoMachineRoomNumber) &&
              Number(formData.pitDepthNoMachineRoom) !== pitDepthNoMachineRoomNumber
            ) {
              updates.pitDepthNoMachineRoom = pitDepthNoMachineRoomNumber;
            }
          }

          const updateAccessoryField = (field, value) => {
            if (value === null || Number.isNaN(value)) {
              return;
            }
            if (formData[field] !== value) {
              updates[field] = value;
            }
            const autoKey = `auto${field.charAt(0).toUpperCase()}${field.slice(1)}`;
            if (formData[autoKey] !== value) {
              updates[autoKey] = value;
            }
          };

          Object.entries(accessoryValues).forEach(([field, value]) => {
            updateAccessoryField(field, value);
          });

          if (Object.keys(updates).length > 0) {
            setFormData((prev) => ({
              ...prev,
              ...updates,
            }));

            console.log('✅ Formulas calculated:', {
              railQuantity: updates.railQuantity ?? formData.railQuantity,
              railTotalPrice: updates.railTotalPrice ?? formData.railTotalPrice,
              floorHeight: updates.floorHeight ?? formData.floorHeight,
              pitDepth: updates.pitDepth ?? formData.pitDepth,
              pitDepthNoMachineRoom:
                updates.pitDepthNoMachineRoom ?? formData.pitDepthNoMachineRoom,
              accessories: accessoryValues,
            });
          }
        }
      } catch (error) {
        console.error('❌ Error calculating rail formulas:', error);
      }
    };

    calculateRailFormulas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    formData.buildingType,
    formData.floors,
    formData.stops,
    formData.speed,
    formData.capacity,
    formData.selectedRailUnitPrice,
    formData.railUnit,
    formData.hasEngineRoom,
    formData.floorHeight_1, formData.floorHeight_2, formData.floorHeight_3,
    formData.floorHeight_4, formData.floorHeight_5, formData.floorHeight_6,
    formData.floorHeight_7, formData.floorHeight_8, formData.floorHeight_9,
    formData.floorHeight_10, formData.floorHeight_11, formData.floorHeight_12,
    formData.floorHeight_13, formData.floorHeight_14, formData.floorHeight_15,
    formData.floorHeight_16, formData.floorHeight_17, formData.floorHeight_18,
    formData.floorHeight_19, formData.floorHeight_20,
  ]);

  // Check if user is logged in, if not redirect to home
  useEffect(() => {
    const token = localStorage.getItem('userToken');
    const userData = localStorage.getItem('userData');
    
    if (!token || !userData) {
      // User not logged in, redirect to home (which shows register)
      console.log('⚠️ User not logged in, redirecting to home...');
      router.push('/');
      return;
    }
    
    try {
      const user = JSON.parse(userData);
      console.log('✅ User already logged in:', user);
      
      // Set user data in formData
      setFormData(prev => ({
        ...prev,
        fullName: user.fullName || '',
        mobileNumber: user.mobile || '',
      }));
      
      // Set token
      setUserToken(token);
      setOtpVerified(true);
      
      // Start from BasicInfoStep (no register step needed)
      setCurrentStep(1);
    } catch (error) {
      console.error('Error parsing user data:', error);
      // Clear invalid data and redirect
      localStorage.removeItem('userToken');
      localStorage.removeItem('userData');
      router.push('/');
    }
  }, [router]); // Run only once on mount

  const updateFormData = useCallback((updates) => {
    setFormData(prev => {
      const newData = { ...prev, ...updates };
      
      // نکته: invoiceTypes در BasicInfoStep تغییر می‌کند
      // نباید کاربر را به RegisterStep برگردانیم
      // فقط اگر activeSteps تغییر کرد، اطمینان حاصل کنیم که currentStep معتبر است
      if (updates.invoiceTypes && JSON.stringify(prev.invoiceTypes) !== JSON.stringify(updates.invoiceTypes)) {
        const newActiveSteps = getActiveSteps(updates.invoiceTypes);
        // اگر currentStep از تعداد steps جدید بیشتر شد، به آخرین step معتبر برگردان
        setCurrentStep(prevStep => {
          if (prevStep > newActiveSteps.length) {
            return newActiveSteps.length;
          }
          return prevStep;
        });
        // در غیر این صورت، در همان step بمان (BasicInfoStep)
      }
      
      return newData;
    });
  }, []); // Empty dependency array - updateFormData should be stable

  const nextStep = () => {
    const activeSteps = getActiveSteps(formData.invoiceTypes);
    const currentStepData = activeSteps[currentStep - 1];
    
    if (!currentStepData) return;
    
    // Validate current step
    const validation = validateStep(currentStepData.id, formData);
    const message = getStepValidationMessage(currentStepData.id, validation);
    
    // Debug: نمایش اطلاعات validation
    console.log('🔍 Debug nextStep:');
    console.log('  - currentStep:', currentStep);
    console.log('  - currentStepData.id:', currentStepData.id);
    console.log('  - validation:', validation);
    console.log('  - formData:', formData);
    
    if (!validation.isValid) {
      setValidationMessage(message);
      console.log('❌ Validation Failed:', message);
      return;
    }
    
    // Clear validation message and proceed
    setValidationMessage(null);
    
    if (currentStep < activeSteps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    setValidationMessage(null); // Clear validation message when going back
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const goToStep = (step) => {
    const activeSteps = getActiveSteps(formData.invoiceTypes);
    if (step >= 1 && step <= activeSteps.length) {
      setValidationMessage(null); // Clear validation message when navigating
      setCurrentStep(step);
    }
  };

  const handleSendOtp = async (mobileNumber) => {
    try {
      setVerificationError(null);
      const response = await axios.post(`${API_BASE_URL}/api/auth/send-otp`, {
        firstName: formData.firstName,
        lastName: formData.lastName,
        mobile: mobileNumber,
      });
      
      if (response.data.success) {
        setOtpSent(true);
        console.log('✅ OTP sent successfully');
      }
    } catch (error) {
      console.error('Error sending OTP:', error);
      setVerificationError('خطا در ارسال کد تایید. لطفاً دوباره تلاش کنید.');
    }
  };

  const handleVerifyOtp = async (mobileNumber, otp) => {
    try {
      setVerificationError(null);
      const response = await axios.post(`${API_BASE_URL}/api/auth/verify-otp`, {
        mobile: mobileNumber,
        otp: otp,
      });
      
      if (response.data.success) {
        setOtpVerified(true);
        setUserToken(response.data.token);
        // Store token in localStorage
        localStorage.setItem('userToken', response.data.token);
        console.log('✅ OTP verified successfully');
        
        // Automatically move to next step after verification
        setTimeout(() => {
          nextStep();
        }, 2000);
      }
    } catch (error) {
      console.error('Error verifying OTP:', error);
      setVerificationError(error.response?.data?.message || 'کد تایید نادرست است.');
    }
  };

  const handleSubmit = async () => {
    try {
      if (!userToken) {
        alert('لطفاً ابتدا ثبت نام کنید.');
        return;
      }

      // Calculate additional values
      const cableLengths = calculateCableLengths(formData);
      const weightCalc = calculateElevatorWeight(formData);
      
      const inquiryData = {
        ...formData,
        cableLengths,
        weightCalc,
        timestamp: new Date().toISOString()
      };

      // Submit to new API
      const response = await axios.post(
        `${API_BASE_URL}/api/inquiries/create`,
        inquiryData,
        {
          headers: {
            Authorization: `Bearer ${userToken}`,
          },
        }
      );

      if (response.data.success) {
        alert('استعلام شما با موفقیت ثبت شد!');
        // Redirect to home page (inquiries page)
        router.push('/');
      }
    } catch (error) {
      console.error('Error submitting inquiry:', error);
      alert('خطا در ثبت استعلام. لطفاً دوباره تلاش کنید.');
    }
  };

  if (loading) {
    return (
      <FormContainer>
        <LoadingContainer>
          در حال بارگذاری داده‌ها...
        </LoadingContainer>
      </FormContainer>
    );
  }

  if (error) {
    return (
      <FormContainer>
        <ErrorContainer>
          <h3>خطا در بارگذاری داده‌ها</h3>
          <p>{error}</p>
          <button onClick={() => window.location.reload()} className="btn btn-primary">
            تلاش مجدد
          </button>
        </ErrorContainer>
      </FormContainer>
    );
  }

  const activeSteps = getActiveSteps(formData.invoiceTypes);
  const CurrentStepComponent = activeSteps[currentStep - 1]?.component;
  const currentStepData = activeSteps[currentStep - 1];
  
  // Debug: Check if next button should be enabled
  if (currentStepData) {
    const canProceed = canProceedToNextStep(currentStepData.id, formData);
    console.log('🔍 Navigation Debug:');
    console.log('  - currentStep:', currentStep);
    console.log('  - currentStepData.id:', currentStepData.id);
    console.log('  - currentStepData.title:', currentStepData.title);
    console.log('  - canProceed (button enabled):', canProceed);
  }

  return (
    <FormContainer>
      <StepIndicator 
        steps={activeSteps} 
        currentStep={currentStep} 
        onStepClick={goToStep}
      />
      
      <StepContainer>
        <CurrentStepComponent
          formData={formData}
          updateFormData={updateFormData}
          catalog={catalog}
          onNext={nextStep}
          onPrev={prevStep}
          onSubmit={handleSubmit}
          isFirstStep={currentStep === 1}
          isLastStep={currentStep === activeSteps.length}
        />
        
        {validationMessage && (
          <ValidationMessageContainer type={validationMessage.type}>
            <ValidationTitle type={validationMessage.type}>
              {validationMessage.title}
            </ValidationTitle>
            <ValidationMessage>
              {validationMessage.message}
            </ValidationMessage>
            {validationMessage.details && validationMessage.details.length > 0 && (
              <ValidationDetails>
                {validationMessage.details.map((detail, index) => (
                  <li key={index}>{detail}</li>
                ))}
              </ValidationDetails>
            )}
          </ValidationMessageContainer>
        )}
      </StepContainer>

      <NavigationContainer>
        <ButtonGroup>
          {currentStep > 1 && (
            <ProfessionalButton 
              variant="secondary" 
              onClick={prevStep}
              icon={<Icon name="arrowRight" size="medium" />}
              iconPosition="right"
            >
              مرحله قبل
            </ProfessionalButton>
          )}
        </ButtonGroup>
        
        <ButtonGroup>
          {currentStep < activeSteps.length ? (
            <ProfessionalButton 
              variant="primary" 
              onClick={nextStep}
              icon={<Icon name="arrowLeft" size="medium" />}
              iconPosition="left"
              disabled={!canProceedToNextStep(activeSteps[currentStep - 1]?.id, formData)}
            >
              مرحله بعد
            </ProfessionalButton>
          ) : (
            <ProfessionalButton 
              variant="success" 
              onClick={handleSubmit}
              icon={<Icon name="send" size="medium" />}
              iconPosition="left"
            >
              ارسال استعلام
            </ProfessionalButton>
          )}
        </ButtonGroup>
      </NavigationContainer>
    </FormContainer>
  );
};

export default ElevatorInquiryForm;

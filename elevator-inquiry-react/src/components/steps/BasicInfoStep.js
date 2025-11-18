import React, { useEffect, useMemo } from 'react';
import styled from 'styled-components';
import { 
  ProfessionalCard, 
  ProfessionalValidator,
  ProfessionalFormGroup,
  ProfessionalSelect,
  ProfessionalNumberInput,
  createValidationRules,
  Icon 
} from '../ui';

const StepContainer = styled.div`
  max-width: 900px;
  margin: 0 auto;
  padding: 1rem;
`;

const OptionGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-top: 1.5rem;
`;

const OptionCard = styled.div`
  padding: 1.5rem;
  border: 2px solid ${props => props.selected ? '#667eea' : '#e1e5e9'};
  border-radius: 12px;
  background: ${props => props.selected 
    ? 'linear-gradient(135deg, #f0f4ff 0%, #e8f2ff 100%)' 
    : 'white'};
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: center;
  
  &:hover {
    border-color: #667eea;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
  }
`;

const OptionIcon = styled.div`
  margin-bottom: 1rem;
  color: ${props => props.selected ? '#667eea' : '#6c757d'};
`;

const OptionTitle = styled.h3`
  margin: 0 0 0.5rem 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: ${props => props.selected ? '#667eea' : '#495057'};
`;

const OptionDescription = styled.p`
  margin: 0;
  font-size: 0.9rem;
  color: #6c757d;
  line-height: 1.4;
`;

const ReadOnlyInput = styled.div`
  input[type="number"]::-webkit-inner-spin-button,
  input[type="number"]::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
  input[type="number"] {
    -moz-appearance: textfield;
  }
`;

const BasicInfoStep = ({ formData, updateFormData }) => {
  // محاسبه خودکار ارتفاع میانگین طبقات (فقط یک بار در ابتدا)
  useEffect(() => {
    // جدول ارتفاع طبقات بر اساس نوع کاربری (مطابق جدول lookup در backend)
    const buildingTypeHeights = {
      'مسکونی': 3.6,
      'اداری': 4.5,
      'تجاری': 6.0,
      'بیمارستان': 4.5
    };

    // محاسبه ارتفاع میانگین طبقات
    const floorHeight = buildingTypeHeights[formData.buildingType] || 0;

    console.log('📏 useEffect 1 - ارتفاع میانگین:', { floorHeight, current: formData.floorHeight });

    // به روز رسانی فقط اگر تغییر کرده باشد
    if (formData.floorHeight !== floorHeight) {
      console.log('🔄 به‌روزرسانی ارتفاع میانگین');
      updateFormData({ floorHeight: floorHeight });
    }
  }, [formData.buildingType, formData.floorHeight, updateFormData]);

  // پر کردن خودکار ارتفاع هر طبقه با مقدار پیش‌فرض (فقط برای فیلدهای خالی)
  useEffect(() => {
    const stops = parseInt(formData.stops) || 0;
    const defaultHeight = formData.floorHeight || 0;
    
    if (stops > 0 && defaultHeight > 0) {
      const updates = {};
      let shouldUpdate = false;
      
      // بررسی و تنظیم ارتفاع هر طبقه فقط اگر خالی است یا صفر است
      for (let i = 1; i <= stops; i++) {
        const fieldName = `floorHeight_${i}`;
        if (!formData[fieldName] || formData[fieldName] === 0) {
          updates[fieldName] = defaultHeight;
          shouldUpdate = true;
        }
      }
      
      if (shouldUpdate) {
        console.log('🏗️ useEffect 2 - پر کردن ارتفاعات خالی:', updates);
        updateFormData(updates);
      }
    }
  }, [formData.stops, formData.floorHeight, updateFormData]);

  // محاسبه طول چاله بر اساس ارتفاع واقعی طبقات - با useMemo
  const calculatedPitDepth = useMemo(() => {
    const floors = parseInt(formData.floors) || 0;
    const stops = parseInt(formData.stops) || 0;
    const defaultFloorHeight = formData.floorHeight || 3.6;
    const hasMachineRoom = formData.hasEngineRoom === 'yes'; // بررسی موتورخانه
    
    if (floors <= 0) return 0;
    
    // بررسی آیا کاربر ارتفاع طبقات را دستی تغییر داده است
    let hasCustomHeights = false;
    let totalCustomHeights = 0;
    
    for (let i = 1; i <= stops; i++) {
      const height = parseFloat(formData[`floorHeight_${i}`]) || 0;
      totalCustomHeights += height;
      
      // اگر ارتفاع با مقدار پیش‌فرض فرق داشته باشد، یعنی کاربر تغییر داده
      if (Math.abs(height - defaultFloorHeight) > 0.01) {
        hasCustomHeights = true;
      }
    }
    
    let result;
    
    if (hasCustomHeights) {
      // اگر کاربر ارتفاع طبقات را تغییر داده:
      if (hasMachineRoom) {
        // با موتورخانه: 2.4 + مجموع ارتفاع طبقات
        result = Math.round((2.4 + totalCustomHeights) * 10) / 10;
      } else {
        // بدون موتورخانه: 1.4 + مجموع ارتفاع طبقات
        result = Math.round((1.4 + totalCustomHeights) * 10) / 10;
      }
    } else {
      // اگر ارتفاع‌ها پیش‌فرض هستند:
      if (hasMachineRoom) {
        // با موتورخانه: 6 + ((تعداد طبقات - 1) * 3.6)
        result = Math.round((6 + ((floors - 1) * 3.6)) * 10) / 10;
      } else {
        // بدون موتورخانه: 5 + ((تعداد طبقات - 1) * 3.6)
        result = Math.round((5 + ((floors - 1) * 3.6)) * 10) / 10;
      }
    }
    
    console.log('🔧 useMemo - محاسبه طول چاله:', {
      floors,
      stops,
      hasEngineRoom: formData.hasEngineRoom,
      hasMachineRoom,
      hasCustomHeights,
      totalCustomHeights,
      calculatedPitDepth: result,
      currentPitDepth: formData.pitDepth,
      difference: Math.abs((formData.pitDepth || 0) - result)
    });
    
    return result;
  }, [
    formData.floors,
    formData.stops,
    formData.floorHeight,
    formData.hasEngineRoom,
    formData.floorHeight_1, formData.floorHeight_2, formData.floorHeight_3, 
    formData.floorHeight_4, formData.floorHeight_5, formData.floorHeight_6,
    formData.floorHeight_7, formData.floorHeight_8, formData.floorHeight_9,
    formData.floorHeight_10, formData.floorHeight_11, formData.floorHeight_12,
    formData.floorHeight_13, formData.floorHeight_14, formData.floorHeight_15,
    formData.floorHeight_16, formData.floorHeight_17, formData.floorHeight_18,
    formData.floorHeight_19, formData.floorHeight_20
  ]);

  // به‌روزرسانی pitDepth در یک useEffect جداگانه
  useEffect(() => {
    const currentPitDepth = parseFloat(formData.pitDepth) || 0;
    const diff = Math.abs(currentPitDepth - calculatedPitDepth);
    
    console.log('🔄 useEffect 3 - بررسی به‌روزرسانی pitDepth:', {
      current: currentPitDepth,
      calculated: calculatedPitDepth,
      diff,
      hasEngineRoom: formData.hasEngineRoom,
      floors: formData.floors
    });
    
    if (diff > 0.01) {
      console.log('✅ به‌روزرسانی pitDepth به:', calculatedPitDepth);
      updateFormData({ pitDepth: calculatedPitDepth });
    } else {
      console.log('⏭️ pitDepth تغییری نکرده، skip شد');
    }
    // توجه: formData.pitDepth در dependency نیست تا لوپ ایجاد نشود
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calculatedPitDepth, updateFormData]);

  // Validation rules for invoice types and building info
  const validationRules = {
    invoiceTypes: [
      createValidationRules.required('حداقل یک نوع درخواست باید انتخاب شود')
    ],
    buildingType: [
      createValidationRules.required('نوع کاربری ساختمان را انتخاب کنید')
    ],
    floors: [
      createValidationRules.required('تعداد طبقات را انتخاب کنید')
    ],
    stops: [
      createValidationRules.required('تعداد توقف را انتخاب کنید')
    ],
    capacity: [
      createValidationRules.required('ظرفیت آسانسور را انتخاب کنید')
    ],
    pitDepth: [
      // Optional field - اختیاری است
    ]
  };

  const handleInvoiceTypeToggle = (type) => {
    const currentTypes = formData.invoiceTypes || [];
    const newTypes = currentTypes.includes(type)
      ? currentTypes.filter(t => t !== type)
      : [...currentTypes, type];
    
    updateFormData({ invoiceTypes: newTypes });
  };

  const invoiceTypeOptions = [
    {
      id: 'door_rail',
      title: 'درب و ریل',
      description: 'انتخاب و نصب انواع درب و ریل آسانسور',
      icon: 'door'
    },
    {
      id: 'mechanical',
      title: 'مکانیک کاری',
      description: 'تعمیر و نگهداری سیستم‌های مکانیکی آسانسور',
      icon: 'gear'
    },
    {
      id: 'installation',
      title: 'نصب و راه‌اندازی',
      description: 'نصب کامل و راه‌اندازی سیستم آسانسور',
      icon: 'settings'
    }
  ];

  return (
    <StepContainer>
      <ProfessionalCard 
        title="انتخاب نوع درخواست" 
        icon={<Icon name="check" size="large" />}
        elevation={2}
        subtitle="لطفاً نوع یا انواع خدمات مورد نیاز خود را انتخاب کنید"
      >
        <ProfessionalValidator 
          rules={validationRules.invoiceTypes}
          value={formData.invoiceTypes}
        >
          <OptionGrid>
            {invoiceTypeOptions.map((option) => {
              const isSelected = (formData.invoiceTypes || []).includes(option.id);
              return (
                <OptionCard
                  key={option.id}
                  selected={isSelected}
                  onClick={() => handleInvoiceTypeToggle(option.id)}
                >
                  <OptionIcon selected={isSelected}>
                    <Icon name={option.icon} size="large" />
                  </OptionIcon>
                  <OptionTitle selected={isSelected}>
                    {option.title}
                  </OptionTitle>
                  <OptionDescription>
                    {option.description}
                  </OptionDescription>
                </OptionCard>
              );
            })}
          </OptionGrid>
        </ProfessionalValidator>
      </ProfessionalCard>

      {formData.invoiceTypes && formData.invoiceTypes.length > 0 && (
        <ProfessionalCard 
          title="اطلاعات ساختمان" 
          icon={<Icon name="building" size="large" />}
          elevation={2}
          style={{ marginTop: '2rem' }}
          subtitle="اطلاعات پایه ساختمان برای محاسبات"
        >
          <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
            <ProfessionalValidator
              value={formData.buildingType}
              rules={validationRules.buildingType}
            >
              <ProfessionalFormGroup 
                label="نوع کاربری ساختمان *"
                helpText="نوع کاربری ساختمان در محاسبات تأثیرگذار است"
                required
              >
                <ProfessionalSelect
                  options={[
                    { value: '', label: 'انتخاب کنید...' },
                    { value: 'مسکونی', label: 'مسکونی' },
                    { value: 'اداری', label: 'اداری' },
                    { value: 'تجاری', label: 'تجاری' }
                  ]}
                  value={formData.buildingType}
                  onChange={(value) => updateFormData({ buildingType: value })}
                  placeholder="انتخاب نوع کاربری..."
                />
              </ProfessionalFormGroup>
            </ProfessionalValidator>

            <ProfessionalValidator
              value={formData.floors}
              rules={validationRules.floors}
            >
              <ProfessionalFormGroup 
                label="تعداد طبقات *"
                helpText="تعداد کل طبقات ساختمان"
                required
              >
                <ProfessionalSelect
                  options={[
                    { value: '', label: 'انتخاب کنید...' },
                    { value: '2', label: '2 طبقه' },
                    { value: '3', label: '3 طبقه' },
                    { value: '4', label: '4 طبقه' },
                    { value: '5', label: '5 طبقه' },
                    { value: '6', label: '6 طبقه' },
                    { value: '7', label: '7 طبقه' },
                    { value: '8', label: '8 طبقه' },
                    { value: '9', label: '9 طبقه' },
                    { value: '10', label: '10 طبقه' },
                    { value: '12', label: '12 طبقه' },
                    { value: '15', label: '15 طبقه' },
                    { value: '20', label: '20 طبقه' }
                  ]}
                  value={formData.floors?.toString() || ''}
                  onChange={(value) => updateFormData({ floors: parseInt(value) || 0 })}
                  placeholder="انتخاب تعداد طبقات..."
                />
              </ProfessionalFormGroup>
            </ProfessionalValidator>

            <ProfessionalValidator
              value={formData.stops}
              rules={validationRules.stops}
            >
              <ProfessionalFormGroup 
                label="تعداد طبقات (توقف) *"
                helpText="تعداد توقف‌های آسانسور"
                required
              >
                <ProfessionalSelect
                  options={[
                    { value: '', label: 'انتخاب کنید...' },
                    { value: '2', label: '2 توقف' },
                    { value: '3', label: '3 توقف' },
                    { value: '4', label: '4 توقف' },
                    { value: '5', label: '5 توقف' },
                    { value: '6', label: '6 توقف' },
                    { value: '7', label: '7 توقف' },
                    { value: '8', label: '8 توقف' },
                    { value: '9', label: '9 توقف' },
                    { value: '10', label: '10 توقف' },
                    { value: '11', label: '11 توقف' },
                    { value: '12', label: '12 توقف' },
                    { value: '13', label: '13 توقف' },
                    { value: '14', label: '14 توقف' },
                    { value: '15', label: '15 توقف' },
                    { value: '16', label: '16 توقف' },
                    { value: '17', label: '17 توقف' },
                    { value: '18', label: '18 توقف' },
                    { value: '19', label: '19 توقف' },
                    { value: '20', label: '20 توقف' }
                  ]}
                  value={formData.stops?.toString() || ''}
                  onChange={(value) => updateFormData({ stops: parseInt(value) || 0 })}
                  placeholder="انتخاب تعداد توقف..."
                />
              </ProfessionalFormGroup>
            </ProfessionalValidator>

            <ProfessionalValidator
              value={formData.capacity}
              rules={validationRules.capacity}
            >
              <ProfessionalFormGroup 
                label="ظرفیت آسانسور (بر حسب نفر) *"
                helpText="ظرفیت بار آسانسور (تعداد نفر)"
                required
              >
                <ProfessionalSelect
                  options={[
                    { value: '', label: 'انتخاب کنید...' },
                    { value: '6', label: '6 نفر' },
                    { value: '8', label: '8 نفر' },
                    { value: '10', label: '10 نفر' },
                    { value: '13', label: '13 نفر' },
                    { value: '16', label: '16 نفر' },
                    { value: '18', label: '18 نفر' },
                    { value: '21', label: '21 نفر' }
                  ]}
                  value={formData.capacity?.toString() || ''}
                  onChange={(value) => updateFormData({ capacity: parseInt(value) || 0 })}
                  placeholder="انتخاب ظرفیت..."
                />
              </ProfessionalFormGroup>
            </ProfessionalValidator>

            {/* موتورخانه: دارد/ندارد */}
            <ProfessionalFormGroup 
              label="موتورخانه"
              helpText="آیا ساختمان دارای موتورخانه است؟"
            >
              <ProfessionalSelect
                options={[
                  { value: '', label: 'انتخاب کنید...' },
                  { value: 'yes', label: 'دارد' },
                  { value: 'no', label: 'ندارد' }
                ]}
                value={formData.hasEngineRoom || ''}
                onChange={(value) => updateFormData({ hasEngineRoom: value })}
                placeholder="انتخاب..."
              />
            </ProfessionalFormGroup>

            {/* کابین 2 درب - انتخاب */}
            <ProfessionalFormGroup 
              label="کابین 2 درب"
              helpText="آیا کابین دارای 2 درب است؟"
            >
              <ProfessionalSelect
                options={[
                  { value: '', label: 'انتخاب کنید...' },
                  { value: 'yes', label: 'بله - دارای 2 درب' },
                  { value: 'no', label: 'خیر - تک درب' }
                ]}
                value={formData.hasTwoDoors || ''}
                onChange={(value) => {
                  updateFormData({ 
                    hasTwoDoors: value,
                    // اگر خیر را انتخاب کرد، تعداد را صفر کن
                    totalCabinDoors: value === 'yes' ? formData.totalCabinDoors : 0
                  });
                }}
                placeholder="انتخاب..."
              />
            </ProfessionalFormGroup>

            {/* کابین 2 درب - تعداد کل درب طبقات - فقط در صورت انتخاب بله */}
            {formData.hasTwoDoors === 'yes' && (
              <ProfessionalFormGroup 
                label="تعداد کل درب طبقات (کابین 2 درب) *"
                helpText="تعداد کل درب طبقات را برای کابین 2 درب وارد کنید"
                required
              >
                <ProfessionalNumberInput
                  value={formData.totalCabinDoors || ''}
                  onChange={(value) => updateFormData({ totalCabinDoors: parseInt(value) || 0 })}
                  min={0}
                  placeholder="تعداد کل درب طبقات"
                />
              </ProfessionalFormGroup>
            )}

            {/* نکته برای کابین تک درب */}
            {formData.hasTwoDoors === 'no' && (
              <div style={{ 
                gridColumn: '1 / -1',
                padding: '1rem', 
                background: '#e8f4fd', 
                borderRadius: '8px',
                border: '1px solid #667eea'
              }}>
                <strong style={{ color: '#667eea' }}>ℹ️ کابین تک درب:</strong>
                <p style={{ margin: '0.5rem 0 0 0', color: '#495057' }}>
                  شما کابین تک درب را انتخاب کرده‌اید. تعداد درب طبقات با تعداد توقف برابر خواهد بود.
                </p>
              </div>
            )}

            {/* فیلد محاسبه شده: ارتفاع میانگین طبقات */}
            <ProfessionalFormGroup 
              label="ارتفاع میانگین طبقات (متر)"
              helpText="محاسبه خودکار بر اساس نوع کاربری"
            >
              <ReadOnlyInput>
                <ProfessionalNumberInput
                  value={formData.floorHeight || ''}
                  disabled
                  readOnly
                  hideArrows={true}
                  min={0}
                  step={0.1}
                  placeholder="محاسبه خودکار"
                  unit="متر"
                  style={{ 
                    backgroundColor: '#f8f9fa', 
                    cursor: 'not-allowed',
                    opacity: 0.8,
                    MozAppearance: 'textfield'
                  }}
                />
              </ReadOnlyInput>
            </ProfessionalFormGroup>

            {/* فیلد محاسبه شده: طول چاله آسانسور */}
            <ProfessionalFormGroup 
              label="طول چاله آسانسور (متر)"
              helpText="محاسبه خودکار بر اساس تعداد توقف و ارتفاع طبقات"
            >
              <ReadOnlyInput>
                <ProfessionalNumberInput
                  value={formData.pitDepth || ''}
                  disabled
                  readOnly
                  hideArrows={true}
                  min={0}
                  step={0.1}
                  placeholder="محاسبه خودکار"
                  unit="متر"
                  style={{ 
                    backgroundColor: '#f8f9fa', 
                    cursor: 'not-allowed',
                    opacity: 0.8,
                    MozAppearance: 'textfield'
                  }}
                />
              </ReadOnlyInput>
            </ProfessionalFormGroup>
          </div>
        </ProfessionalCard>
      )}

      {/* ارتفاع طبقات - نمایش بر اساس تعداد طبقات انتخاب شده */}
      {formData.invoiceTypes && formData.invoiceTypes.length > 0 && formData.stops > 0 && (
        <ProfessionalCard 
          title="ارتفاع طبقات" 
          icon={<Icon name="building" size="large" />}
          elevation={2}
          style={{ marginTop: '2rem' }}
        >
          <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
            {Array.from({ length: parseInt(formData.stops) || 0 }, (_, index) => {
              const floorNumber = index + 1;
              return (
                <ProfessionalFormGroup 
                  key={floorNumber}
                  label={`ارتفاع طبقه ${new Intl.NumberFormat('fa-IR').format(floorNumber)}`}
                  helpText={`ارتفاع طبقه ${new Intl.NumberFormat('fa-IR').format(floorNumber)} به متر`}
                >
                  <ProfessionalNumberInput
                    value={formData[`floorHeight_${floorNumber}`] !== undefined ? formData[`floorHeight_${floorNumber}`] : ''}
                    onChange={(value) => {
                      // همیشه به number تبدیل کن و ذخیره کن
                      let numValue;
                      if (value === '' || value === null || value === undefined) {
                        numValue = 0;
                      } else if (typeof value === 'string') {
                        numValue = parseFloat(value);
                        if (isNaN(numValue)) {
                          numValue = 0;
                        }
                      } else {
                        numValue = Number(value);
                      }
                      
                      // فقط اگر مقدار واقعاً تغییر کرده باشد، به‌روز کن
                      const currentValue = formData[`floorHeight_${floorNumber}`] || 0;
                      if (Math.abs(currentValue - numValue) > 0.001) {
                        updateFormData({ [`floorHeight_${floorNumber}`]: numValue });
                      }
                    }}
                    min={0}
                    max={100}
                    step={0.1}
                    precision={1}
                    placeholder="ارتفاع (متر)"
                  />
                </ProfessionalFormGroup>
              );
            })}
          </div>
        </ProfessionalCard>
      )}
    </StepContainer>
  );
};

export default BasicInfoStep;

import React, { useEffect, useState } from 'react';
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
  overflow: visible;
  position: relative;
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

const EditButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 24px;
  margin: 1.5rem auto 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  font-family: 'Yekan Bakh', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
  }
  
  &:active {
    transform: translateY(0);
  }
  
  &:focus {
    outline: none;
    box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.2);
  }
`;

const CloseButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 20px;
  margin: 1.5rem auto 0;
  background: #6c757d;
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  font-family: 'Yekan Bakh', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  box-shadow: 0 2px 8px rgba(108, 117, 125, 0.3);
  
  &:hover {
    background: #5a6268;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(108, 117, 125, 0.4);
  }
  
  &:active {
    transform: translateY(0);
  }
  
  &:focus {
    outline: none;
    box-shadow: 0 0 0 4px rgba(108, 117, 125, 0.2);
  }
`;

const BasicInfoStep = ({ formData, updateFormData }) => {
  // State برای نمایش/عدم نمایش بخش ارتفاع طبقات
  const [showFloorHeights, setShowFloorHeights] = useState(false);

  // تنظیم مقدار پیش‌فرض ارتفاع میانگین طبقات به 3.6 (فقط یک بار در ابتدا)
  useEffect(() => {
    // اگر ارتفاع میانگین طبقات تنظیم نشده باشد، مقدار پیش‌فرض 3.6 را تنظیم کن
    if (!formData.floorHeight || formData.floorHeight === 0) {
      updateFormData({ floorHeight: 3.6 });
    }
  }, []);

  // محاسبه خودکار تعداد درب کابین بر اساس hasTwoDoors
  useEffect(() => {
    const cabinDoorsCount = formData.hasTwoDoors ? 2 : 1;
    if (formData.cabinDoorsCount !== cabinDoorsCount) {
      updateFormData({ cabinDoorsCount });
    }
  }, [formData.hasTwoDoors]);

  // محاسبه خودکار تعداد درب طبقات بر اساس hasTwoDoors
  useEffect(() => {
    let floorDoorsCount = 0;
    if (formData.hasTwoDoors) {
      // اگر کابین 2 درب باشد، تعداد درب طبقات برابر با تعداد توقف
      floorDoorsCount = parseInt(formData.stops) || 0;
    } else {
      // در غیر اینصورت برابر با تعداد طبقات
      floorDoorsCount = parseInt(formData.floors) || 0;
    }
    if (formData.floorDoorsCount !== floorDoorsCount) {
      updateFormData({ floorDoorsCount });
    }
  }, [formData.hasTwoDoors, formData.stops, formData.floors]);

  // تنظیم مقدار پیش‌فرض stops برابر floors (اگر stops صفر باشد)
  useEffect(() => {
    const floors = parseInt(formData.floors) || 0;
    const stops = parseInt(formData.stops) || 0;
    
    // اگر floors تنظیم شده و stops صفر است، stops را برابر floors قرار بده
    if (floors > 0 && stops === 0) {
      updateFormData({ stops: floors });
    }
  }, [formData.floors, formData.stops, updateFormData]);

  // پر کردن خودکار ارتفاع هر طبقه با مقدار پیش‌فرض (فقط برای فیلدهای خالی)
  useEffect(() => {
    const floors = parseInt(formData.floors) || 0;
    const defaultHeight = formData.floorHeight || 0;
    
    if (floors > 0 && defaultHeight > 0) {
      const updates = {};
      let shouldUpdate = false;
      
      // بررسی و تنظیم ارتفاع هر طبقه فقط اگر خالی است یا صفر است
      for (let i = 1; i <= floors; i++) {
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
  }, [formData.floors, formData.floorHeight, updateFormData]);

  // محاسبه طول چاله از طریق API فرمول‌ها انجام می‌شود
  // این محاسبه در ElevatorInquiryForm.js انجام می‌شود و نتیجه در formData.pitDepth ذخیره می‌شود

  // Validation rules for invoice types and building info
  const validationRules = {
    invoiceTypes: [
      createValidationRules.required('حداقل یک نوع درخواست باید انتخاب شود')
    ],
    floors: [
      createValidationRules.required('تعداد طبقات را انتخاب کنید')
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
          <div style={{ 
            display: 'grid', 
            gap: '1.5rem', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            position: 'relative',
            overflow: 'visible'
          }}>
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
                    { value: '11', label: '11 طبقه' },
                    { value: '12', label: '12 طبقه' },
                    { value: '13', label: '13 طبقه' },
                    { value: '14', label: '14 طبقه' },
                    { value: '15', label: '15 طبقه' },
                    { value: '16', label: '16 طبقه' },
                    { value: '17', label: '17 طبقه' },
                    { value: '18', label: '18 طبقه' },
                    { value: '19', label: '19 طبقه' },
                    { value: '20', label: '20 طبقه' }
                  ]}
                  value={formData.floors?.toString() || ''}
                  onChange={(value) => updateFormData({ floors: parseInt(value) || 0 })}
                  placeholder="انتخاب تعداد طبقات..."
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

            {/* کابین 2 درب - چک باکس */}
            <ProfessionalFormGroup 
              label="کابین 2 درب"
              helpText="آیا کابین دارای 2 درب است؟"
            >
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px',
                padding: '12px',
                border: '2px solid #e1e5e9',
                borderRadius: '12px',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                background: formData.hasTwoDoors ? '#f0f4ff' : 'white'
              }}
              onClick={() => {
                const newValue = !formData.hasTwoDoors;
                updateFormData({ 
                  hasTwoDoors: newValue,
                  // اگر تیک برداشته شد، تعداد توقف را صفر کن
                  totalCabinDoors: newValue ? formData.totalCabinDoors : 0
                });
              }}
              onMouseEnter={(e) => {
                if (!formData.hasTwoDoors) {
                  e.currentTarget.style.borderColor = '#667eea';
                }
              }}
              onMouseLeave={(e) => {
                if (!formData.hasTwoDoors) {
                  e.currentTarget.style.borderColor = '#e1e5e9';
                }
              }}
              >
                <input
                  type="checkbox"
                  checked={formData.hasTwoDoors || false}
                  onChange={(e) => {
                    const newValue = e.target.checked;
                    updateFormData({ 
                      hasTwoDoors: newValue,
                      totalCabinDoors: newValue ? formData.totalCabinDoors : 0
                    });
                  }}
                  style={{
                    width: '20px',
                    height: '20px',
                    cursor: 'pointer',
                    accentColor: '#667eea'
                  }}
                />
                <span style={{ 
                  color: formData.hasTwoDoors ? '#667eea' : '#495057',
                  fontWeight: formData.hasTwoDoors ? 600 : 500
                }}>
                  کابین دارای 2 درب است
                </span>
              </div>
            </ProfessionalFormGroup>

            {/* کابین 2 درب - تعداد توقف - فقط در صورت تیک خوردن */}
            {formData.hasTwoDoors && (
              <ProfessionalFormGroup 
                label="تعداد توقف *"
                helpText="تعداد توقف را برای کابین 2 درب وارد کنید"
                required
              >
                <ProfessionalNumberInput
                  value={formData.totalCabinDoors || ''}
                  onChange={(value) => updateFormData({ totalCabinDoors: parseInt(value) || 0 })}
                  min={1}
                  placeholder="تعداد توقف"
                />
              </ProfessionalFormGroup>
            )}

            {/* فیلد محاسبه شده: طول چاله آسانسور */}
            <ProfessionalFormGroup 
              label="طول چاله آسانسور (متر)"
              helpText={formData.manualPitDepth ? "ورود دستی طول چاله آسانسور" : "محاسبه خودکار بر اساس تعداد و ارتفاع طبقات (پیش‌فرض ارتفاع: 3.6 متر)"}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input
                    type="checkbox"
                    checked={formData.manualPitDepth || false}
                    onChange={(e) => {
                      updateFormData({ 
                        manualPitDepth: e.target.checked,
                        // اگر چک باکس برداشته شد، pitDepth را صفر کن تا دوباره محاسبه شود
                        pitDepth: e.target.checked ? formData.pitDepth : 0
                      });
                    }}
                    style={{
                      width: '20px',
                      height: '20px',
                      cursor: 'pointer',
                      accentColor: '#667eea'
                    }}
                  />
                  <span style={{ 
                    color: '#495057',
                    fontSize: '0.9rem',
                    fontWeight: 500
                  }}>
                    ورود دستی
                  </span>
                </div>
                {formData.manualPitDepth ? (
                  <ProfessionalNumberInput
                    value={formData.pitDepth || ''}
                    onChange={(value) => updateFormData({ pitDepth: parseFloat(value) || 0 })}
                    min={0}
                    step={0.1}
                    precision={1}
                    placeholder="طول چاله (متر)"
                    unit="متر"
                    style={{ flex: 1 }}
                  />
                ) : (
                  <ReadOnlyInput style={{ flex: 1 }}>
                    <ProfessionalNumberInput
                      value={formData.pitDepth ? Number(formData.pitDepth).toFixed(1) : ''}
                      disabled
                      readOnly
                      hideArrows={true}
                      min={0}
                      step={0.1}
                      precision={1}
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
                )}
              </div>
              {!formData.manualPitDepth && (
                <div style={{ 
                  marginTop: '8px', 
                  fontSize: '0.85rem', 
                  color: '#6c757d',
                  fontStyle: 'italic'
                }}>
                  مقدار پیش‌فرض ارتفاع میانگین طبقات: 3.6 متر
                </div>
              )}
            </ProfessionalFormGroup>

            {/* دکمه ویرایش ارتفاع طبقات */}
            {formData.floors > 0 && !showFloorHeights && (
              <div style={{ 
                gridColumn: '1 / -1',
                display: 'flex', 
                justifyContent: 'center', 
                marginTop: '1rem'
              }}>
                <EditButton onClick={() => setShowFloorHeights(true)}>
                  <Icon name="settings" size="small" />
                  ویرایش ارتفاع طبقات
                </EditButton>
              </div>
            )}
          </div>
        </ProfessionalCard>
      )}

      {/* دکمه ویرایش برای نمایش بخش ارتفاع طبقات - نسخه پشتیبان */}
      {formData.invoiceTypes && formData.invoiceTypes.length > 0 && formData.floors > 0 && !showFloorHeights && (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1.5rem' }}>
          <EditButton onClick={() => setShowFloorHeights(true)}>
            <Icon name="settings" size="small" />
            ویرایش ارتفاع طبقات
          </EditButton>
        </div>
      )}

      {/* ارتفاع طبقات - نمایش بر اساس تعداد طبقات انتخاب شده */}
      {formData.invoiceTypes && formData.invoiceTypes.length > 0 && formData.floors > 0 && showFloorHeights && (
        <>
          <ProfessionalCard 
            title="ارتفاع طبقات" 
            icon={<Icon name="building" size="large" />}
            elevation={2}
            style={{ marginTop: '2rem' }}
          >
            <div style={{ 
              display: 'grid', 
              gap: '1.5rem', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              position: 'relative',
              overflow: 'visible',
              zIndex: 1
            }}>
              {Array.from({ length: parseInt(formData.floors) || 0 }, (_, index) => {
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
          
          {/* دکمه بستن برای مخفی کردن بخش ارتفاع طبقات */}
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1.5rem' }}>
            <CloseButton onClick={() => setShowFloorHeights(false)}>
              <Icon name="chevronLeft" size="small" />
              بستن بخش ارتفاع طبقات
            </CloseButton>
          </div>
        </>
      )}
    </StepContainer>
  );
};

export default BasicInfoStep;

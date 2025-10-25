// Step validation utilities
export const validateStep = (stepId, formData) => {
  const errors = [];
  const warnings = [];

  switch (stepId) {
    case 0: // Register Step - Already validated in RegisterStep component
      // نیازی به validation نیست چون RegisterStep خودش validation می‌کند
      break;

    case 1: // Invoice Type Selection & Building Info Step
      if (!formData.invoiceTypes || formData.invoiceTypes.length === 0) {
        errors.push('حداقل یک نوع درخواست باید انتخاب شود');
      }
      // Building info validation (required when invoice types are selected)
      if (formData.invoiceTypes && formData.invoiceTypes.length > 0) {
        if (!formData.buildingType) {
          errors.push('نوع کاربری ساختمان الزامی است');
        }
        if (!formData.floors || formData.floors <= 0) {
          errors.push('تعداد طبقات الزامی است و باید بیشتر از صفر باشد');
        }
        if (!formData.stops || formData.stops <= 0) {
          errors.push('تعداد توقف الزامی است و باید بیشتر از صفر باشد');
        }
        if (!formData.capacity || formData.capacity <= 0) {
          errors.push('ظرفیت آسانسور الزامی است و باید بیشتر از صفر باشد');
        }
      }
      break;

    case 2: // Door & Rail Step
      if (formData.invoiceTypes && formData.invoiceTypes.includes('door_rail')) {
        // Check doorType (single string, not array)
        if (!formData.doorType) {
          errors.push('نوع درب الزامی است');
        }
        
        // Rail validation
        if (!formData.railModel) {
          errors.push('مدل ریل الزامی است');
        }
        if (!formData.railType) {
          errors.push('نوع ریل الزامی است');
        }
        if (!formData.railCountry) {
          errors.push('کشور سازنده ریل الزامی است');
        }
        
        // Check door-specific fields based on door type
        if (formData.doorType === 'auto') {
          if (!formData.doorAutoSize) {
            errors.push('ابعاد درب اتومات الزامی است');
          }
          if (!formData.doorAutoModel) {
            errors.push('مدل درب اتومات الزامی است');
          }
          if (!formData.doorAutoBrand) {
            errors.push('شرکت سازنده درب اتومات الزامی است');
          }
        } else if (formData.doorType === 'semi') {
          if (!formData.doorSemiSize) {
            errors.push('ابعاد درب نیمه اتومات الزامی است');
          }
          if (!formData.doorSemiModel) {
            errors.push('مدل درب نیمه اتومات الزامی است');
          }
          if (!formData.doorSemiBrand) {
            errors.push('شرکت سازنده درب نیمه اتومات الزامی است');
          }
        }
      }
      break;

    case 3: // Accessories Step
      if (formData.invoiceTypes && formData.invoiceTypes.includes('door_rail')) {
        // Check if at least one accessory is selected or quantity > 0
        const hasAccessories = Object.keys(formData).some(key => 
          key.includes('accessory') && formData[key] > 0
        );
        if (!hasAccessories) {
          warnings.push('هیچ متعلقاتی انتخاب نشده است');
        }
      }
      break;

    case 4: // Mechanical Work Step
      if (formData.invoiceTypes && formData.invoiceTypes.includes('mechanical')) {
        if (!formData.mechanicalCategory) {
          errors.push('دسته‌بندی مکانیک کاری الزامی است');
        }
        if (!formData.mechanicalBrand) {
          errors.push('برند مکانیک کاری الزامی است');
        }
        if (!formData.speed || formData.speed <= 0) {
          errors.push('سرعت به صورت خودکار تنظیم می‌شود. لطفاً برند را انتخاب کنید');
        }
      }
      break;

    case 5: // Installation Step
      if (formData.invoiceTypes && formData.invoiceTypes.includes('installation')) {
        if (!formData.installationType) {
          errors.push('نوع نصب الزامی است');
        }
        // installationPhase is only required for non-maintenance types
        if (formData.installationType !== 'maintenance' && !formData.installationPhase) {
          errors.push('فاز نصب الزامی است');
        }
      }
      break;

    default:
      break;
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
};

export const getStepValidationMessage = (stepId, validation) => {
  if (validation.isValid) {
    return {
      type: 'success',
      title: 'مرحله تکمیل شده',
      message: 'تمام اطلاعات مورد نیاز وارد شده است. می‌توانید به مرحله بعد بروید.'
    };
  }

  if (validation.errors.length > 0) {
    return {
      type: 'error',
      title: 'اطلاعات ناقص',
      message: 'لطفاً موارد زیر را تکمیل کنید:',
      details: validation.errors
    };
  }

  if (validation.warnings.length > 0) {
    return {
      type: 'warning',
      title: 'توجه',
      message: 'برخی موارد نیاز به بررسی دارند:',
      details: validation.warnings
    };
  }

  return null;
};

export const canProceedToNextStep = (currentStep, formData) => {
  const validation = validateStep(currentStep, formData);
  return validation.isValid;
};

import { useState, useCallback } from 'react';

export const useFormValidation = (initialValues = {}) => {
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const validateField = useCallback((name, value, rules) => {
    const fieldErrors = [];

    if (rules.required && (!value || value === '')) {
      fieldErrors.push('این فیلد الزامی است');
    }

    if (rules.minLength && value && value.length < rules.minLength) {
      fieldErrors.push(`حداقل ${rules.minLength} کاراکتر وارد کنید`);
    }

    if (rules.maxLength && value && value.length > rules.maxLength) {
      fieldErrors.push(`حداکثر ${rules.maxLength} کاراکتر وارد کنید`);
    }

    if (rules.pattern && value && !rules.pattern.test(value)) {
      fieldErrors.push('فرمت وارد شده صحیح نیست');
    }

    if (rules.min && value && parseFloat(value) < rules.min) {
      fieldErrors.push(`حداقل مقدار ${rules.min} است`);
    }

    if (rules.max && value && parseFloat(value) > rules.max) {
      fieldErrors.push(`حداکثر مقدار ${rules.max} است`);
    }

    return fieldErrors;
  }, []);

  const validateForm = useCallback((values, validationRules) => {
    const newErrors = {};
    let isValid = true;

    Object.keys(validationRules).forEach(field => {
      const fieldErrors = validateField(field, values[field], validationRules[field]);
      if (fieldErrors.length > 0) {
        newErrors[field] = fieldErrors;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  }, [validateField]);

  const handleBlur = useCallback((name) => {
    setTouched(prev => ({ ...prev, [name]: true }));
  }, []);

  const handleChange = useCallback((name, value, validationRules) => {
    if (touched[name] && validationRules) {
      const fieldErrors = validateField(name, value, validationRules);
      setErrors(prev => ({
        ...prev,
        [name]: fieldErrors.length > 0 ? fieldErrors : undefined
      }));
    }
  }, [touched, validateField]);

  const resetValidation = useCallback(() => {
    setErrors({});
    setTouched({});
  }, []);

  const hasError = useCallback((field) => {
    return touched[field] && errors[field] && errors[field].length > 0;
  }, [touched, errors]);

  const getError = useCallback((field) => {
    return hasError(field) ? errors[field][0] : null;
  }, [hasError, errors]);

  return {
    errors,
    touched,
    validateForm,
    validateField,
    handleBlur,
    handleChange,
    resetValidation,
    hasError,
    getError
  };
};

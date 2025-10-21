import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import axios from 'axios';
import { 
  ProfessionalCard, 
  ProfessionalFormGroup, 
  ProfessionalSelect, 
  ProfessionalValidator,
  createValidationRules,
  Icon 
} from '../ui';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5522';

const StepContainer = styled.div`
  max-width: 1000px;
  margin: 0 auto;
  padding: 1rem;
  overflow: visible;
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-bottom: 1.5rem;
  overflow: visible;
`;

const CheckboxContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1rem;
`;

const CheckboxItem = styled.label`
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 0.5rem 1rem;
  border: 2px solid ${props => props.checked ? '#28a745' : '#e1e5e9'};
  border-radius: 8px;
  background: ${props => props.checked ? '#f8fff8' : 'white'};
  transition: all 0.3s ease;
  white-space: nowrap;
  min-width: fit-content;
  
  &:hover {
    border-color: #28a745;
  }
`;

const CheckboxInput = styled.input`
  margin-left: 0.5rem;
  transform: scale(1.2);
`;

const PriceInput = styled.input`
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-family: 'Yekan Bakh', sans-serif;
  font-size: 0.95rem;
  background: #f8f9fa;
  color: #495057;
  cursor: not-allowed;
  text-align: right;
  direction: rtl;
  
  &:focus {
    outline: none;
  }
`;

const DoorRailStepNew = ({ formData, updateFormData }) => {
  const [doorType, setDoorType] = useState(formData.doorType || '');
  const [rails, setRails] = useState([]);
  const [availableTypes, setAvailableTypes] = useState([]);
  const [availableCountries, setAvailableCountries] = useState([]);
  const [selectedRail, setSelectedRail] = useState(null);
  
  // Door data from category
  const [doors, setDoors] = useState([]);
  const [availableDoorModels, setAvailableDoorModels] = useState([]);
  const [availableDoorCompanies, setAvailableDoorCompanies] = useState([]);
  const [selectedDoor, setSelectedDoor] = useState(null);

  // Fetch rails from category API (by displaySection = rails)
  useEffect(() => {
    const fetchRails = async () => {
      try {
        // First, get the category that has displaySection = 'rails'
        const categoryResponse = await axios.get(`${API_BASE_URL}/api/categories/by-section/rails`);
        if (!categoryResponse.data || !categoryResponse.data.id) {
          console.warn('No category found with displaySection = rails');
          return;
        }
        
        // Then fetch rows from that category
        const response = await axios.get(`${API_BASE_URL}/api/categories/${categoryResponse.data.id}/rows`);
        if (response.data) {
          // Convert category rows to rails format
          const railsData = response.data.map(row => {
            console.log('Raw rail row data:', row.data); // Debug: show all field names
            console.log('Available keys:', Object.keys(row.data)); // Debug: show field names
            
            // Get country field (it's a single country per row, not multiple)
            const country = row.data['کشور'] || 
                           row.data['کشورها'] || 
                           row.data['countries'] || 
                           row.data['country'] || 
                           row.data['کشورسازنده'] ||
                           row.data['کشور سازنده'] ||
                           '';
            
            // Parse price - could be number or string
            const priceValue = row.data['قیمت (ریال)'] || 
                              row.data['قیمت به ازای متر'] || 
                              row.data['قیمت'] || 
                              row.data['pricePerMeter'] || 
                              row.data['price'] || 
                              0;
            const parsedPrice = typeof priceValue === 'string' ? parseFloat(priceValue) || 0 : priceValue;
            
            console.log('Price value:', priceValue, 'Parsed price:', parsedPrice); // Debug
            
            // Get currency - if "قیمت (ریال)" field exists, use ریال as currency
            let currencyValue = 'ریال'; // Default
            if (row.data['واحد پول']) {
              currencyValue = row.data['واحد پول'];
            } else if (row.data['currency']) {
              currencyValue = row.data['currency'];
            } else if (row.data['قیمت (ریال)']) {
              currencyValue = 'ریال'; // If price field has (ریال) in name, use ریال
            }
            
            console.log('Currency value:', currencyValue, 'Unit:', row.data['واحد']); // Debug
            
            return {
              id: row.id,
              model: row.data['مدل'] || row.data['model'] || '',
              type: row.data['نوع'] || row.data['type'] || '',
              countries: country ? [country] : [], // Single country as array
              weightPerMeter: row.data['وزن به ازای متر'] || row.data['weightPerMeter'] || 0,
              heightMm: row.data['ارتفاع'] || row.data['heightMm'] || 0,
              widthMm: row.data['عرض'] || row.data['widthMm'] || 0,
              pricePerMeter: parsedPrice,
              currency: currencyValue,
              stock: row.data['موجودی'] || row.data['stock'] || 0,
              unit: row.data['واحد'] || '', // Unit of measurement (جفت, عدد, etc.)
            };
          });
          console.log('Loaded rails:', railsData); // Debug log
          setRails(railsData);
        }
      } catch (error) {
        console.error('Error fetching rails:', error);
      }
    };
    
    fetchRails();
  }, []);

  // Fetch doors from category API (by displaySection = doors)
  useEffect(() => {
    const fetchDoors = async () => {
      try {
        // First, get the category that has displaySection = 'doors'
        const categoryResponse = await axios.get(`${API_BASE_URL}/api/categories/by-section/doors`);
        if (!categoryResponse.data || !categoryResponse.data.id) {
          console.warn('No category found with displaySection = doors');
          return;
        }
        
        // Then fetch rows from that category
        const response = await axios.get(`${API_BASE_URL}/api/categories/${categoryResponse.data.id}/rows`);
        if (response.data) {
          // Convert category rows to doors format
          const doorsData = response.data.map(row => {
            console.log('Raw door row data:', row.data); // Debug: show all field names
            
            // Parse price - could be number or string
            const priceValue = row.data['قیمت (ریال)'] || 
                              row.data['قیمت'] || 
                              row.data['price'] || 
                              0;
            const parsedPrice = typeof priceValue === 'string' ? parseFloat(priceValue) || 0 : priceValue;
            
            console.log('Door price value:', priceValue, 'Parsed price:', parsedPrice); // Debug
            
            // Get currency - if "قیمت (ریال)" field exists, use ریال as currency
            let currencyValue = 'ریال'; // Default
            if (row.data['واحد پول']) {
              currencyValue = row.data['واحد پول'];
            } else if (row.data['currency']) {
              currencyValue = row.data['currency'];
            } else if (row.data['قیمت (ریال)']) {
              currencyValue = 'ریال'; // If price field has (ریال) in name, use ریال
            }
            
            console.log('Door currency value:', currencyValue, 'Unit:', row.data['واحد']); // Debug
            
            return {
              id: row.id,
              dimensions: row.data['ابعاد'] || row.data['dimensions'] || row.data['سایز'] || '',
              model: row.data['مدل'] || row.data['model'] || '',
              company: row.data['شرکت'] || row.data['company'] || row.data['برند'] || '',
              type: row.data['نوع'] || row.data['type'] || '', // auto or semi
              price: parsedPrice,
              currency: currencyValue,
              unit: row.data['واحد'] || '', // Unit of measurement
            };
          });
          console.log('Loaded doors:', doorsData); // Debug log
          setDoors(doorsData);
        }
      } catch (error) {
        console.error('Error fetching doors:', error);
      }
    };
    
    fetchDoors();
  }, []);

  // Update available types when rail model changes
  useEffect(() => {
    if (formData.railModel && rails.length > 0) {
      // Find all rails with this model
      const railsWithModel = rails.filter(r => r.model === formData.railModel);
      console.log('Rails with model', formData.railModel, ':', railsWithModel); // Debug log
      
      if (railsWithModel.length > 0) {
        // Get unique types
        const types = [...new Set(railsWithModel.map(r => r.type))].filter(Boolean);
        console.log('Available types:', types); // Debug log
        setAvailableTypes(types);
      } else {
        setAvailableTypes([]);
      }
    } else {
      setAvailableTypes([]);
      setAvailableCountries([]);
      setSelectedRail(null);
    }
  }, [formData.railModel, rails]);

  // Update available countries when rail type changes
  useEffect(() => {
    if (formData.railModel && formData.railType && rails.length > 0) {
      // Find all rails with this model and type
      const railsWithModelAndType = rails.filter(
        r => r.model === formData.railModel && r.type === formData.railType
      );
      console.log('Rails with model & type:', railsWithModelAndType); // Debug log
      
      if (railsWithModelAndType.length > 0) {
        // Get unique countries from all matching rails
        const allCountries = railsWithModelAndType.map(r => r.countries).flat();
        const countries = [...new Set(allCountries)].filter(Boolean);
        console.log('All countries from rails:', allCountries); // Debug log
        console.log('Unique countries:', countries); // Debug log
        setAvailableCountries(countries);
        
        if (railsWithModelAndType.length === 1) {
          setSelectedRail(railsWithModelAndType[0]);
        }
      } else {
        setAvailableCountries([]);
      }
    } else {
      setAvailableCountries([]);
    }
  }, [formData.railModel, formData.railType, rails]);

  // Update rail price when country is selected
  useEffect(() => {
    if (formData.railModel && formData.railType && formData.railCountry && rails.length > 0) {
      // Find the exact rail with this model, type, and country
      const matchedRail = rails.find(
        r => r.model === formData.railModel && 
             r.type === formData.railType && 
             r.countries.includes(formData.railCountry)
      );
      
      if (matchedRail) {
        console.log('Matched rail with price:', matchedRail);
        setSelectedRail(matchedRail);
        const newPriceFormatted = `${matchedRail.pricePerMeter.toLocaleString('fa-IR')} ${matchedRail.currency}`;
        // Only update if price has changed
        if (formData.railPriceFormatted !== newPriceFormatted) {
          updateFormData({ 
            railPrice: matchedRail.pricePerMeter,
            railCurrency: matchedRail.currency,
            railPriceFormatted: newPriceFormatted
          });
        }
      }
    } else if (formData.railPrice !== null) {
      // Clear price if selection is incomplete and price was set
      updateFormData({ 
        railPrice: null,
        railCurrency: null,
        railPriceFormatted: null
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.railModel, formData.railType, formData.railCountry, rails]);

  // Update available door models and companies when door size (auto) changes
  useEffect(() => {
    if (formData.doorAutoSize && doors.length > 0) {
      const doorsWithSize = doors.filter(d => d.dimensions === formData.doorAutoSize);
      console.log('Doors with size', formData.doorAutoSize, ':', doorsWithSize);
      
      if (doorsWithSize.length > 0) {
        const models = [...new Set(doorsWithSize.map(d => d.model))].filter(Boolean);
        const companies = [...new Set(doorsWithSize.map(d => d.company))].filter(Boolean);
        console.log('Available door models:', models);
        console.log('Available door companies:', companies);
        setAvailableDoorModels(models);
        setAvailableDoorCompanies(companies);
      } else {
        setAvailableDoorModels([]);
        setAvailableDoorCompanies([]);
      }
    } else {
      setAvailableDoorModels([]);
      setAvailableDoorCompanies([]);
    }
  }, [formData.doorAutoSize, doors]);

  // Update available door models and companies when door size (semi) changes
  useEffect(() => {
    if (formData.doorSemiSize && doors.length > 0) {
      const doorsWithSize = doors.filter(d => d.dimensions === formData.doorSemiSize);
      console.log('Semi doors with size', formData.doorSemiSize, ':', doorsWithSize);
      
      if (doorsWithSize.length > 0) {
        const models = [...new Set(doorsWithSize.map(d => d.model))].filter(Boolean);
        const companies = [...new Set(doorsWithSize.map(d => d.company))].filter(Boolean);
        setAvailableDoorModels(models);
        setAvailableDoorCompanies(companies);
      } else {
        setAvailableDoorModels([]);
        setAvailableDoorCompanies([]);
      }
    } else {
      setAvailableDoorModels([]);
      setAvailableDoorCompanies([]);
    }
  }, [formData.doorSemiSize, doors]);

  // Update door price when auto door model and brand are selected
  useEffect(() => {
    if (formData.doorAutoSize && formData.doorAutoModel && formData.doorAutoBrand && doors.length > 0) {
      // Find the exact door with this size, model, and company
      const matchedDoor = doors.find(
        d => d.dimensions === formData.doorAutoSize && 
             d.model === formData.doorAutoModel && 
             d.company === formData.doorAutoBrand
      );
      
      if (matchedDoor) {
        console.log('Matched auto door with price:', matchedDoor);
        setSelectedDoor(matchedDoor);
        const newPriceFormatted = `${matchedDoor.price.toLocaleString('fa-IR')} ${matchedDoor.currency}`;
        // Only update if price has changed
        if (formData.doorAutoPriceFormatted !== newPriceFormatted) {
          updateFormData({ 
            doorAutoPrice: matchedDoor.price,
            doorAutoCurrency: matchedDoor.currency,
            doorAutoPriceFormatted: newPriceFormatted
          });
        }
      }
    } else if (formData.doorAutoPrice !== null) {
      // Clear price if selection is incomplete and price was set
      updateFormData({ 
        doorAutoPrice: null,
        doorAutoCurrency: null,
        doorAutoPriceFormatted: null
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.doorAutoSize, formData.doorAutoModel, formData.doorAutoBrand, doors]);

  // Update door price when semi door model and brand are selected
  useEffect(() => {
    if (formData.doorSemiSize && formData.doorSemiModel && formData.doorSemiBrand && doors.length > 0) {
      // Find the exact door with this size, model, and company
      const matchedDoor = doors.find(
        d => d.dimensions === formData.doorSemiSize && 
             d.model === formData.doorSemiModel && 
             d.company === formData.doorSemiBrand
      );
      
      if (matchedDoor) {
        console.log('Matched semi door with price:', matchedDoor);
        const newPriceFormatted = `${matchedDoor.price.toLocaleString('fa-IR')} ${matchedDoor.currency}`;
        // Only update if price has changed
        if (formData.doorSemiPriceFormatted !== newPriceFormatted) {
          updateFormData({ 
            doorSemiPrice: matchedDoor.price,
            doorSemiCurrency: matchedDoor.currency,
            doorSemiPriceFormatted: newPriceFormatted
          });
        }
      }
    } else if (formData.doorSemiPrice !== null) {
      // Clear price if selection is incomplete and price was set
      updateFormData({ 
        doorSemiPrice: null,
        doorSemiCurrency: null,
        doorSemiPriceFormatted: null
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.doorSemiSize, formData.doorSemiModel, formData.doorSemiBrand, doors]);

  // Validation rules
  const validationRules = {
    doorType: [
      createValidationRules.required('یک نوع درب طبقه باید انتخاب شود')
    ],
    railModel: [
      createValidationRules.required('مدل ریل الزامی است')
    ],
    railCountry: [
      createValidationRules.required('کشور سازنده ریل الزامی است')
    ],
    railType: [
      createValidationRules.required('نوع ریل الزامی است')
    ],
    doorAutoSize: [
      createValidationRules.required('سایز درب طبقه الزامی است')
    ],
    doorAutoModel: [
      createValidationRules.required('مدل درب طبقه الزامی است')
    ],
    doorAutoBrand: [
      createValidationRules.required('شرکت سازنده درب طبقه الزامی است')
    ],
    doorSemiSize: [
      createValidationRules.required('سایز درب طبقه الزامی است')
    ],
    doorSemiModel: [
      createValidationRules.required('مدل درب طبقه الزامی است')
    ],
    doorSemiBrand: [
      createValidationRules.required('شرکت سازنده درب طبقه الزامی است')
    ]
  };

  const handleInputChange = (field, value) => {
    // If changing rail model, reset type and country
    if (field === 'railModel') {
      updateFormData({ [field]: value, railType: '', railCountry: '' });
    } 
    // If changing rail type, reset country
    else if (field === 'railType') {
      updateFormData({ [field]: value, railCountry: '' });
    }
    // If changing door auto size, reset model and brand
    else if (field === 'doorAutoSize') {
      updateFormData({ [field]: value, doorAutoModel: '', doorAutoBrand: '' });
    }
    // If changing door semi size, reset model and brand
    else if (field === 'doorSemiSize') {
      updateFormData({ [field]: value, doorSemiModel: '', doorSemiBrand: '' });
    }
    else {
      updateFormData({ [field]: value });
    }
  };

  const handleDoorTypeChange = (type) => {
    setDoorType(type);
    updateFormData({ doorType: type });
  };

  // Get unique rail models
  const railModels = [...new Set(rails.map(r => r.model))].filter(Boolean).sort();

  // Get unique door dimensions
  const doorDimensions = [...new Set(doors.map(d => d.dimensions))].filter(Boolean).sort();

  const doorAutoDirections = [
    'چپ به راست',
    'راست به چپ',
    'دو طرفه'
  ];

  const doorAutoLeaves = [
    '1',
    '2',
    '3'
  ];

  return (
    <StepContainer>
      <ProfessionalCard 
        title="انتخاب نوع درب طبقه" 
        icon={<Icon name="door" size="large" />}
        elevation={2}
        subtitle="نوع یا انواع درب طبقه مورد نیاز را انتخاب کنید"
      >
        <ProfessionalValidator 
          rules={validationRules.doorType}
          value={doorType}
        >
        <CheckboxContainer>
          <CheckboxItem checked={doorType === 'auto'}>
            <CheckboxInput
              type="radio"
              checked={doorType === 'auto'}
              onChange={() => handleDoorTypeChange('auto')}
            />
            درب طبقه اتومات
          </CheckboxItem>
          <CheckboxItem checked={doorType === 'semi'}>
            <CheckboxInput
              type="radio"
              checked={doorType === 'semi'}
              onChange={() => handleDoorTypeChange('semi')}
            />
            درب طبقه نیمه اتومات
          </CheckboxItem>
        </CheckboxContainer>
        </ProfessionalValidator>
      </ProfessionalCard>

      <ProfessionalCard 
        title="مشخصات ریل" 
        icon={<Icon name="ruler" size="large" />}
        elevation={2}
        subtitle="مشخصات فنی ریل آسانسور"
      >
        <FormGrid>
          <ProfessionalValidator 
            rules={validationRules.railModel}
            value={formData.railModel}
          >
            <ProfessionalFormGroup 
              label="مدل ریل" 
              required
              helpText="مدل ریل مورد نیاز را انتخاب کنید"
            >
              <ProfessionalSelect
                value={formData.railModel || ''}
                onChange={(value) => handleInputChange('railModel', value)}
                placeholder="انتخاب کنید"
                options={railModels.map(model => ({ value: model, label: model }))}
              />
            </ProfessionalFormGroup>
          </ProfessionalValidator>

          <ProfessionalValidator 
            rules={validationRules.railType}
            value={formData.railType}
          >
            <ProfessionalFormGroup 
              label="نوع ریل" 
              required
              helpText="نوع ریل را انتخاب کنید"
            >
              <ProfessionalSelect
                value={formData.railType || ''}
                onChange={(value) => handleInputChange('railType', value)}
                placeholder={availableTypes.length > 0 ? "انتخاب کنید" : "ابتدا مدل ریل را انتخاب کنید"}
                options={availableTypes.map(type => ({ value: type, label: type }))}
                disabled={!formData.railModel || availableTypes.length === 0}
              />
            </ProfessionalFormGroup>
          </ProfessionalValidator>

          <ProfessionalValidator 
            rules={validationRules.railCountry}
            value={formData.railCountry}
          >
            <ProfessionalFormGroup 
              label="کشور سازنده" 
              required
              helpText="کشور سازنده ریل را انتخاب کنید"
            >
              <ProfessionalSelect
                value={formData.railCountry || ''}
                onChange={(value) => handleInputChange('railCountry', value)}
                placeholder={availableCountries.length > 0 ? "انتخاب کنید" : "ابتدا مدل و نوع ریل را انتخاب کنید"}
                options={availableCountries.map(country => ({ value: country, label: country }))}
                disabled={!formData.railType || availableCountries.length === 0}
              />
            </ProfessionalFormGroup>
          </ProfessionalValidator>

          <ProfessionalFormGroup 
            label="قیمت ریل (به ازای متر)" 
            helpText="قیمت به صورت خودکار بر اساس انتخاب شما محاسبه می‌شود"
          >
            <PriceInput
              type="text"
              value={formData.railPriceFormatted || 'قیمت پس از انتخاب ریل نمایش داده می‌شود'}
              disabled
              readOnly
            />
          </ProfessionalFormGroup>
        </FormGrid>
      </ProfessionalCard>

      {doorType === 'auto' && (
        <ProfessionalCard 
          title="مشخصات درب طبقه اتومات" 
          icon={<Icon name="settings" size="large" />}
          elevation={2}
          subtitle="تنظیمات فنی درب طبقه اتومات"
        >
          <FormGrid>
            <ProfessionalValidator 
              rules={validationRules.doorAutoSize}
              value={formData.doorAutoSize}
            >
              <ProfessionalFormGroup 
                label="ابعاد درب طبقه" 
                required
                helpText="ابعاد درب طبقه را انتخاب کنید"
              >
                <ProfessionalSelect
                  value={formData.doorAutoSize || ''}
                  onChange={(value) => handleInputChange('doorAutoSize', value)}
                  placeholder="انتخاب کنید"
                  options={doorDimensions.map(dim => ({ value: dim, label: dim }))}
                />
              </ProfessionalFormGroup>
            </ProfessionalValidator>

            <ProfessionalValidator 
              rules={validationRules.doorAutoModel}
              value={formData.doorAutoModel}
            >
              <ProfessionalFormGroup 
                label="مدل درب طبقه" 
                required
                helpText="مدل درب طبقه (بر اساس ابعاد)"
              >
                <ProfessionalSelect
                  value={formData.doorAutoModel || ''}
                  onChange={(value) => handleInputChange('doorAutoModel', value)}
                  placeholder={availableDoorModels.length > 0 ? "انتخاب کنید" : "ابتدا ابعاد را انتخاب کنید"}
                  options={availableDoorModels.map(model => ({ value: model, label: model }))}
                  disabled={!formData.doorAutoSize || availableDoorModels.length === 0}
                />
              </ProfessionalFormGroup>
            </ProfessionalValidator>

            <ProfessionalValidator 
              rules={validationRules.doorAutoBrand}
              value={formData.doorAutoBrand}
            >
              <ProfessionalFormGroup 
                label="شرکت سازنده" 
                required
                helpText="شرکت سازنده درب طبقه (بر اساس ابعاد)"
              >
                <ProfessionalSelect
                  value={formData.doorAutoBrand || ''}
                  onChange={(value) => handleInputChange('doorAutoBrand', value)}
                  placeholder={availableDoorCompanies.length > 0 ? "انتخاب کنید" : "ابتدا ابعاد را انتخاب کنید"}
                  options={availableDoorCompanies.map(company => ({ value: company, label: company }))}
                  disabled={!formData.doorAutoSize || availableDoorCompanies.length === 0}
                />
              </ProfessionalFormGroup>
            </ProfessionalValidator>

            <ProfessionalFormGroup 
              label="قیمت درب طبقه" 
              helpText="قیمت به صورت خودکار بر اساس انتخاب شما محاسبه می‌شود"
            >
              <PriceInput
                type="text"
                value={formData.doorAutoPriceFormatted || 'قیمت پس از انتخاب درب نمایش داده می‌شود'}
                disabled
                readOnly
              />
            </ProfessionalFormGroup>

            <ProfessionalFormGroup 
              label="جهت درب طبقه" 
                required
              helpText="جهت باز شدن درب طبقه"
            >
              <ProfessionalSelect
                value={formData.doorAutoDirection || ''}
                onChange={(value) => handleInputChange('doorAutoDirection', value)}
                placeholder="انتخاب کنید"
                options={doorAutoDirections.map(direction => ({ value: direction, label: direction }))}
              />
            </ProfessionalFormGroup>

            <ProfessionalFormGroup 
              label="تعداد لت درب طبقه" 
                required
              helpText="تعداد لت درب طبقه"
            >
              <ProfessionalSelect
                value={formData.doorAutoLeaves || ''}
                onChange={(value) => handleInputChange('doorAutoLeaves', value)}
                placeholder="انتخاب کنید"
                options={doorAutoLeaves.map(leaves => ({ value: leaves, label: `${leaves} لت` }))}
              />
            </ProfessionalFormGroup>
          </FormGrid>
        </ProfessionalCard>
      )}

      {doorType === 'semi' && (
        <ProfessionalCard 
          title="مشخصات درب طبقه نیمه اتومات" 
          icon={<Icon name="gear" size="large" />}
          elevation={2}
          subtitle="تنظیمات فنی درب طبقه نیمه اتومات"
        >
          <FormGrid>
            <ProfessionalValidator 
              rules={validationRules.doorSemiSize}
              value={formData.doorSemiSize}
            >
              <ProfessionalFormGroup 
                label="ابعاد درب طبقه" 
                required
                helpText="ابعاد درب طبقه را انتخاب کنید"
              >
                <ProfessionalSelect
                  value={formData.doorSemiSize || ''}
                  onChange={(value) => handleInputChange('doorSemiSize', value)}
                  placeholder="انتخاب کنید"
                  options={doorDimensions.map(dim => ({ value: dim, label: dim }))}
                />
              </ProfessionalFormGroup>
            </ProfessionalValidator>

            <ProfessionalValidator 
              rules={validationRules.doorSemiModel}
              value={formData.doorSemiModel}
            >
              <ProfessionalFormGroup 
                label="مدل درب طبقه" 
                required
                helpText="مدل درب طبقه (بر اساس ابعاد)"
              >
                <ProfessionalSelect
                  value={formData.doorSemiModel || ''}
                  onChange={(value) => handleInputChange('doorSemiModel', value)}
                  placeholder={availableDoorModels.length > 0 ? "انتخاب کنید" : "ابتدا ابعاد را انتخاب کنید"}
                  options={availableDoorModels.map(model => ({ value: model, label: model }))}
                  disabled={!formData.doorSemiSize || availableDoorModels.length === 0}
                />
              </ProfessionalFormGroup>
            </ProfessionalValidator>

            <ProfessionalValidator 
              rules={validationRules.doorSemiBrand}
              value={formData.doorSemiBrand}
            >
              <ProfessionalFormGroup 
                label="شرکت سازنده" 
                required
                helpText="شرکت سازنده درب طبقه (بر اساس ابعاد)"
              >
                <ProfessionalSelect
                  value={formData.doorSemiBrand || ''}
                  onChange={(value) => handleInputChange('doorSemiBrand', value)}
                  placeholder={availableDoorCompanies.length > 0 ? "انتخاب کنید" : "ابتدا ابعاد را انتخاب کنید"}
                  options={availableDoorCompanies.map(company => ({ value: company, label: company }))}
                  disabled={!formData.doorSemiSize || availableDoorCompanies.length === 0}
                />
              </ProfessionalFormGroup>
            </ProfessionalValidator>

            <ProfessionalFormGroup 
              label="قیمت درب طبقه" 
              helpText="قیمت به صورت خودکار بر اساس انتخاب شما محاسبه می‌شود"
            >
              <PriceInput
                type="text"
                value={formData.doorSemiPriceFormatted || 'قیمت پس از انتخاب درب نمایش داده می‌شود'}
                disabled
                readOnly
              />
            </ProfessionalFormGroup>

            <ProfessionalFormGroup 
              label="جهت درب طبقه" 
                required
              helpText="جهت باز شدن درب طبقه"
            >
              <ProfessionalSelect
                value={formData.doorSemiDirection || ''}
                onChange={(value) => handleInputChange('doorSemiDirection', value)}
                placeholder="انتخاب کنید"
                options={doorAutoDirections.map(direction => ({ value: direction, label: direction }))}
              />
            </ProfessionalFormGroup>
          </FormGrid>
        </ProfessionalCard>
      )}
    </StepContainer>
  );
};

export default DoorRailStepNew;

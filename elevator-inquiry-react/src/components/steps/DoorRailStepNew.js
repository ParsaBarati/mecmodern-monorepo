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

const DoorRailStepNew = ({ formData, updateFormData }) => {
  const [doorType, setDoorType] = useState(formData.doorType || '');
  const [rails, setRails] = useState([]);
  const [availableTypes, setAvailableTypes] = useState([]);
  const [availableCountries, setAvailableCountries] = useState([]);
  const [selectedRail, setSelectedRail] = useState(null);

  // Fetch rails from category API (category ID = 9)
  useEffect(() => {
    const fetchRails = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/categories/9/rows`);
        if (response.data) {
          // Convert category rows to rails format
          const railsData = response.data.map(row => {
            console.log('Raw row data:', row.data); // Debug: show all field names
            
            // Get country field (it's a single country per row, not multiple)
            const country = row.data['کشور'] || 
                           row.data['کشورها'] || 
                           row.data['countries'] || 
                           row.data['country'] || 
                           row.data['کشورسازنده'] ||
                           row.data['کشور سازنده'] ||
                           '';
            
            return {
              id: row.id,
              model: row.data['مدل'] || row.data['model'] || '',
              type: row.data['نوع'] || row.data['type'] || '',
              countries: country ? [country] : [], // Single country as array
              weightPerMeter: row.data['وزن به ازای متر'] || row.data['weightPerMeter'] || 0,
              heightMm: row.data['ارتفاع'] || row.data['heightMm'] || 0,
              widthMm: row.data['عرض'] || row.data['widthMm'] || 0,
              pricePerMeter: row.data['قیمت به ازای متر'] || row.data['pricePerMeter'] || 0,
              currency: row.data['واحد'] || row.data['واحد پول'] || row.data['currency'] || 'IRT',
              stock: row.data['موجودی'] || row.data['stock'] || 0,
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
    doorAutoBrand: [
      createValidationRules.required('برند درب طبقه الزامی است')
    ],
    doorAutoColor: [
      createValidationRules.required('رنگ درب طبقه الزامی است')
    ],
    doorAutoHeight: [
      createValidationRules.required('ارتفاع درب طبقه الزامی است')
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

  const doorAutoSizes = [
    '800x2100',
    '900x2100',
    '1000x2100',
    '1100x2100',
    '1200x2100'
  ];

  const doorAutoBrands = [
    'KONE',
    'OTIS',
    'Schindler',
    'ThyssenKrupp',
    'Mitsubishi'
  ];

  const doorAutoColors = [
    'سفید',
    'مشکی',
    'نقره‌ای',
    'برنزی',
    'طلایی'
  ];

  const doorAutoHeights = [
    '2100',
    '2200',
    '2300',
    '2400'
  ];

  const doorAutoDirections = [
    'چپ به راست',
    'راست به چپ',
    'دو طرفه'
  ];

  const doorAutoLeaves = [
    '1',
    '2',
    '4'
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
                label="سایز درب طبقه" 
                required
                helpText="ابعاد درب طبقه به میلی‌متر"
              >
                <ProfessionalSelect
                  value={formData.doorAutoSize || ''}
                  onChange={(value) => handleInputChange('doorAutoSize', value)}
                  placeholder="انتخاب کنید"
                  options={doorAutoSizes.map(size => ({ value: size, label: size }))}
                />
              </ProfessionalFormGroup>
            </ProfessionalValidator>

            <ProfessionalValidator 
              rules={validationRules.doorAutoBrand}
                value={formData.doorAutoBrand}
            >
              <ProfessionalFormGroup 
                label="برند درب طبقه" 
                required
                helpText="برند تولیدکننده درب طبقه"
              >
                <ProfessionalSelect
                  value={formData.doorAutoBrand || ''}
                  onChange={(value) => handleInputChange('doorAutoBrand', value)}
                  placeholder="انتخاب کنید"
                  options={doorAutoBrands.map(brand => ({ value: brand, label: brand }))}
                />
              </ProfessionalFormGroup>
            </ProfessionalValidator>

            <ProfessionalValidator 
              rules={validationRules.doorAutoColor}
                value={formData.doorAutoColor}
            >
              <ProfessionalFormGroup 
                label="رنگ درب طبقه (نوع لت)" 
                required
                helpText="رنگ و نوع لت درب طبقه"
              >
                <ProfessionalSelect
                  value={formData.doorAutoColor || ''}
                  onChange={(value) => handleInputChange('doorAutoColor', value)}
                  placeholder="انتخاب کنید"
                  options={doorAutoColors.map(color => ({ value: color, label: color }))}
                />
              </ProfessionalFormGroup>
            </ProfessionalValidator>

            <ProfessionalValidator 
              rules={validationRules.doorAutoHeight}
                value={formData.doorAutoHeight}
            >
              <ProfessionalFormGroup 
                label="ارتفاع درب طبقه" 
                required
                helpText="ارتفاع درب طبقه به میلی‌متر"
              >
                <ProfessionalSelect
                  value={formData.doorAutoHeight || ''}
                  onChange={(value) => handleInputChange('doorAutoHeight', value)}
                  placeholder="انتخاب کنید"
                  options={doorAutoHeights.map(height => ({ value: height, label: `${height}mm` }))}
                />
              </ProfessionalFormGroup>
            </ProfessionalValidator>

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
            <ProfessionalFormGroup 
              label="برند درب طبقه" 
                required
              helpText="برند تولیدکننده درب طبقه"
            >
              <ProfessionalSelect
                value={formData.doorSemiBrand || ''}
                onChange={(value) => handleInputChange('doorSemiBrand', value)}
                placeholder="انتخاب کنید"
                options={doorAutoBrands.map(brand => ({ value: brand, label: brand }))}
              />
            </ProfessionalFormGroup>

            <ProfessionalFormGroup 
              label="سایز درب طبقه" 
                required
              helpText="ابعاد درب طبقه به میلی‌متر"
            >
              <ProfessionalSelect
                value={formData.doorSemiSize || ''}
                onChange={(value) => handleInputChange('doorSemiSize', value)}
                placeholder="انتخاب کنید"
                options={doorAutoSizes.slice(0, 4).map(size => ({ value: size, label: size }))}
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

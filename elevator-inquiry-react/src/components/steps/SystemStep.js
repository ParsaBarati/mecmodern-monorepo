import React from 'react';
import styled from 'styled-components';

const StepContainer = styled.div`
  max-width: 800px;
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

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
`;

const Label = styled.label`
  font-weight: 500;
  margin-bottom: 0.5rem;
  color: #495057;
`;

const Select = styled.select`
  padding: 12px 16px;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const SystemTypeContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
`;

const SystemTypeOption = styled.div`
  border: 2px solid ${props => props.selected ? '#667eea' : '#e1e5e9'};
  border-radius: 12px;
  padding: 1.5rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: ${props => props.selected ? '#f8f9ff' : 'white'};
  
  &:hover {
    border-color: #667eea;
    transform: translateY(-2px);
  }
`;

const SystemTypeTitle = styled.h4`
  margin-bottom: 0.5rem;
  color: ${props => props.selected ? '#667eea' : '#495057'};
`;

const SystemTypeDescription = styled.p`
  font-size: 0.9rem;
  color: #6c757d;
  margin: 0;
`;

const SystemStep = ({ formData, updateFormData }) => {
  const handleInputChange = (field, value) => {
    updateFormData({ [field]: value });
  };

  const systemTypes = [
    {
      id: 'traction',
      title: 'ترکشن',
      description: 'سیستم کششی با طناب'
    },
    {
      id: 'hydraulic',
      title: 'هیدرولیک',
      description: 'سیستم هیدرولیکی'
    },
    {
      id: 'machine_room_less',
      title: 'بدون موتورخانه',
      description: 'سیستم بدون موتورخانه'
    }
  ];

  const ratios = [
    '1:1',
    '2:1',
    '4:1'
  ];

  const driveTypes = [
    'AC2',
    '3VF with Encoder',
    '3VF without Encoder',
    'VVVF'
  ];

  return (
    <StepContainer>
      <Section>
        <SectionTitle>نوع سیستم آسانسور</SectionTitle>
        <SystemTypeContainer>
          {systemTypes.map(type => (
            <SystemTypeOption
              key={type.id}
              selected={formData.systemType === type.id}
              onClick={() => handleInputChange('systemType', type.id)}
            >
              <SystemTypeTitle selected={formData.systemType === type.id}>
                {type.title}
              </SystemTypeTitle>
              <SystemTypeDescription>
                {type.description}
              </SystemTypeDescription>
            </SystemTypeOption>
          ))}
        </SystemTypeContainer>
      </Section>

      {formData.systemType && (
        <Section>
          <SectionTitle>مشخصات سیستم</SectionTitle>
          <FormGrid>
            <FormGroup>
              <Label>نسبت سیستم *</Label>
              <Select
                value={formData.ratio}
                onChange={(e) => handleInputChange('ratio', e.target.value)}
                required
              >
                <option value="">انتخاب کنید</option>
                {ratios.map(ratio => (
                  <option key={ratio} value={ratio}>{ratio}</option>
                ))}
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>نوع درایو *</Label>
              <Select
                value={formData.driveType}
                onChange={(e) => handleInputChange('driveType', e.target.value)}
                required
              >
                <option value="">انتخاب کنید</option>
                {driveTypes.map(drive => (
                  <option key={drive} value={drive}>{drive}</option>
                ))}
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>نوع ترمز</Label>
              <Select
                value={formData.brakeType}
                onChange={(e) => handleInputChange('brakeType', e.target.value)}
              >
                <option value="">انتخاب کنید</option>
                <option value="electromagnetic">الکترومغناطیسی</option>
                <option value="mechanical">مکانیکی</option>
                <option value="disc">دیسکی</option>
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>نوع گاورنر</Label>
              <Select
                value={formData.governorType}
                onChange={(e) => handleInputChange('governorType', e.target.value)}
              >
                <option value="">انتخاب کنید</option>
                <option value="centrifugal">گریز از مرکز</option>
                <option value="electronic">الکترونیکی</option>
              </Select>
            </FormGroup>
          </FormGrid>
        </Section>
      )}

      {formData.systemType && (
        <Section>
          <SectionTitle>تجهیزات ایمنی</SectionTitle>
          <FormGrid>
            <FormGroup>
              <Label>نوع سیستم ایمنی</Label>
              <Select
                value={formData.safetySystem}
                onChange={(e) => handleInputChange('safetySystem', e.target.value)}
              >
                <option value="">انتخاب کنید</option>
                <option value="standard">استاندارد</option>
                <option value="advanced">پیشرفته</option>
                <option value="fire_service">سرویس آتش‌نشانی</option>
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>نوع سیستم اعلام حریق</Label>
              <Select
                value={formData.fireAlarm}
                onChange={(e) => handleInputChange('fireAlarm', e.target.value)}
              >
                <option value="">انتخاب کنید</option>
                <option value="none">ندارد</option>
                <option value="basic">پایه</option>
                <option value="advanced">پیشرفته</option>
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>نوع سیستم تهویه</Label>
              <Select
                value={formData.ventilation}
                onChange={(e) => handleInputChange('ventilation', e.target.value)}
              >
                <option value="">انتخاب کنید</option>
                <option value="natural">طبیعی</option>
                <option value="forced">اجباری</option>
                <option value="air_conditioning">تهویه مطبوع</option>
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>نوع سیستم روشنایی</Label>
              <Select
                value={formData.lighting}
                onChange={(e) => handleInputChange('lighting', e.target.value)}
              >
                <option value="">انتخاب کنید</option>
                <option value="led">LED</option>
                <option value="fluorescent">فلورسنت</option>
                <option value="incandescent">رشته‌ای</option>
              </Select>
            </FormGroup>
          </FormGrid>
        </Section>
      )}
    </StepContainer>
  );
};

export default SystemStep;

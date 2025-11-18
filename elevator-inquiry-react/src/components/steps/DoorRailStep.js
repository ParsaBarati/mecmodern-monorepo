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


const DoorTypeContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
`;

const DoorTypeOption = styled.div`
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

const DoorTypeTitle = styled.h4`
  margin-bottom: 0.5rem;
  color: ${props => props.selected ? '#667eea' : '#495057'};
`;

const DoorTypeDescription = styled.p`
  font-size: 0.9rem;
  color: #6c757d;
  margin: 0;
`;

const InfoBox = styled.div`
  margin-top: 1.5rem;
  padding: 1rem;
  background: #e8f4fd;
  border-radius: 8px;
  border: 1px solid #667eea;
  font-size: 0.9rem;
  color: #495057;
`;

const DoorRailStep = ({ formData, updateFormData }) => {
  const handleInputChange = (field, value) => {
    updateFormData({ [field]: value });
  };

  const doorTypes = [
    {
      id: 'auto',
      title: 'درب خودکار',
      description: 'درب باز و بسته شونده خودکار'
    },
    {
      id: 'semi',
      title: 'درب نیمه خودکار',
      description: 'درب با باز شدن دستی و بسته شدن خودکار'
    }
  ];

  const railTypes = [
    'ریل T',
    'ریل U',
    'ریل L',
    'ریل H'
  ];

  const railRanges = [
    '100-200',
    '200-300',
    '300-400',
    '400-500',
    '500-600'
  ];

  const railBrands = [
    'فولاد مبارکه',
    'فولاد اصفهان',
    'فولاد خوزستان',
    'فولاد کاوه'
  ];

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
      <Section>
        <SectionTitle>نوع درب</SectionTitle>
        <DoorTypeContainer>
          {doorTypes.map(type => (
            <DoorTypeOption
              key={type.id}
              selected={formData.doorType === type.id}
              onClick={() => handleInputChange('doorType', type.id)}
            >
              <DoorTypeTitle selected={formData.doorType === type.id}>
                {type.title}
              </DoorTypeTitle>
              <DoorTypeDescription>
                {type.description}
              </DoorTypeDescription>
            </DoorTypeOption>
          ))}
        </DoorTypeContainer>
      </Section>

      <Section>
        <SectionTitle>درب و ریل - مشخصات ریل و متعلقات</SectionTitle>
        

        <FormGrid>
          <FormGroup>
            <Label>ظرفیت آسانسور:</Label>
            <Select value={formData.capacity || ''} disabled style={{ backgroundColor: '#f8f9fa', cursor: 'not-allowed' }}>
              <option value="">{formData.capacity ? `${formData.capacity} نفر` : 'انتخاب نشده'}</option>
            </Select>
          </FormGroup>

          <FormGroup>
            <Label>تعداد طبقات:</Label>
            <Select value={formData.floors || ''} disabled style={{ backgroundColor: '#f8f9fa', cursor: 'not-allowed' }}>
              <option value="">{formData.floors ? `${formData.floors} طبقه` : 'انتخاب نشده'}</option>
            </Select>
          </FormGroup>

          <FormGroup>
            <Label>تعداد درب کابین:</Label>
            <Select value={formData.totalCabinDoors || ''} disabled style={{ backgroundColor: '#f8f9fa', cursor: 'not-allowed' }}>
              <option value="">{formData.totalCabinDoors || 'انتخاب نشده'}</option>
            </Select>
          </FormGroup>

          <FormGroup>
            <Label>تعداد درب طبقات:</Label>
            <Select value={formData.totalFloorDoors || formData.stops || ''} disabled style={{ backgroundColor: '#f8f9fa', cursor: 'not-allowed' }}>
              <option value="">{formData.totalFloorDoors || formData.stops || 'انتخاب نشده'}</option>
            </Select>
          </FormGroup>
        </FormGrid>

        <InfoBox>
          بر اساس ظرفیت آسانسور، یکی از این سایزها پیشنهاد انتخاب شوند، اما باقی سایزها هم قابل انتخاب و مشاهده باشند. برای ۶ و ۸ نفره، T5T9؛ برای ۱۰ و ۱۳ نفره T5T16 و برای ۱۶ نفر و بیشتر T9T16 انتخاب شود
        </InfoBox>
      </Section>

      <Section>
        <SectionTitle>مشخصات ریل و متعلقات</SectionTitle>

        {/* تعداد ریل مورد نیاز (حذف) */}
        <div style={{ 
          padding: '1rem', 
          background: '#fff3cd', 
          borderRadius: '8px',
          marginBottom: '1.5rem',
          border: '1px solid #ffc107'
        }}>
          <strong>نکته:</strong> تعداد ریل مورد نیاز (حذف) - عدد از فرمول (قابل ویرایش)
        </div>

        <FormGrid>
          <FormGroup>
            <Label>نوع ریل *</Label>
            <Select
              value={formData.railType}
              onChange={(e) => handleInputChange('railType', e.target.value)}
              required
            >
              <option value="">انتخاب کنید</option>
              <option value="T5T9">T5T9</option>
              <option value="T5T16">T5T16</option>
              <option value="T9T16">T9T16</option>
            </Select>
          </FormGroup>

          <FormGroup>
            <Label>برند *</Label>
            <Select
              value={formData.railBrand}
              onChange={(e) => handleInputChange('railBrand', e.target.value)}
              required
            >
              <option value="">انتخاب کنید</option>
              {railBrands.map(brand => (
                <option key={brand} value={brand}>{brand}</option>
              ))}
            </Select>
          </FormGroup>

          <FormGroup>
            <Label>و غیره...</Label>
            <Select
              value={formData.railOther || ''}
              onChange={(e) => handleInputChange('railOther', e.target.value)}
            >
              <option value="">انتخاب کنید</option>
            </Select>
          </FormGroup>
        </FormGrid>

        <InfoBox>
          فیلترها در صورت تمایل کاربر به نمایش در بیاید؛ فیلترها قابل ویرایش توسط ادمین باشد و یا از اکسل مشخصات ریل برداشته شود
        </InfoBox>

        {/* ریل */}
        <div style={{ marginTop: '2rem' }}>
          <h4 style={{ color: '#495057', marginBottom: '1rem' }}>ریل: کد کالا | شرح کالا | واحد | تعداد | قیمت | قیمت کل</h4>
          
          <InfoBox>
            کالاها باید با تمام این مشخصات در یک منوی کرکره‌ای دیده شوند، قیمت کل هم بر اساس تعداد ریل مورد نیاز (که بالاتر یا فرمول محاسبه شده بود و یا کاربر دستی تعداد را تغییر داده بود) محاسبه شود و هر ریلی که کاربر انتخاب کرد، ثبت شود.
          </InfoBox>
        </div>
      </Section>

      {/* متعلقات */}
      <Section>
        <SectionTitle>متعلقات</SectionTitle>

        <InfoBox style={{ marginTop: 0, marginBottom: '1.5rem' }}>
          بر اساس ریل انتخابی کاربر (اینکه چه سایز ریلی انتخاب کرده است) متعلقات مربوط به همان سایز باید پرایش در دسترس و محاسبه شود. این متعلقات دارای تنوع نیستند و صرفاً مثلا فقط یک نوع براکت T5 داریم، اما قیمت کل داشته باشد (فقط بطل ریل نیازی به لیست کشویی که از بین ۱۰ تا براکت یکی را انتخاب کنیم نیاز ندارد).
        </InfoBox>

        <div style={{ marginTop: '1.5rem' }}>
          <h4 style={{ color: '#495057', marginBottom: '0.5rem' }}>در صورت انتخاب ریل T5T9</h4>
          <div style={{ padding: '1rem', background: '#f8f9fa', borderRadius: '8px' }}>
            <p style={{ margin: '0.5rem 0' }}>◯ براکت T9 (عدد از فرمول (قابل ویرایش))</p>
            <p style={{ margin: '0.5rem 0' }}>◯ براکت T5 (عدد از فرمول (قابل ویرایش))</p>
            <p style={{ margin: '0.5rem 0' }}>◯ لقمه T9 (عدد از فرمول (قابل ویرایش))</p>
            <p style={{ margin: '0.5rem 0' }}>◯ لقمه T5 (عدد از فرمول (قابل ویرایش))</p>
            <p style={{ margin: '0.5rem 0' }}>◯ پشت‌بند T5 (عدد از فرمول (قابل ویرایش))</p>
            <p style={{ margin: '0.5rem 0' }}>◯ پشت‌بند T9 (عدد از فرمول (قابل ویرایش))</p>
            <p style={{ margin: '0.5rem 0' }}>◯ پیچ نمره ۸ (عدد از فرمول (قابل ویرایش))</p>
            <p style={{ margin: '0.5rem 0' }}>◯ پیچ نمره ۱۰ (عدد از فرمول (قابل ویرایش))</p>
            <p style={{ margin: '0.5rem 0' }}>◯ پیچ نمره ۱۲ (عدد از فرمول (قابل ویرایش))</p>
          </div>
        </div>

        <div style={{ marginTop: '1.5rem' }}>
          <h4 style={{ color: '#495057', marginBottom: '0.5rem' }}>در صورت انتخاب ریل T5T16</h4>
          <div style={{ padding: '1rem', background: '#f8f9fa', borderRadius: '8px' }}>
            <p style={{ margin: '0.5rem 0' }}>◯ براکت T16 (عدد از فرمول (قابل ویرایش))</p>
            <p style={{ margin: '0.5rem 0' }}>◯ براکت T5 (عدد از فرمول (قابل ویرایش))</p>
            <p style={{ margin: '0.5rem 0' }}>◯ لقمه T16 (عدد از فرمول (قابل ویرایش))</p>
            <p style={{ margin: '0.5rem 0' }}>◯ لقمه T5 (عدد از فرمول (قابل ویرایش))</p>
            <p style={{ margin: '0.5rem 0' }}>◯ پشت‌بند T5 (عدد از فرمول (قابل ویرایش))</p>
            <p style={{ margin: '0.5rem 0' }}>◯ پشت‌بند T16 (عدد از فرمول (قابل ویرایش))</p>
            <p style={{ margin: '0.5rem 0' }}>◯ پیچ نمره ۸ (عدد از فرمول (قابل ویرایش))</p>
            <p style={{ margin: '0.5rem 0' }}>◯ پیچ نمره ۱۰ (عدد از فرمول (قابل ویرایش))</p>
            <p style={{ margin: '0.5rem 0' }}>◯ پیچ نمره ۱۲ (عدد از فرمول (قابل ویرایش))</p>
          </div>
        </div>

        <div style={{ marginTop: '1.5rem' }}>
          <h4 style={{ color: '#495057', marginBottom: '0.5rem' }}>در صورت انتخاب ریل T9T16</h4>
          <div style={{ padding: '1rem', background: '#f8f9fa', borderRadius: '8px' }}>
            <p style={{ margin: '0.5rem 0' }}>◯ براکت T16 (عدد از فرمول (قابل ویرایش))</p>
            <p style={{ margin: '0.5rem 0' }}>◯ براکت T9 (عدد از فرمول (قابل ویرایش))</p>
            <p style={{ margin: '0.5rem 0' }}>◯ لقمه T16 (عدد از فرمول (قابل ویرایش))</p>
            <p style={{ margin: '0.5rem 0' }}>◯ لقمه T9 (عدد از فرمول (قابل ویرایش))</p>
            <p style={{ margin: '0.5rem 0' }}>◯ پشت‌بند T9 (عدد از فرمول (قابل ویرایش))</p>
            <p style={{ margin: '0.5rem 0' }}>◯ پشت‌بند T16 (عدد از فرمول (قابل ویرایش))</p>
            <p style={{ margin: '0.5rem 0' }}>◯ پیچ نمره ۱۲ (عدد از فرمول (قابل ویرایش))</p>
          </div>
        </div>

        <InfoBox style={{ marginTop: '1.5rem' }}>
          تعداد هر یک از متعلقات را از فرمول می‌آید اما باید قابل ویرایش و حذف توسط کاربر هم باشد. (غیر از پشت‌بندها که فقط با تعداد ریل باید قابل تغییر باشند و کاربر امکان ویرایش نداشته باشد)
        </InfoBox>

        <InfoBox style={{ marginTop: '1rem' }}>
          قابل تغییر باشند و کاربر امکان ویرایش نداشته باشد
        </InfoBox>
      </Section>

      {formData.doorType === 'auto' && (
        <Section>
          <SectionTitle>مشخصات درب خودکار</SectionTitle>
          <FormGrid>
            <FormGroup>
              <Label>اندازه درب *</Label>
              <Select
                value={formData.doorAutoSize}
                onChange={(e) => handleInputChange('doorAutoSize', e.target.value)}
                required
              >
                <option value="">انتخاب کنید</option>
                {doorAutoSizes.map(size => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>برند درب *</Label>
              <Select
                value={formData.doorAutoBrand}
                onChange={(e) => handleInputChange('doorAutoBrand', e.target.value)}
                required
              >
                <option value="">انتخاب کنید</option>
                {doorAutoBrands.map(brand => (
                  <option key={brand} value={brand}>{brand}</option>
                ))}
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>جهت باز شدن *</Label>
              <Select
                value={formData.doorAutoDirection}
                onChange={(e) => handleInputChange('doorAutoDirection', e.target.value)}
                required
              >
                <option value="">انتخاب کنید</option>
                {doorAutoDirections.map(direction => (
                  <option key={direction} value={direction}>{direction}</option>
                ))}
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>تعداد لنگه *</Label>
              <Select
                value={formData.doorAutoLeaves}
                onChange={(e) => handleInputChange('doorAutoLeaves', e.target.value)}
                required
              >
                <option value="">انتخاب کنید</option>
                {doorAutoLeaves.map(leaves => (
                  <option key={leaves} value={leaves}>{leaves} لنگه</option>
                ))}
              </Select>
            </FormGroup>
          </FormGrid>
        </Section>
      )}

      {formData.doorType === 'semi' && (
        <Section>
          <SectionTitle>مشخصات درب نیمه خودکار</SectionTitle>
          <FormGrid>
            <FormGroup>
              <Label>برند درب *</Label>
              <Select
                value={formData.doorSemiBrand}
                onChange={(e) => handleInputChange('doorSemiBrand', e.target.value)}
                required
              >
                <option value="">انتخاب کنید</option>
                {doorAutoBrands.map(brand => (
                  <option key={brand} value={brand}>{brand}</option>
                ))}
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>اندازه درب *</Label>
              <Select
                value={formData.doorSemiSize}
                onChange={(e) => handleInputChange('doorSemiSize', e.target.value)}
                required
              >
                <option value="">انتخاب کنید</option>
                {doorAutoSizes.slice(0, 4).map(size => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>جهت باز شدن *</Label>
              <Select
                value={formData.doorSemiDirection}
                onChange={(e) => handleInputChange('doorSemiDirection', e.target.value)}
                required
              >
                <option value="">انتخاب کنید</option>
                {doorAutoDirections.map(direction => (
                  <option key={direction} value={direction}>{direction}</option>
                ))}
              </Select>
            </FormGroup>
          </FormGrid>
        </Section>
      )}
    </StepContainer>
  );
};

export default DoorRailStep;

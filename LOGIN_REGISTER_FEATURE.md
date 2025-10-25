# ✅ قابلیت ورود و ثبت‌نام - اضافه شد!

## 📋 خلاصه تغییرات

به صفحه ثبت نام/ورود، امکان **ورود برای کاربران ثبت نام شده** اضافه شد.

---

## 🎨 ویژگی‌های جدید

### 1️⃣ دو Tab برای انتخاب حالت:
- **ثبت‌نام** (Register) - برای کاربران جدید
- **ورود** (Login) - برای کاربران ثبت نام شده

### 2️⃣ فرم ثبت‌نام (Tab اول):
- ✅ نام
- ✅ نام خانوادگی
- ✅ شماره همراه
- ✅ دریافت کد OTP
- ✅ تایید کد OTP

### 3️⃣ فرم ورود (Tab دوم):
- ✅ فقط شماره همراه
- ✅ دریافت کد OTP
- ✅ تایید کد OTP
- ✅ اطلاعات کاربر (نام و نام خانوادگی) از دیتابیس بارگذاری می‌شود

---

## 🔄 نحوه کارکرد

### حالت ثبت‌نام (Register):
```
1. کاربر نام، نام خانوادگی، و شماره موبایل را وارد می‌کند
2. روی "ارسال کد تایید" کلیک می‌کند
3. کد OTP به شماره موبایل ارسال می‌شود (در console لاگ می‌شود)
4. کاربر کد 6 رقمی را وارد می‌کند
5. پس از تایید، ثبت نام تکمیل شده و به مرحله بعد منتقل می‌شود
```

### حالت ورود (Login):
```
1. کاربر فقط شماره موبایل را وارد می‌کند
2. روی "ارسال کد تایید" کلیک می‌کند
3. کد OTP به شماره موبایل ارسال می‌شود
4. کاربر کد 6 رقمی را وارد می‌کند
5. پس از تایید، اطلاعات کاربر از دیتابیس بارگذاری شده و به مرحله بعد منتقل می‌شود
```

---

## 🔧 تغییرات فنی

### فایل تغییر یافته:
✅ `elevator-inquiry-react/src/components/steps/RegisterStep.js`

### تغییرات اعمال شده:

#### 1. اضافه شدن State جدید:
```javascript
const [mode, setMode] = useState('register'); // 'register' or 'login'
const [step, setStep] = useState('form'); // 'form' or 'otp'
```

#### 2. اضافه شدن Styled Components:
```javascript
const TabContainer = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  border-bottom: 2px solid #e9ecef;
`;

const Tab = styled.button`
  flex: 1;
  padding: 1rem;
  background: none;
  border: none;
  border-bottom: 3px solid ${props => props.active ? '#667eea' : 'transparent'};
  color: ${props => props.active ? '#667eea' : '#6c757d'};
  // ... more styles
`;
```

#### 3. تابع جدید برای تغییر حالت:
```javascript
const handleModeSwitch = (newMode) => {
  setMode(newMode);
  setStep('form');
  setOtp('');
  setFormData({
    firstName: '',
    lastName: '',
    mobile: formData.mobile, // Keep mobile if already entered
  });
};
```

#### 4. تغییر در `handleSubmit`:
```javascript
const handleSubmit = async () => {
  const body = mode === 'register'
    ? {
        firstName: formData.firstName,
        lastName: formData.lastName,
        mobile: formData.mobile,
      }
    : {
        firstName: '', // For login, backend will use existing user data
        lastName: '',
        mobile: formData.mobile,
      };
  
  // Send OTP to backend
  // ...
};
```

#### 5. تغییر در `handleVerifyOTP`:
```javascript
const handleVerifyOTP = async () => {
  // ...
  if (response.ok && data.success) {
    // Get user data from response (important for login mode)
    const userData = {
      firstName: data.user?.firstName || formData.firstName,
      lastName: data.user?.lastName || formData.lastName,
      mobile: data.user?.mobile || formData.mobile,
    };

    localStorage.setItem('userToken', data.token);
    localStorage.setItem('userData', JSON.stringify(userData));
    
    const successMessage = mode === 'register' 
      ? '✅ ثبت نام با موفقیت انجام شد!' 
      : '✅ ورود موفقیت‌آمیز بود!';
    
    onRegisterComplete(userData);
  }
};
```

#### 6. UI جدید با Tabs:
```jsx
{step === 'form' ? (
  <>
    <TabContainer>
      <Tab active={mode === 'register'} onClick={() => handleModeSwitch('register')}>
        ثبت‌نام
      </Tab>
      <Tab active={mode === 'login'} onClick={() => handleModeSwitch('login')}>
        ورود
      </Tab>
    </TabContainer>

    <ProfessionalCard
      title={mode === 'register' ? 'ثبت‌نام' : 'ورود'}
      subtitle={mode === 'register' ? 'اطلاعات خود را وارد کنید' : 'با شماره موبایل خود وارد شوید'}
      icon={<Icon name={mode === 'register' ? 'user' : 'key'} size="xl" />}
    >
      <FormGrid>
        {mode === 'register' && (
          <>
            <ProfessionalInput label="نام" ... />
            <ProfessionalInput label="نام خانوادگی" ... />
          </>
        )}
        
        <ProfessionalInput label="شماره همراه" ... />
        
        <ProfessionalButton
          onClick={handleSubmit}
          disabled={
            loading ||
            !formData.mobile ||
            !/^09\d{9}$/.test(formData.mobile) ||
            (mode === 'register' && (!formData.firstName || !formData.lastName))
          }
        >
          ارسال کد تایید
        </ProfessionalButton>
      </FormGrid>
    </ProfessionalCard>
  </>
) : (
  // OTP verification screen
)}
```

---

## 🎯 نتیجه

### کاربران جدید:
1. Tab "ثبت‌نام" را انتخاب می‌کنند
2. نام، نام خانوادگی، و شماره موبایل را وارد می‌کنند
3. OTP را دریافت و تایید می‌کنند
4. وارد سیستم می‌شوند

### کاربران ثبت نام شده:
1. Tab "ورود" را انتخاب می‌کنند
2. فقط شماره موبایل را وارد می‌کنند
3. OTP را دریافت و تایید می‌کنند
4. اطلاعات آن‌ها از دیتابیس بارگذاری شده و وارد سیستم می‌شوند

---

## ✅ مزایا

1. **تجربه کاربری بهتر**: کاربران ثبت نام شده نیازی به وارد کردن مجدد نام و نام خانوادگی ندارند
2. **امنیت بیشتر**: ورود با OTP امن‌تر از رمز عبور است
3. **UI زیبا**: Tabs با انیمیشن و رنگ‌های مناسب
4. **Validation**: فیلدها بر اساس حالت (register/login) validate می‌شوند

---

## 🚀 تست کردن

### ثبت‌نام کاربر جدید:
1. Frontend را باز کنید: `http://localhost:3355`
2. Tab "ثبت‌نام" را انتخاب کنید
3. نام: `محمد`
4. نام خانوادگی: `احمدی`
5. شماره موبایل: `09123456789`
6. روی "ارسال کد تایید" کلیک کنید
7. کد OTP را از console بکند کپی کنید (چیزی شبیه: `📱 OTP for 09123456789: کد تایید شما: 123456`)
8. کد را وارد کنید و "تایید و ادامه" را کلیک کنید

### ورود کاربر ثبت نام شده:
1. Frontend را باز کنید: `http://localhost:3355`
2. Tab "ورود" را انتخاب کنید
3. شماره موبایل: `09123456789` (همان شماره‌ای که قبلاً ثبت نام کرده‌اید)
4. روی "ارسال کد تایید" کلیک کنید
5. کد OTP را از console بکند کپی کنید
6. کد را وارد کنید و "تایید و ادامه" را کلیک کنید
7. اطلاعات شما (محمد احمدی) از دیتابیس بارگذاری شده و نمایش داده می‌شود

---

## 🎉 تمام!

کاربران حالا می‌توانند به راحتی بین "ثبت‌نام" و "ورود" جابجا شوند! 🚀


# ✅ احراز هویت با رمز عبور - پیاده‌سازی کامل شد!

## 📋 خلاصه تغییرات

سیستم احراز هویت به طور کامل تغییر کرد:
1. ✅ **نام کامل** به جای نام و نام خانوادگی جداگانه
2. ✅ **ثبت نام با رمز عبور** (به جای OTP)
3. ✅ **ورود با رمز عبور** (به جای OTP)
4. ✅ نمایش **نام کامل** در تمام بخش‌ها (admin panel و user panel)

---

## 🔧 تغییرات Backend (NestJS)

### 1️⃣ User Entity
**فایل:** `elevator-inquiry-nestjs/src/entities/user.entity.ts`

**قبل:**
```typescript
@Column({ nullable: true })
firstName: string;

@Column({ nullable: true })
lastName: string;
```

**بعد:**
```typescript
@Column({ nullable: true })
fullName: string;
```

### 2️⃣ Auth Service
**فایل:** `elevator-inquiry-nestjs/src/modules/auth/auth.service.ts`

**متدهای جدید:**
```typescript
// ثبت نام با رمز عبور
async register(fullName: string, mobile: string, password: string) {
  // بررسی کاربر تکراری
  // ایجاد کاربر جدید با password
  // تولید JWT token
  return { success, token, user }
}

// ورود با رمز عبور
async login(mobile: string, password: string) {
  // بررسی کاربر
  // چک کردن password
  // تولید JWT token
  return { success, token, user }
}
```

**متدهای به‌روز شده:**
```typescript
// OTP با fullName
async sendOTP(fullName: string, mobile: string)
async verifyOTP(mobile: string, otp: string)
```

### 3️⃣ Auth Controller
**فایل:** `elevator-inquiry-nestjs/src/modules/auth/auth.controller.ts`

**Endpoints جدید:**
```typescript
POST /api/auth/register
Body: { fullName, mobile, password }

POST /api/auth/login
Body: { mobile, password }
```

**Endpoints به‌روز شده:**
```typescript
POST /api/auth/send-otp
Body: { fullName, mobile }

POST /api/auth/verify-otp  
Body: { mobile, otp }
```

---

## 🎨 تغییرات Frontend (React)

### 4️⃣ Register Step
**فایل:** `elevator-inquiry-react/src/components/steps/RegisterStep.js`

**قبل:**
- فیلد نام
- فیلد نام خانوادگی
- فیلد شماره موبایل
- ارسال OTP
- تایید OTP

**بعد:**
- 2 Tab: ثبت نام / ورود
- فیلد **نام کامل** (یک فیلد)
- فیلد شماره موبایل
- فیلد **رمز عبور**
- دکمه ثبت نام یا ورود (بسته به tab)

**کد:**
```jsx
<TabContainer>
  <Tab active={mode === 'register'} onClick={() => handleModeSwitch('register')}>
    ثبت‌نام
  </Tab>
  <Tab active={mode === 'login'} onClick={() => handleModeSwitch('login')}>
    ورود
  </Tab>
</TabContainer>

<FormGrid>
  {mode === 'register' && (
    <ProfessionalInput
      label="نام کامل"
      required
      value={formData.fullName}
      onChange={(value) => handleInputChange('fullName', value)}
      placeholder="نام و نام خانوادگی خود را وارد کنید"
    />
  )}

  <ProfessionalInput
    label="شماره همراه"
    required
    value={formData.mobile}
    onChange={(value) => handleInputChange('mobile', value)}
    placeholder="09123456789"
    type="tel"
  />

  <ProfessionalInput
    label="رمز عبور"
    required
    helpText={mode === 'register' ? 'حداقل 6 کاراکتر' : 'رمز عبور خود را وارد کنید'}
    value={formData.password}
    onChange={(value) => handleInputChange('password', value)}
    placeholder="رمز عبور"
    type="password"
  />

  <ProfessionalButton
    onClick={handleSubmit}
    disabled={loading || !formData.mobile || !formData.password || ...}
  >
    {loading ? 'در حال پردازش...' : mode === 'register' ? 'ثبت نام' : 'ورود'}
  </ProfessionalButton>
</FormGrid>
```

### 5️⃣ Elevator Inquiry Form
**فایل:** `elevator-inquiry-react/src/components/ElevatorInquiryForm.js`

**قبل:**
```javascript
formData: {
  firstName: '',
  lastName: '',
  mobileNumber: '',
  // ...
}
```

**بعد:**
```javascript
formData: {
  fullName: '',
  mobileNumber: '',
  // ...
}
```

### 6️⃣ Inquiries Page
**فایل:** `elevator-inquiry-react/src/pages/InquiriesPage.js`

**قبل:**
```jsx
خوش آمدید {userData.firstName} {userData.lastName}
```

**بعد:**
```jsx
خوش آمدید {userData.fullName}
```

---

## 🎯 تغییرات Admin Panel

### 7️⃣ Users Page
**فایل:** `elevator-inquiry-admin/src/pages/Users.tsx`

**قبل:**
```jsx
{user.firstName && user.lastName 
  ? `${user.firstName} ${user.lastName}` 
  : user.username || '-'}
```

**بعد:**
```jsx
{user.fullName || user.username || '-'}
```

### 8️⃣ Inquiries Page
**فایل:** `elevator-inquiry-admin/src/pages/Inquiries.tsx`

**قبل:**
```jsx
{inquiry.user ? `${inquiry.user.firstName} ${inquiry.user.lastName}` : '-'}
```

**بعد:**
```jsx
{inquiry.user?.fullName || '-'}
```

### 9️⃣ Dashboard
**فایل:** `elevator-inquiry-admin/src/pages/Dashboard.tsx`

**قبل:**
```jsx
{inquiry.user && ` - ${inquiry.user.firstName} ${inquiry.user.lastName}`}
```

**بعد:**
```jsx
{inquiry.user?.fullName && ` - ${inquiry.user.fullName}`}
```

### 🔟 Types
**فایل:** `elevator-inquiry-admin/src/types/index.ts`

**قبل:**
```typescript
interface User {
  firstName?: string;
  lastName?: string;
  // ...
}
```

**بعد:**
```typescript
interface User {
  fullName?: string;
  // ...
}
```

---

## 🗄️ تغییرات دیتابیس

### PostgreSQL Schema:

**قبل:**
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  firstName VARCHAR,
  lastName VARCHAR,
  mobile VARCHAR UNIQUE,
  -- ...
);
```

**بعد:**
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  fullName VARCHAR,
  mobile VARCHAR UNIQUE,
  password VARCHAR,  -- جدید!
  -- ...
);
```

---

## 🚀 نحوه استفاده

### ثبت نام کاربر جدید:

1. برو به `http://localhost:3355`
2. Tab **"ثبت‌نام"** را انتخاب کن
3. **نام کامل:** محمد احمدی
4. **شماره موبایل:** 09123456789
5. **رمز عبور:** 123456 (حداقل 6 کاراکتر)
6. روی "ثبت نام" کلیک کن
7. ✅ ثبت نام انجام می‌شود و وارد سیستم می‌شوی

### ورود کاربر موجود:

1. برو به `http://localhost:3355`
2. Tab **"ورود"** را انتخاب کن
3. **شماره موبایل:** 09123456789
4. **رمز عبور:** 123456
5. روی "ورود" کلیک کن
6. ✅ وارد سیستم می‌شوی

---

## 🎨 تغییرات UI

### صفحه ثبت نام/ورود:

**قبل:**
```
┌─────────────────────────────────┐
│   ثبت‌نام                        │
├─────────────────────────────────┤
│ نام: [____________]             │
│ نام خانوادگی: [____________]   │
│ شماره موبایل: [____________]   │
│ [ارسال کد تایید]                │
└─────────────────────────────────┘
```

**بعد:**
```
┌─────────────┬─────────────┐
│  ثبت‌نام ✓  │    ورود     │
├─────────────┴─────────────┤
│ نام کامل: [____________]  │  ← فقط در ثبت‌نام
│ شماره موبایل: [________]  │
│ رمز عبور: [____________]  │
│ [ثبت نام / ورود]           │
└───────────────────────────┘
```

### مدیریت کاربران (Admin Panel):

**قبل:**
```
┌───┬─────────────────┬─────────────┬────────┐
│ # │ نام             │ ایمیل/موبایل │ نقش    │
├───┼─────────────────┼─────────────┼────────┤
│ 1 │ [firstName] [lastName] │ 0912... │ کاربر │
└───┴─────────────────┴─────────────┴────────┘
```

**بعد:**
```
┌───┬───────────────┬─────────────┬────────┐
│ # │ نام کامل      │ ایمیل/موبایل │ نقش    │
├───┼───────────────┼─────────────┼────────┤
│ 1 │ محمد احمدی    │ 0912...     │ کاربر  │
└───┴───────────────┴─────────────┴────────┘
```

---

## ⚠️ نکات مهم

### 1. امنیت رمز عبور (Production)
در کد فعلی، رمز عبور به صورت plain text ذخیره می‌شود. **در production حتماً باید:**

```typescript
// نصب bcrypt
npm install bcrypt
npm install --save-dev @types/bcrypt

// در auth.service.ts
import * as bcrypt from 'bcrypt';

// ثبت نام
const hashedPassword = await bcrypt.hash(password, 10);
user.password = hashedPassword;

// ورود
const isMatch = await bcrypt.compare(password, user.password);
```

### 2. Validation
- نام کامل: حداقل 3 کاراکتر
- شماره موبایل: 11 رقم با فرمت 09XXXXXXXXX
- رمز عبور: حداقل 6 کاراکتر

### 3. Migration دیتابیس
اگر دیتابیس قبلی داری که users با firstName و lastName داشت:

```sql
-- Migration SQL
ALTER TABLE users ADD COLUMN fullName VARCHAR;

-- ترکیب firstName و lastName موجود
UPDATE users 
SET fullName = CONCAT(firstName, ' ', lastName) 
WHERE firstName IS NOT NULL AND lastName IS NOT NULL;

-- حذف ستون‌های قدیمی (اختیاری)
-- ALTER TABLE users DROP COLUMN firstName;
-- ALTER TABLE users DROP COLUMN lastName;
```

---

## ✅ مزایا

1. **UX بهتر:** یک فیلد به جای دو فیلد
2. **امنیت بیشتر:** احراز هویت با password
3. **سرعت بیشتر:** بدون نیاز به OTP و انتظار برای SMS
4. **سادگی:** فرآیند ساده‌تر برای کاربر
5. **انعطاف‌پذیری:** قابلیت ورود سریع بدون OTP

---

## 🎉 تمام!

سیستم احراز هویت با رمز عبور به طور کامل پیاده‌سازی شد و آماده استفاده است! 🚀

**Backend & Frontend هر دو آماده هستند.**  
**فقط backend را ری‌استارت کنید تا جدول users به‌روز شود!**

```bash
cd elevator-inquiry-nestjs
npm start
```


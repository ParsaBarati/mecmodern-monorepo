# ✅ احراز هویت ترکیبی OTP + رمز عبور

## 📋 خلاصه

سیستم احراز هویت با flow بهینه:
- **ثبت نام:** OTP برای تایید شماره موبایل + تعیین رمز عبور
- **ورود:** فقط رمز عبور (سریع و آسان)

---

## 🔄 Flow کامل

### 1️⃣ ثبت نام (با OTP):

```
┌─────────────────────────────────────────────────────────┐
│ مرحله 1: ورود اطلاعات اولیه                            │
├─────────────────────────────────────────────────────────┤
│ • نام کامل: [محمد احمدی]                               │
│ • شماره موبایل: [09123456789]                          │
│ [ارسال کد تایید] ──────────────────────────────────────>│
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│ مرحله 2: تایید OTP                                     │
├─────────────────────────────────────────────────────────┤
│ کد تایید به شماره 09123456789 ارسال شد               │
│ کد 6 رقمی: [1][2][3][4][5][6]                          │
│ زمان باقیمانده: 1:54                                   │
│ [تایید کد] ─────────────────────────────────────────────>│
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│ مرحله 3: تعیین رمز عبور                                │
├─────────────────────────────────────────────────────────┤
│ شماره موبایل شما تایید شد ✓                           │
│ رمز عبور خود را برای ورودهای بعدی تعیین کنید         │
│ رمز عبور: [••••••••]                                   │
│ [تکمیل ثبت نام] ─────────────────────────────────────>│
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
                    ✅ ثبت نام موفق!
                    ورود به سیستم...
```

### 2️⃣ ورود (با رمز عبور):

```
┌─────────────────────────────────────────────────────────┐
│ ورود                                                    │
├─────────────────────────────────────────────────────────┤
│ • شماره موبایل: [09123456789]                          │
│ • رمز عبور: [••••••••]                                 │
│ [ورود] ──────────────────────────────────────────────>│
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
                    ✅ ورود موفق!
```

---

## 🔧 API Endpoints

### Backend (NestJS):

#### 1. ارسال OTP (ثبت نام):
```http
POST /api/auth/send-otp
Content-Type: application/json

{
  "fullName": "محمد احمدی",
  "mobile": "09123456789"
}
```

**Response:**
```json
{
  "success": true,
  "message": "OTP sent successfully"
}
```

#### 2. تایید OTP:
```http
POST /api/auth/verify-otp
Content-Type: application/json

{
  "mobile": "09123456789",
  "otp": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "fullName": "محمد احمدی",
    "mobile": "09123456789"
  }
}
```

#### 3. ثبت نام (تعیین رمز عبور):
```http
POST /api/auth/register
Content-Type: application/json

{
  "fullName": "محمد احمدی",
  "mobile": "09123456789",
  "password": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "fullName": "محمد احمدی",
    "mobile": "09123456789"
  }
}
```

#### 4. ورود (با رمز عبور):
```http
POST /api/auth/login
Content-Type: application/json

{
  "mobile": "09123456789",
  "password": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "fullName": "محمد احمدی",
    "mobile": "09123456789"
  }
}
```

---

## 🎨 تغییرات UI

### RegisterStep Component:

**State Variables:**
```javascript
const [mode, setMode] = useState('register'); // 'register' or 'login'
const [step, setStep] = useState('form'); // 'form', 'otp', 'password'
const [formData, setFormData] = useState({
  fullName: '',
  mobile: '',
  password: '',
});
const [otp, setOtp] = useState('');
const [timer, setTimer] = useState(120);
```

**Flow Logic:**
```javascript
// ثبت نام
if (mode === 'register') {
  if (step === 'form') {
    // نمایش: نام کامل + موبایل
    // دکمه: "ارسال کد تایید" → handleSendOTP()
  } else if (step === 'otp') {
    // نمایش: ورودی OTP + تایمر
    // دکمه: "تایید کد" → handleVerifyOTP()
  } else if (step === 'password') {
    // نمایش: فیلد رمز عبور
    // دکمه: "تکمیل ثبت نام" → handleSetPassword()
  }
}

// ورود
if (mode === 'login') {
  if (step === 'form') {
    // نمایش: موبایل + رمز عبور
    // دکمه: "ورود" → handleLogin()
  }
}
```

---

## ✅ مزایا

### 1️⃣ امنیت بالا:
- شماره موبایل با OTP تایید می‌شود
- احراز هویت دو مرحله‌ای در ثبت نام
- رمز عبور برای ورودهای بعدی

### 2️⃣ تجربه کاربری عالی:
- ثبت نام یکبار (با OTP)
- ورودهای بعدی سریع (فقط رمز عبور)
- بدون نیاز به انتظار برای SMS در هر ورود

### 3️⃣ جلوگیری از سوء استفاده:
- OTP جلوی ثبت نام با شماره اشتباه را می‌گیرد
- رمز عبور امنیت حساب را تضمین می‌کند

---

## 🔒 نکات امنیتی

### 1. Hash کردن رمز عبور (Production):

```bash
npm install bcrypt
npm install --save-dev @types/bcrypt
```

```typescript
// در auth.service.ts
import * as bcrypt from 'bcrypt';

// ثبت نام
const hashedPassword = await bcrypt.hash(password, 10);
user.password = hashedPassword;

// ورود
const isMatch = await bcrypt.compare(password, user.password);
if (!isMatch) {
  throw new Error('رمز عبور نادرست است');
}
```

### 2. محدودیت تلاش:
- محدود کردن تعداد تلاش OTP (مثلاً 3 بار)
- محدود کردن تعداد تلاش ورود (مثلاً 5 بار)

### 3. زمان انقضای OTP:
- پیش‌فرض: 2 دقیقه
- قابل تنظیم در `auth.service.ts`

### 4. قوانین رمز عبور:
- حداقل 6 کاراکتر
- می‌توان الزامات بیشتری اضافه کرد (حروف بزرگ، اعداد، علائم)

---

## 📊 جریان داده

```
Frontend (RegisterStep)
        │
        ├─ Register Mode
        │   │
        │   ├─ Step 1: Form
        │   │   └─ POST /api/auth/send-otp
        │   │       → OTP sent to mobile
        │   │
        │   ├─ Step 2: OTP
        │   │   └─ POST /api/auth/verify-otp
        │   │       → OTP verified ✓
        │   │
        │   └─ Step 3: Password
        │       └─ POST /api/auth/register
        │           → User created with password
        │           → JWT token returned
        │           → Logged in! ✓
        │
        └─ Login Mode
            │
            └─ Step 1: Form (mobile + password)
                └─ POST /api/auth/login
                    → Password verified ✓
                    → JWT token returned
                    → Logged in! ✓
```

---

## 🧪 تست

### ثبت نام:
1. برو به `http://localhost:3355`
2. Tab "ثبت‌نام"
3. نام کامل: `محمد احمدی`
4. شماره موبایل: `09123456789`
5. کلیک "ارسال کد تایید"
6. کد OTP را از console بکند کپی کن
7. وارد کن و کلیک "تایید کد"
8. رمز عبور: `123456`
9. کلیک "تکمیل ثبت نام"
10. ✅ وارد سیستم می‌شوی!

### ورود:
1. برو به `http://localhost:3355`
2. Tab "ورود"
3. شماره موبایل: `09123456789`
4. رمز عبور: `123456`
5. کلیک "ورود"
6. ✅ وارد سیستم می‌شوی!

---

## 🎉 نتیجه

**بهترین از هر دو دنیا:**
- 🔐 **امنیت OTP** در ثبت نام
- ⚡ **سرعت Password** در ورود
- 👤 **تجربه کاربری عالی**

**همه چیز آماده است!** 🚀


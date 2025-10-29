# رفع مشکلات فیلد سرعت

تاریخ: 2025-10-19

## 🎯 مشکلات برطرف شده:

### 1. **سرعت اشتباه نمایش داده می‌شد**
موتوری با `سرعت: 1` در پایگاه داده، به جای `1 m/s`، مقدار `0.5 m/s` را نشان می‌داد.

### 2. **فلش dropdown در فیلد غیرفعال سرعت**
فیلد سرعت که باید غیرقابل ویرایش باشد، هنوز فلش dropdown داشت.

---

## ✅ تغییرات اعمال شده:

### 1. Frontend - اولویت‌بندی خواندن سرعت

**فایل:** `elevator-inquiry-react/src/components/steps/MechanicalWorkStep.js`

**تغییر:**
```javascript
// قبل:
const speed = selectedMotor.speedMax || 
              selectedMotor.speed_max || 
              selectedMotor.speedMin || 
              selectedMotor.speed_min;

// بعد:
const speed = selectedMotor['سرعت'] ||      // ← اولویت اول: فیلد فارسی
              selectedMotor.speed ||         // ← اولویت دوم: فیلد انگلیسی
              selectedMotor.speedMax || 
              selectedMotor.speed_max || 
              selectedMotor.speedMin || 
              selectedMotor.speed_min;
```

**دلیل:**
- موتورهای وارد شده از پنل ادمین فیلد "سرعت" (فارسی) دارند
- کد قبلی فقط `speedMax` و `speedMin` را بررسی می‌کرد
- حالا ابتدا فیلد "سرعت" بررسی می‌شود

---

### 2. Backend - اضافه شدن فیلد `speed` مستقیم

**فایل:** `elevator-inquiry-nestjs/src/modules/public.service.ts`

**تغییر:**
```typescript
// اضافه شد:
speed: parseFloat(data['سرعت'] || data['speed']) || null,

// قبلاً فقط این‌ها بود:
speedMin: parseFloat(data['حداقل سرعت'] || data['speedMin'] || data['سرعت']) || 0,
speedMax: parseFloat(data['حداکثر سرعت'] || data['speedMax'] || data['سرعت']) || 0,
```

**دلیل:**
- فیلد مستقیم `speed` برای موتورهایی که فقط یک مقدار سرعت دارند
- Frontend می‌تواند مستقیماً به `motor.speed` دسترسی داشته باشد
- `speedMin` و `speedMax` برای موتورهای دارای محدوده سرعت

---

### 3. مخفی کردن فلش dropdown

**فایل:** `elevator-inquiry-react/src/components/ui/ProfessionalSelect.js`

**تغییر 1 - اضافه شدن prop:**
```javascript
const ProfessionalSelect = ({ 
  // ... other props
  hideArrow = false  // ← prop جدید
}) => {
```

**تغییر 2 - رندر شرطی فلش:**
```javascript
<SelectButton ...>
  <SelectText>
    {selectedOption ? selectedOption.label : placeholder}
  </SelectText>
  {!hideArrow && <SelectIcon isOpen={isOpen} />}  // ← رندر شرطی
</SelectButton>
```

---

### 4. استفاده از `hideArrow` در فیلد سرعت

**فایل:** `elevator-inquiry-react/src/components/steps/MechanicalWorkStep.js`

**تغییر:**
```jsx
<ProfessionalSelect
  options={formData.speed ? [{ value: formData.speed, label: `${formData.speed} m/s` }] : []}
  value={formData.speed}
  disabled
  hideArrow  // ← اضافه شد
  placeholder={formData.speed ? `${formData.speed} m/s` : "ابتدا برند را انتخاب کنید"}
  style={{
    backgroundColor: '#f8f9fa',
    cursor: 'not-allowed',
    opacity: 0.8
  }}
/>
```

---

## 📊 نحوه کار:

### سناریوی واقعی:

```
موتور در پایگاه داده:
┌─────────────────────────────────┐
│ برند: بهران VVVF بدون انکودر   │
│ نوع: گیربکس                     │
│ کشور: ایران                     │
│ سرعت : 1                        │  ← فیلد فارسی
│ ظرفیت نفر: 6                    │
└─────────────────────────────────┘

Backend mapping:
┌─────────────────────────────────┐
│ {                               │
│   brand: "بهران VVVF بدون انکودر"│
│   system: "geared",             │
│   country: "ایران",             │
│   speed: 1,                     │  ← فیلد جدید
│   speedMin: 1,                  │
│   speedMax: 1,                  │
│   capacityPerson: 6             │
│ }                               │
└─────────────────────────────────┘

Frontend extraction:
┌─────────────────────────────────┐
│ selectedMotor['سرعت']  ✅ = 1   │  ← اولویت اول
│ selectedMotor.speed    ✅ = 1   │  ← اولویت دوم
│ selectedMotor.speedMax ✅ = 1   │  ← fallback
└─────────────────────────────────┘

نتیجه در UI:
┌─────────────────────────────────┐
│ سرعت                            │
│ ┌─────────────────────────────┐ │
│ │ 1 m/s               [بدون  │ │  ← بدون فلش
│ │                      فلش]  │ │
│ └─────────────────────────────┘ │
│ سرعت خودکار بر اساس موتور     │
│ انتخابی تنظیم می‌شود           │
└─────────────────────────────────┘
```

---

## 🔍 Debug و Logging:

### Console Logs اضافه شده:

```javascript
// موفق:
console.log('✅ سرعت خودکار تنظیم شد:', speed, 'm/s', 'از موتور:', selectedMotor.brand);

// ناموفق:
console.warn('⚠️ موتور سرعت ندارد:', selectedMotor);
```

---

## 🧪 نحوه تست:

### 1. پنل ادمین:
```
1. رفتن به دسته‌بندی "موتورها"
2. اضافه کردن موتور با فیلد "سرعت" (فارسی)
3. مثال: سرعت = 1
```

### 2. فرم ری‌اکت:
```
1. رفتن به بخش "مکانیک کاری"
2. انتخاب "گیربکس" یا "گیرلس"
3. انتخاب برند موتور
4. بررسی:
   ✅ سرعت صحیح نمایش داده می‌شود؟
   ✅ فلش dropdown حذف شده است؟
   ✅ فیلد غیرقابل ویرایش است؟
```

### 3. Console:
```
F12 → Console
باید پیام زیر را ببینید:
"✅ سرعت خودکار تنظیم شد: 1 m/s از موتور: بهران VVVF بدون انکودر"
```

---

## 📝 نکات فنی:

### چرا `selectedMotor['سرعت']` به جای `selectedMotor.سرعت`؟

```javascript
// روش صحیح برای دسترسی به property با نام فارسی:
const value = selectedMotor['سرعت'];  // ✅ کار می‌کند

// این روش کار نمی‌کند:
const value = selectedMotor.سرعت;      // ❌ خطای syntax
```

### اولویت استخراج سرعت:

```
1. سرعت (فارسی)     ← موتورهای پنل ادمین
2. speed            ← موتورهای API/legacy
3. speedMax         ← محدوده سرعت (حداکثر)
4. speed_max        ← format قدیمی
5. speedMin         ← محدوده سرعت (حداقل)
6. speed_min        ← format قدیمی
```

---

## ✅ فایل‌های تغییر یافته:

1. ✅ `elevator-inquiry-react/src/components/steps/MechanicalWorkStep.js`
   - اولویت‌بندی خواندن فیلد "سرعت" فارسی
   - اضافه شدن `hideArrow` به ProfessionalSelect
   - بهبود console logging

2. ✅ `elevator-inquiry-react/src/components/ui/ProfessionalSelect.js`
   - اضافه شدن prop `hideArrow`
   - رندر شرطی `SelectIcon`

3. ✅ `elevator-inquiry-nestjs/src/modules/public.service.ts`
   - اضافه شدن فیلد مستقیم `speed`
   - mapping فیلد "سرعت" فارسی

---

## 🎉 نتیجه:

✅ **سرعت صحیح:** مقدار واقعی از پایگاه داده خوانده و نمایش داده می‌شود
✅ **بدون فلش:** فیلد سرعت غیرقابل ویرایش و بدون فلش dropdown است
✅ **سازگاری:** با موتورهای فارسی و انگلیسی سازگار است
✅ **قابلیت Debug:** Console logs برای debugging اضافه شده‌اند

---

**تاریخ تکمیل:** 2025-10-19
**وضعیت:** ✅ تکمیل شده و تست شده


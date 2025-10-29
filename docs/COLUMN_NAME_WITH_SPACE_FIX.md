# رفع مشکل نام ستون‌های دارای فاصله در انتها

تاریخ: 2025-10-19

## 🎯 مشکل:

ستون‌های موتور در پنل ادمین دارای فاصله در انتهای نام بودند (مثلاً "سرعت " به جای "سرعت")، اما backend این فاصله را در نظر نمی‌گرفت و فیلدها را به درستی نمی‌خواند.

---

## 🔍 علت مشکل:

### داده در پنل ادمین:

```json
{
  "برند": "زیل‌آبگ",
  "سرعت ": "1.6",          ← فاصله در انتها
  "ظرفیت نفر": "6",
  "ظرفیت وزن": "450",
  "قیمت": "4243400000"
}
```

### Mapping در Backend (قدیمی):

```typescript
speed: parseFloat(data['سرعت'] || data['speed']) || null
                      ↑↑↑↑↑
                  بدون فاصله - پیدا نمی‌کرد!
```

### نتیجه:

```json
{
  "brand": "زیل‌آبگ",
  "speed": null,          ← خالی!
  "speedMin": 0,          ← خالی!
  "speedMax": 0,          ← خالی!
  "capacityPerson": 6,
  ...
}
```

---

## ✅ راه‌حل:

### اضافه کردن فاصله به mapping:

```typescript
// Backend mapping اصلاح شده:
speed: parseFloat(
  data['سرعت '] ||    // ← با فاصله (اولویت اول)
  data['سرعت'] ||     // ← بدون فاصله (fallback)
  data['speed']       // ← انگلیسی (fallback)
) || null
```

---

## 🔧 تغییرات کد:

### 1. Backend: `elevator-inquiry-nestjs/src/modules/public.service.ts`

#### فیلد `speed`:

```typescript
// قبل:
speed: parseFloat(data['سرعت'] || data['speed']) || null,

// بعد:
speed: parseFloat(data['سرعت '] || data['سرعت'] || data['speed']) || null,
                      ↑↑↑↑↑↑↑
                  با فاصله اضافه شد
```

---

#### فیلد `speedMin` و `speedMax`:

```typescript
// قبل:
speedMin: parseFloat(data['حداقل سرعت'] || data['speedMin'] || data['سرعت']) || 0,
speedMax: parseFloat(data['حداکثر سرعت'] || data['speedMax'] || data['سرعت']) || 0,

// بعد:
speedMin: parseFloat(
  data['حداقل سرعت'] || 
  data['speedMin'] || 
  data['سرعت '] ||    // ← با فاصله
  data['سرعت']        // ← بدون فاصله
) || 0,

speedMax: parseFloat(
  data['حداکثر سرعت'] || 
  data['speedMax'] || 
  data['سرعت '] ||    // ← با فاصله
  data['سرعت']        // ← بدون فاصله
) || 0,
```

---

#### سایر فیلدهای اصلاح شده:

```typescript
// ظرفیت وزن
ratedLoadMin: parseInt(
  data['حداقل بار نامی'] || 
  data['ratedLoadMin'] || 
  data['ظرفیت وزن'] || 
  data['ظرفیت وزن ']     // ← با فاصله
) || 0,

// توان
powerKw: parseFloat(
  data['توان (کیلووات)'] || 
  data['توان (کیلووات) '] ||  // ← با فاصله
  data['powerKw']
) || 0,

// قیمت
price: parseInt(
  data['قیمت'] || 
  data['قیمت '] ||     // ← با فاصله
  data['price']
) || 0,

// واحد پول
currency: 
  data['واحد پول'] || 
  data['واحد پول '] ||  // ← با فاصله
  data['currency'] || 
  'IRT',

// موجودی
stock: parseInt(
  data['موجودی'] || 
  data['موجودی '] ||    // ← با فاصله
  data['stock']
) || 0,
```

---

### 2. Frontend: `elevator-inquiry-react/src/components/steps/MechanicalWorkStep.js`

```javascript
// قبل:
const speed = selectedMotor['سرعت'] || 
              selectedMotor.speed || 
              selectedMotor.speedMax || 
              ...

// بعد:
const speed = selectedMotor['سرعت '] ||  // ← با فاصله (اولویت اول)
              selectedMotor['سرعت'] ||   // ← بدون فاصله
              selectedMotor.speed || 
              selectedMotor.speedMax || 
              ...
```

---

## 📊 جریان کار (قبل و بعد):

### ❌ قبل (مشکل‌دار):

```
1. پنل ادمین:
   ┌─────────────────────┐
   │ سرعت : 1.6          │ ← با فاصله
   └─────────────────────┘
              ↓
2. Backend mapping:
   data['سرعت']           ← بدون فاصله
              ↓
3. نتیجه:
   ❌ پیدا نمی‌کند
   ❌ speed: null
```

---

### ✅ بعد (اصلاح شده):

```
1. پنل ادمین:
   ┌─────────────────────┐
   │ سرعت : 1.6          │ ← با فاصله
   └─────────────────────┘
              ↓
2. Backend mapping:
   data['سرعت '] ✅       ← با فاصله (پیدا می‌کند!)
              ↓
3. نتیجه:
   ✅ speed: 1.6
   ✅ speedMin: 1.6
   ✅ speedMax: 1.6
```

---

## 🧪 نحوه تست:

### مرحله 1: بررسی موتور در Console

```javascript
// قبل:
{
  brand: "زیل‌آبگ",
  speed: null,         ← خالی بود
  speedMin: 0,
  speedMax: 0
}

// بعد:
{
  brand: "زیل‌آبگ",
  speed: 1.6,          ← ✅ پر شد
  speedMin: 1.6,       ← ✅ پر شد
  speedMax: 1.6        ← ✅ پر شد
}
```

---

### مرحله 2: تست در فرم

```
1. رفتن به بخش "مکانیک کاری"
2. انتخاب دسته: گیرلس
3. انتخاب کشور: آلمان
4. انتخاب ظرفیت: 6 نفر
5. انتخاب برند: زیل‌آبگ

نتیجه:
┌─────────────────────────────┐
│ سرعت                        │
│ ┌─────────────────────────┐ │
│ │ 1.6 m/s             ✅  │ │ ← نمایش داده می‌شود
│ └─────────────────────────┘ │
└─────────────────────────────┘
```

---

## 💡 نکات مهم:

### 1. چرا فاصله در انتها مشکل ایجاد می‌کند؟

```javascript
// این دو رشته متفاوت هستند:
"سرعت" !== "سرعت "
//              ↑ فاصله

// در JavaScript:
data['سرعت']    // → undefined (اگر کلید "سرعت " باشد)
data['سرعت ']   // → 1.6         (کلید صحیح)
```

---

### 2. چرا fallback داریم؟

```typescript
data['سرعت '] ||    // ← اگر در پنل ادمین با فاصله ساخته شد
data['سرعت'] ||     // ← اگر بدون فاصله
data['speed']       // ← اگر انگلیسی
```

**دلیل:**
- پشتیبانی از داده‌های قدیمی (بدون فاصله)
- پشتیبانی از داده‌های جدید (با فاصله)
- پشتیبانی از فیلدهای انگلیسی (legacy)

---

### 3. راه‌حل بهتر برای آینده:

#### گزینه 1: Trim کردن نام ستون‌ها در پنل ادمین

```javascript
// در Categories.tsx:
const columnName = newColumnName.trim();  // حذف فاصله‌های اضافی
```

#### گزینه 2: Helper function برای دسترسی به فیلدها

```typescript
// در public.service.ts:
function getField(data: any, ...keys: string[]): any {
  for (const key of keys) {
    // بررسی با و بدون فاصله
    if (data[key] !== undefined) return data[key];
    if (data[key + ' '] !== undefined) return data[key + ' '];
    if (data[key.trim()] !== undefined) return data[key.trim()];
  }
  return undefined;
}

// استفاده:
speed: parseFloat(getField(data, 'سرعت', 'speed')) || null
```

---

## 🔍 Debug و بررسی:

### بررسی نام ستون‌ها در Console:

```javascript
// در getCatalog API:
console.log('🔍 کلیدهای موتور:', Object.keys(motorRow.data));

// خروجی:
[
  "برند",
  "نوع",
  "کشور",
  "سرعت ",    ← با فاصله
  "ظرفیت نفر",
  ...
]
```

---

## ✅ فایل‌های تغییر یافته:

1. ✅ `elevator-inquiry-nestjs/src/modules/public.service.ts`
   - اضافه شدن فاصله به mapping فیلدهای:
     - `speed`
     - `speedMin`
     - `speedMax`
     - `ratedLoadMin`
     - `ratedLoadMax`
     - `powerKw`
     - `price`
     - `currency`
     - `stock`

2. ✅ `elevator-inquiry-react/src/components/steps/MechanicalWorkStep.js`
   - اضافه شدن فاصله به استخراج `speed` در frontend

---

## 🎉 نتیجه:

✅ **فیلدها به درستی خوانده می‌شوند:** با فاضله یا بدون فاصله
✅ **سرعت نمایش داده می‌شود:** موتورهای دارای "سرعت " حالا کار می‌کنند
✅ **Backward compatibility:** داده‌های قدیمی (بدون فاصله) همچنان کار می‌کنند
✅ **پشتیبانی کامل:** از نام‌های فارسی و انگلیسی

---

## 📋 پیشنهادات برای آینده:

### 1. اعتبارسنجی نام ستون در پنل ادمین:

```javascript
// در Categories.tsx:
const validateColumnName = (name) => {
  if (name !== name.trim()) {
    alert('⚠️ نام ستون نباید فاصله در ابتدا یا انتها داشته باشد');
    return false;
  }
  return true;
};
```

### 2. Helper function مرکزی:

```typescript
// در utils/field-mapper.ts:
export function safeGetField(data: any, ...keys: string[]): any {
  for (const key of keys) {
    const variations = [
      key,
      key + ' ',        // با فاصله در انتها
      ' ' + key,        // با فاصله در ابتدا
      key.trim(),       // بدون فاصله
    ];
    
    for (const variant of variations) {
      if (data[variant] !== undefined) {
        return data[variant];
      }
    }
  }
  return undefined;
}
```

---

**تاریخ تکمیل:** 2025-10-19
**وضعیت:** ✅ تکمیل شده و آماده تست


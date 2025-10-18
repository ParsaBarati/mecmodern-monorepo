# راهنمای سیستم فرمول‌ها

## 📋 خلاصه

سیستم فرمول‌ها برای محاسبه خودکار قطعات مورد نیاز آسانسور بر اساس ورودی‌های کاربر طراحی شده است. این سیستم فرمول‌های اکسل شما را به فرمول‌های قابل اجرا در backend تبدیل می‌کند.

## 🔧 معماری سیستم

### Backend (NestJS)

1. **Entity‌ها**:
   - `Formula`: ذخیره فرمول‌های محاسباتی
   - `LookupTable`: ذخیره جداول جستجو (مانند نگاشت نوع کاربری به ارتفاع طبقات)

2. **Module‌ها**:
   - `FormulaModule`: ماژول اصلی مدیریت فرمول‌ها
   - `FormulaService`: سرویس‌های CRUD و موتور محاسبه
   - `FormulaController`: API‌های ادمین (با احراز هویت)
   - `PublicFormulaController`: API‌های عمومی (بدون احراز هویت)

3. **Seed Data**:
   - `SeedFormulasService`: seed کردن فرمول‌های استخراج شده از اکسل
   - فایل `elevator-inquiry-nestjs/formulas-structure.json` حاوی 45 فرمول کلیدی

### Frontend

1. **Admin Panel** (`elevator-inquiry-admin`):
   - صفحه `/admin/formulas` برای مدیریت فرمول‌ها
   - امکان ایجاد، ویرایش، حذف فرمول‌ها و جداول جستجو
   - دسته‌بندی فرمول‌ها به 6 گروه

2. **React App** (`elevator-inquiry-react`):
   - فراخوانی API محاسبه: `POST /api/public/formulas/calculate-parts`
   - نمایش قطعات محاسبه شده به کاربر

## 📊 دسته‌بندی فرمول‌ها

فرمول‌ها به 6 دسته تقسیم شده‌اند:

1. **`building_info`**: اطلاعات ساختمان
   - مثال: محاسبه ارتفاع میانگین طبقات، طول چاله

2. **`part_selection`**: انتخاب قطعه
   - مثال: تعیین نوع ریل بر اساس ظرفیت

3. **`quantity_calculation`**: محاسبه تعداد
   - مثال: تعداد براکت‌ها، قلاب‌ها

4. **`price_lookup`**: جستجوی قیمت
   - جستجوی قیمت واحد از جداول lookup

5. **`total_price`**: محاسبه قیمت کل
   - مثال: تعداد × قیمت واحد

6. **`motor_matching`**: تطبیق موتور
   - بررسی تطابق موتور با مشخصات کاربر

## 🚀 نحوه استفاده

### 1. Seed کردن فرمول‌ها

در فایل `main.ts` یا `app.module.ts`، فرمول‌ها را seed کنید:

```typescript
// در main.ts
const seedFormulasService = app.get(SeedFormulasService);
await seedFormulasService.seedFormulas();
```

### 2. مدیریت فرمول‌ها از پنل ادمین

1. وارد `/admin/formulas` شوید
2. فرمول‌های موجود را مشاهده کنید
3. فرمول‌های جدید اضافه کنید یا موجودی را ویرایش کنید

### 3. فراخوانی API محاسبه در React

```javascript
// در صفحه React
const calculateParts = async (formData) => {
  const response = await fetch('http://localhost:5522/api/public/formulas/calculate-parts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      capacity: formData.capacity,          // ظرفیت (نفر)
      floors: formData.floors,              // تعداد توقف
      buildingType: formData.buildingType,  // نوع کاربری (مسکونی، اداری، ...)
      motorType: formData.motorType,        // نوع موتور (گیربکس، گیرلس)
      speed: formData.speed,                // سرعت (متر بر ثانیه)
      // ... سایر ورودی‌ها
    }),
  });

  const result = await response.json();
  
  if (result.success) {
    // result.data شامل:
    // - buildingInfo: اطلاعات ساختمان محاسبه شده
    // - parts: قطعات و تعداد/قیمت آنها
    // - userInputs: ورودی‌های کاربر
    console.log('Calculated parts:', result.data.parts);
  }
};
```

## 📐 نمونه فرمول‌های استخراج شده

### 1. ارتفاع میانگین طبقات
- **فرمول**: `HLOOKUP(C3,J3:U4,2,0)`
- **توضیح**: از جدول lookup برای یافتن ارتفاع بر اساس نوع کاربری
- **ورودی**: نوع کاربری ملک (مسکونی، اداری، تجاری، بیمارستان)
- **خروجی**: ارتفاع طبقات (3.6، 4.5، 6، 4.5)

### 2. طول چاله
- **فرمول**: `((C2-1)*C4)+6`
- **توضیح**: محاسبه طول چاله بر اساس تعداد توقف و ارتفاع طبقات
- **ورودی**: تعداد توقف، ارتفاع طبقات
- **خروجی**: طول چاله (متر)

### 3. انتخاب ریل
- **فرمول**: `IF(C1>=16, 'T16', IF(C1<=9, 'T5T9', 'T5T16'))`
- **توضیح**: انتخاب نوع ریل بر اساس ظرفیت
- **ورودی**: ظرفیت (نفر)
- **خروجی**: نوع ریل

### 4. تعداد ریل
- **فرمول**: `ROUNDUP(((C5/5)*2),0.1)`
- **توضیح**: محاسبه تعداد جفت ریل مورد نیاز
- **ورودی**: طول چاله
- **خروجی**: تعداد جفت ریل

## ⚙️ پیکربندی Formula Evaluation Engine

موتور محاسبه فرمول‌ها (`FormulaService`) از توابع اکسل پشتیبانی می‌کند:

- `IF(condition, trueValue, falseValue)`
- `AND(...conditions)`
- `OR(...conditions)`
- `ROUNDUP(value, decimals)`
- `ISNUMBER(value)`
- `SEARCH(text, withinText)`
- `VLOOKUP(value, table, colIndex, [rangeLookup])`
- `HLOOKUP(value, table, rowIndex, [rangeLookup])`

### افزودن توابع جدید

برای افزودن توابع اکسل جدید، متد مربوطه را به `FormulaService` اضافه کنید:

```typescript
// در FormulaService
private SUM(...values: number[]): number {
  return values.reduce((a, b) => a + b, 0);
}
```

سپس در `convertExcelFormulaToJS`:

```typescript
jsFormula = jsFormula.replace(/SUM\s*\(/gi, 'this.SUM(');
```

## 🔄 جریان کار

1. کاربر در صفحه React اطلاعات آسانسور را وارد می‌کند
2. React داده‌ها را به `/api/public/formulas/calculate-parts` ارسال می‌کند
3. `FormulaService.calculateParts()` فراخوانی می‌شود:
   a. فرمول‌های `building_info` را محاسبه می‌کند
   b. فرمول‌های `part_selection` را اجرا می‌کند
   c. فرمول‌های `quantity_calculation` را اجرا می‌کند
   d. فرمول‌های `price_lookup` را اجرا می‌کند
   e. فرمول‌های `total_price` را محاسبه می‌کند
4. نتایج به React برگردانده می‌شود
5. React قطعات محاسبه شده را به کاربر نمایش می‌دهد

## ⚠️ نکات مهم

1. **Mapping سلول‌ها**: در حال حاضر، تبدیل سلول‌های اکسل (مثل C1, C2) به متغیرهای context به‌صورت دستی در `convertExcelFormulaToJS` انجام می‌شود. برای فرمول‌های پیچیده‌تر، ممکن است نیاز باشد این mapping را گسترش دهید.

2. **Lookup Tables**: جداول جستجو باید قبل از استفاده از فرمول‌ها در دیتابیس seed شوند. فعلاً دو جدول seed می‌شوند:
   - `buildingTypeToFloorHeight`
   - `railSelection`

3. **عملکرد Async**: برخی از توابع اکسل (مثل VLOOKUP، HLOOKUP) که به دیتابیس دسترسی دارند، async هستند. مطمئن شوید از `await` استفاده می‌کنید.

4. **خطاها**: فرمول‌های نادرست یا داده‌های ناقص ممکن است منجر به خطا شوند. از try-catch برای مدیریت خطاها استفاده کنید.

5. **تست**: قبل از استفاده در production، فرمول‌ها را با داده‌های واقعی تست کنید تا مطمئن شوید نتایج صحیح هستند.

## 📝 مثال کامل

```typescript
// ورودی کاربر
const userInputs = {
  capacity: 10,           // 10 نفره
  floors: 9,              // 9 توقف
  buildingType: 'مسکونی', // مسکونی
  motorType: 'گیرلس چینی',
  speed: 1.6,             // 1.6 متر بر ثانیه
  // ...
};

// فراخوانی API
const result = await calculateParts(userInputs);

// خروجی
{
  success: true,
  data: {
    buildingInfo: {
      floorHeight: 3.6,     // محاسبه شده از HLOOKUP
      pitDepth: 34.8,       // محاسبه شده از ((9-1)*3.6)+6
    },
    parts: {
      'ریل': {
        itemName: 'ریل T5T16 کشش سرد تیغه 90 چین',
        quantity: 14,       // ROUNDUP(((34.8/5)*2),0.1)
        unitPrice: 84000000,
        totalPrice: 1176000000,
      },
      'براکت کابین': {
        itemName: 'براکت کابین T16',
        quantity: 46,       // (14*3)+4
        unitPrice: 900000,
        totalPrice: 41400000,
      },
      // ... سایر قطعات
    },
    userInputs: { ... }
  }
}
```

## 🎯 مراحل بعدی

برای کامل کردن سیستم:

1. **تکمیل Mapping**: تمام سلول‌های اکسل را به متغیرهای context نگاشت دهید
2. **بهینه‌سازی Lookup**: جداول lookup بیشتری از اکسل استخراج و seed کنید
3. **UI یکپارچه**: نتایج محاسبات را در صفحه React به‌صورت زیبا نمایش دهید
4. **تست**: تست‌های واحد و یکپارچگی برای فرمول‌ها بنویسید
5. **مستندسازی**: فرمول‌های بیشتری را مستند کنید

---

**نویسنده**: سیستم هوش مصنوعی  
**تاریخ**: 2024


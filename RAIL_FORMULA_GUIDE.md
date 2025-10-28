# راهنمای فرمول‌های ریل

## خلاصه اجرا ✅

فرمول‌های ریل با موفقیت ایجاد شد!

## چه چیزی ساخته شد؟

### 1️⃣ دسته‌بندی: ریل
- **نام**: ریل
- **بخش نمایش**: door_rail (در و ریل)
- **ستون‌ها**:
  - نوع
  - برند
  - مدل
  - کشور
  - **واحد** (متر، شاخه و غیره)
  - **قیمت واحد**
  - واحد پول
  - موجودی
  - یادداشت

### 2️⃣ مولفه‌ها (4 عدد)

#### مولفه 1: selectedRailUnit
```json
{
  "name": "selectedRailUnit",
  "label": "واحد ریل",
  "sourceType": "category",
  "sourceConfig": {
    "categoryId": 2,
    "field": "واحد"
  },
  "usageType": "display",
  "displaySection": "summary",
  "displayFormat": "واحد: {value}"
}
```

#### مولفه 2: selectedRailUnitPrice
```json
{
  "name": "selectedRailUnitPrice",
  "label": "قیمت واحد ریل",
  "unit": "تومان",
  "sourceType": "category",
  "sourceConfig": {
    "categoryId": 2,
    "field": "قیمت واحد"
  },
  "usageType": "formula"
}
```

#### مولفه 3: railQuantity
```json
{
  "name": "railQuantity",
  "label": "تعداد ریل",
  "sourceType": "formula",
  "sourceConfig": {
    "formulaId": 3
  },
  "usageType": "both",
  "displaySection": "summary",
  "displayFormat": "تعداد: {value}"
}
```

#### مولفه 4: railTotalPrice
```json
{
  "name": "railTotalPrice",
  "label": "قیمت کل ریل",
  "unit": "تومان",
  "sourceType": "formula",
  "sourceConfig": {
    "formulaId": 4
  },
  "usageType": "display",
  "displaySection": "summary",
  "displayFormat": "قیمت کل ریل: {value} {unit}"
}
```

### 3️⃣ فرمول‌ها (2 عدد)

#### فرمول 1: محاسبه تعداد ریل
```
Formula: ROUNDUP((pitDepth * 2), 0.1)
```
- **ورودی**: `pitDepth` (طول چاله از فرمول قبلی)
- **محاسبه**: دو برابر طول چاله، گرد شده به یک رقم اعشار
- **خروجی**: `railQuantity`
- **Priority**: 3

#### فرمول 2: محاسبه قیمت کل ریل
```
Formula: railQuantity * selectedRailUnitPrice
```
- **ورودی**: 
  - `railQuantity` (از فرمول 1)
  - `selectedRailUnitPrice` (از دسته‌بندی ریل)
- **محاسبه**: تعداد × قیمت واحد
- **خروجی**: `railTotalPrice`
- **Priority**: 5

---

## زنجیره محاسبات 🔗

```
1. pitDepth (از seed قبلی)
   └──> 2. railQuantity = ROUNDUP((pitDepth * 2), 0.1)
        ├──> نمایش در بخش خلاصه
        └──> 3. railTotalPrice = railQuantity × selectedRailUnitPrice
             └──> نمایش در بخش خلاصه
```

---

## نمایش در صفحه کاربر (بخش خلاصه) 📊

در بخش **خلاصه و ارسال**، موارد زیر نمایش داده می‌شود:

1. **واحد ریل**: (مثلاً "متر" یا "شاخه")
2. **تعداد ریل**: محاسبه شده (مثلاً 3.6)
3. **قیمت کل ریل**: محاسبه شده (مثلاً 5,400,000 تومان)

---

## مثال عملی 🧮

فرض کنید:
- `buildingType` = "مسکونی"
- `speed` = 1.0 m/s
- ریل انتخاب شده: قیمت واحد = 1,500,000 تومان، واحد = "متر"

### مراحل محاسبه:

1. **floorHeight** = LOOKUP("مسکونی") = **3.0 متر**

2. **pitDepth** = MAX(1.5 + (3.0 × 0.3), IF(1.0 > 1.6, 2.5, 1.8)) = **2.4 متر**

3. **railQuantity** = ROUNDUP((2.4 × 2), 0.1) = **4.8**

4. **selectedRailUnitPrice** = 1,500,000 تومان (از دسته‌بندی)

5. **railTotalPrice** = 4.8 × 1,500,000 = **7,200,000 تومان**

### نمایش در صفحه خلاصه:
```
واحد: متر
تعداد: 4.8
قیمت کل ریل: 7,200,000 تومان
```

---

## نحوه استفاده 🎯

### 1. افزودن داده به دسته‌بندی ریل

در Admin Panel:
1. برو به `/admin/category/2` (دسته‌بندی ریل)
2. افزودن ردیف جدید:
   - **نوع**: T50
   - **برند**: (برند)
   - **مدل**: (مدل)
   - **کشور**: (کشور)
   - **واحد**: متر
   - **قیمت واحد**: 1500000
   - **واحد پول**: تومان
   - ذخیره

### 2. تست API

```bash
POST /api/public/calculate-parts
{
  "capacity": 630,
  "floors": 5,
  "buildingType": "مسکونی",
  "speed": 1.0,
  "selectedRailId": 1
}
```

**پاسخ**:
```json
{
  "summary": {
    "selectedRailUnit": "متر",
    "railQuantity": 4.8,
    "railTotalPrice": 7200000
  }
}
```

---

## مشاهده در Admin Panel 👀

### مولفه‌ها:
`/admin/components`

شما باید ببینید:
- selectedRailUnit
- selectedRailUnitPrice  
- railQuantity
- railTotalPrice

### فرمول‌ها:
`/admin/formulas`

شما باید ببینید:
- محاسبه تعداد ریل (Formula #3)
- محاسبه قیمت کل ریل (Formula #4)

### دسته‌بندی:
`/admin/category/2`

دسته‌بندی ریل با ستون‌های مورد نیاز

---

## Priority ها ⚠️

اولویت محاسبات:
- **0**: ورودی‌های کاربر (buildingType, floors, speed)
- **1**: floorHeight
- **2**: pitDepth
- **3**: railQuantity, selectedRailUnit, selectedRailUnitPrice
- **5**: railTotalPrice

این ترتیب تضمین می‌کند که هر فرمول بعد از وابستگی‌هایش اجرا شود.

---

## نکات مهم 💡

1. **واحد ریل**: از دسته‌بندی خوانده می‌شود (نه هاردکد)
2. **قیمت واحد**: از دسته‌بندی خوانده می‌شود
3. **تعداد ریل**: دو برابر طول چاله (گرد شده)
4. **قیمت کل**: خودکار محاسبه می‌شود

---

## عیب‌یابی 🔧

### مشکل: railTotalPrice = 0
**علت**: احتمالاً ریل انتخاب نشده یا قیمت واحد صفر است

**راه‌حل**: 
- مطمئن شوید در API، `selectedRailId` ارسال شده
- مطمئن شوید در دسته‌بندی ریل، قیمت واحد پر شده

### مشکل: railQuantity نمایش نمی‌شود
**علت**: pitDepth محاسبه نشده

**راه‌حل**:
- اطمینان حاصل کنید فرمول‌های پایه اجرا شده‌اند
- `buildingType` و `speed` باید ارسال شوند

---

## فایل‌های مرتبط 📁

- **Seed Script**: `elevator-inquiry-nestjs/seeds/seed-rail-formulas.ts`
- **Database Config**: `elevator-inquiry-nestjs/src/config/database.config.ts`
- **Component Entity**: `elevator-inquiry-nestjs/src/entities/component.entity.ts`
- **Formula Entity**: `elevator-inquiry-nestjs/src/entities/formula.entity.ts`

---

**همه چیز آماده است! 🎉**

فرمول‌های ریل اکنون به صورت کامل دینامیک هستند و در بخش خلاصه نمایش داده می‌شوند.


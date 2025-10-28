# راهنمای انتقال فرمول‌ها به سیستم مولفه‌ها

این راهنما نحوه تبدیل دو فرمول موجود به سیستم جدید مولفه-فرمول را نشان می‌دهد.

## فرمول 1: ارتفاع میانگین طبقات (floorHeight)

### تحلیل فرمول فعلی:
- **ورودی**: `buildingType` (نوع کاربری: مسکونی، اداری، تجاری)
- **خروجی**: ارتفاع میانگین طبقات به متر
- **منطق**: جستجو در جدول lookup بر اساس نوع کاربری

### مراحل پیاده‌سازی:

#### مرحله 1: ایجاد مولفه ورودی (buildingType)
```json
{
  "name": "buildingType",
  "label": "نوع کاربری ساختمان",
  "unit": "",
  "description": "نوع کاربری ساختمان (مسکونی، اداری، تجاری)",
  "sourceType": "userInput",
  "sourceConfig": {
    "fieldName": "buildingType"
  },
  "usageType": "formula",
  "isActive": true,
  "priority": 0
}
```

#### مرحله 2: ایجاد Lookup Table
در صفحه `/admin/formulas` تب "جداول جستجو":
```json
{
  "name": "buildingTypeHeights",
  "description": "ارتفاع پیش‌فرض طبقات بر اساس نوع کاربری",
  "data": {
    "مسکونی": 3.0,
    "اداری": 3.6,
    "تجاری": 4.0
  },
  "isActive": true
}
```

#### مرحله 3: ایجاد مولفه خروجی (floorHeight)
```json
{
  "name": "floorHeight",
  "label": "ارتفاع میانگین طبقات",
  "unit": "متر",
  "description": "ارتفاع میانگین طبقات محاسبه شده بر اساس نوع کاربری",
  "sourceType": "formula",
  "sourceConfig": {
    "formulaId": 1  // ID فرمول که در مرحله بعد ایجاد می‌شود
  },
  "usageType": "both",
  "displaySection": "building_info",
  "displayFormat": "ارتفاع طبقات: {value} {unit}",
  "isActive": true,
  "priority": 1
}
```

#### مرحله 4: ایجاد فرمول
در صفحه `/admin/formulas`:
```json
{
  "name": "محاسبه ارتفاع میانگین طبقات",
  "formula": "LOOKUP(buildingType, 'buildingTypeHeights')",
  "description": "جستجوی ارتفاع طبقه بر اساس نوع کاربری ساختمان",
  "targetSection": "building_info",
  "targetField": "floorHeight",
  "variableMappings": {
    "buildingType": {
      "source": "userInput",
      "description": "نوع کاربری ساختمان از فرم کاربر"
    }
  },
  "calculationType": "lookup",
  "isActive": true,
  "priority": 1
}
```

---

## فرمول 2: طول چاله آسانسور (pitDepth)

### تحلیل فرمول فعلی:
- **ورودی**: 
  - اگر کاربر مقدار بدهد → استفاده از آن
  - در غیر این صورت → محاسبه بر اساس `floors` و `floorHeight`
- **فرمول پیشنهادی**: `1.5 + (floorHeight * 0.3)`
  - یا بر اساس سرعت: `IF(speed <= 1.0, 1.5, 2.0)`

### مراحل پیاده‌سازی:

#### مرحله 1: ایجاد مولفه‌های ورودی

**مولفه 1: floors**
```json
{
  "name": "floors",
  "label": "تعداد طبقات",
  "unit": "طبقه",
  "description": "تعداد کل طبقات ساختمان",
  "sourceType": "userInput",
  "sourceConfig": {
    "fieldName": "floors"
  },
  "usageType": "both",
  "displaySection": "building_info",
  "displayFormat": "{value} {unit}",
  "isActive": true,
  "priority": 0
}
```

**مولفه 2: floorHeight** (از مرحله قبل)

**مولفه 3: speed**
```json
{
  "name": "speed",
  "label": "سرعت آسانسور",
  "unit": "متر بر ثانیه",
  "description": "سرعت حرکت کابین",
  "sourceType": "userInput",
  "sourceConfig": {
    "fieldName": "speed"
  },
  "usageType": "formula",
  "isActive": true,
  "priority": 0
}
```

#### مرحله 2: ایجاد مولفه خروجی (pitDepth)
```json
{
  "name": "pitDepth",
  "label": "طول چاله آسانسور",
  "unit": "متر",
  "description": "عمق چاله مورد نیاز برای نصب آسانسور",
  "sourceType": "formula",
  "sourceConfig": {
    "formulaId": 2  // ID فرمول که در مرحله بعد ایجاد می‌شود
  },
  "usageType": "both",
  "displaySection": "building_info",
  "displayFormat": "عمق چاله: {value} {unit}",
  "isActive": true,
  "priority": 2
}
```

#### مرحله 3: ایجاد فرمول

**گزینه A: بر اساس سرعت (ساده)**
```json
{
  "name": "محاسبه طول چاله آسانسور (بر اساس سرعت)",
  "formula": "IF(speed <= 1.0, 1.5, IF(speed <= 2.0, 2.0, 2.5))",
  "description": "محاسبه عمق چاله بر اساس سرعت آسانسور",
  "targetSection": "building_info",
  "targetField": "pitDepth",
  "variableMappings": {
    "speed": {
      "source": "userInput",
      "description": "سرعت آسانسور از فرم کاربر"
    }
  },
  "calculationType": "conditional",
  "isActive": true,
  "priority": 2
}
```

**گزینه B: بر اساس ارتفاع طبقه (پیچیده‌تر)**
```json
{
  "name": "محاسبه طول چاله آسانسور (بر اساس ارتفاع)",
  "formula": "ROUND(1.5 + (floorHeight * 0.3), 2)",
  "description": "محاسبه عمق چاله بر اساس ارتفاع میانگین طبقات",
  "targetSection": "building_info",
  "targetField": "pitDepth",
  "variableMappings": {
    "floorHeight": {
      "source": "calculated",
      "description": "ارتفاع محاسبه شده از فرمول قبلی"
    }
  },
  "calculationType": "arithmetic",
  "isActive": true,
  "priority": 2
}
```

**گزینه C: ترکیبی (پیشنهادی)**
```json
{
  "name": "محاسبه طول چاله آسانسور (ترکیبی)",
  "formula": "MAX(1.5 + (floorHeight * 0.3), IF(speed > 1.6, 2.5, 1.8))",
  "description": "محاسبه عمق چاله با در نظر گرفتن هم سرعت و هم ارتفاع",
  "targetSection": "building_info",
  "targetField": "pitDepth",
  "variableMappings": {
    "floorHeight": {
      "source": "calculated",
      "description": "ارتفاع محاسبه شده"
    },
    "speed": {
      "source": "userInput",
      "description": "سرعت آسانسور"
    }
  },
  "calculationType": "arithmetic",
  "isActive": true,
  "priority": 2
}
```

---

## خلاصه ترتیب اجرا

### اولویت‌ها (Priority):
1. **Priority 0**: مولفه‌های ورودی کاربر
   - `buildingType`
   - `floors`
   - `speed`

2. **Priority 1**: فرمول اول و مولفه خروجی آن
   - فرمول: محاسبه `floorHeight`
   - مولفه: `floorHeight` (برای استفاده در فرمول‌های بعدی)

3. **Priority 2**: فرمول دوم که به خروجی فرمول اول وابسته است
   - فرمول: محاسبه `pitDepth`
   - مولفه: `pitDepth`

---

## نکات مهم ⚠️

1. **ترتیب ایجاد**:
   - ابتدا Lookup Table
   - سپس مولفه‌های ورودی
   - بعد فرمول اول
   - سپس مولفه خروجی اول (floorHeight)
   - بعد فرمول دوم
   - در نهایت مولفه خروجی دوم (pitDepth)

2. **Priority مهم است**: 
   - Priority کمتر = اجرا زودتر
   - اطمینان حاصل کنید floorHeight قبل از pitDepth محاسبه شود

3. **sourceConfig در مولفه‌ها**:
   - برای `sourceType: "formula"` باید `formulaId` را پر کنید
   - بعد از ایجاد فرمول، ID آن را در مولفه مربوطه قرار دهید

4. **variableMappings در فرمول‌ها**:
   - مشخص کنید هر متغیر از کجا می‌آید
   - `source: "calculated"` برای استفاده از مولفه‌های محاسبه شده قبلی

---

## توابع موجود در فرمول‌ها

- `LOOKUP(key, tableName)`: جستجو در lookup table
- `IF(condition, trueValue, falseValue)`: شرط
- `ROUND(value, decimals)`: گرد کردن
- `MAX(value1, value2, ...)`: بیشترین مقدار
- `MIN(value1, value2, ...)`: کمترین مقدار
- و عملگرهای ریاضی: `+`, `-`, `*`, `/`, `()`

---

## نمونه استفاده در API

بعد از پیاده‌سازی، API به صورت خودکار این فرمول‌ها را اجرا می‌کند:

```json
POST /api/public/calculate-parts
{
  "capacity": 630,
  "floors": 5,
  "buildingType": "مسکونی",
  "speed": 1.0
}
```

**پاسخ**:
```json
{
  "buildingInfo": {
    "floors": 5,
    "floorHeight": 3.0,
    "pitDepth": 1.8
  }
}
```

---

## چک‌لیست نهایی ✅

- [ ] ایجاد Lookup Table برای `buildingTypeHeights`
- [ ] ایجاد مولفه `buildingType` (userInput)
- [ ] ایجاد مولفه `floors` (userInput)
- [ ] ایجاد مولفه `speed` (userInput)
- [ ] ایجاد فرمول محاسبه `floorHeight`
- [ ] ایجاد مولفه `floorHeight` (formula) و لینک به فرمول
- [ ] ایجاد فرمول محاسبه `pitDepth`
- [ ] ایجاد مولفه `pitDepth` (formula) و لینک به فرمول
- [ ] تست کردن با API

---

**نکته**: همه این‌ها را از طریق Admin Panel (`/admin/components` و `/admin/formulas`) می‌توانید انجام دهید، بدون نیاز به کد نویسی! 🎉


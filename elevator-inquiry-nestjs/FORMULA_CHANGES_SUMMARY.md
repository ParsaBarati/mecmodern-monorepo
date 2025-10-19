# خلاصه تغییرات فرمول‌ها

## تاریخ تغییرات
**تاریخ:** 2025-10-19

## توضیحات
فرمول‌های موجود در فایل `formulas-structure.json` از فرمت اکسل (با استفاده از مراجع سلول مانند C1، C2 و غیره) به فرمول‌های مبتنی بر نام مولفه‌ها (مانند capacity، floors و غیره) تبدیل شدند.

## آمار کلی
- **تعداد کل فرمول‌ها:** 45
- **دسته‌بندی‌ها:**
  - اطلاعات ساختمان (building_info): 2 فرمول
  - انتخاب قطعه (part_selection): 7 فرمول
  - محاسبه تعداد (quantity_calculation): 9 فرمول
  - جستجوی قیمت (price_lookup): 13 فرمول
  - محاسبه قیمت کل (total_price): 13 فرمول
  - تطبیق موتور (motor_matching): 1 فرمول

## نمونه‌های تبدیل

### 1. فرمول‌های محاسباتی ساده

#### قبل:
```excel
((C2-1)*C4)+6
```

#### بعد:
```javascript
((floors-1)*floorHeight)+6
```

**توضیح:** `C2` به `floors` و `C4` به `floorHeight` تبدیل شد.

---

### 2. فرمول‌های شرطی (IF)

#### قبل:
```excel
IF(C1>=16, 'T5T16', IF(C1<=9, 'T5T9', 'T5T16 کشش سرد تیغه 90 چین'))
```

#### بعد:
```javascript
if(capacity>=16, 'T5T16', if(capacity<=9, 'T5T9', 'T5T16 کشش سرد تیغه 90 چین'))
```

**توضیح:** `C1` به `capacity` تبدیل شد و `IF` به `if` تغییر یافت.

---

### 3. فرمول‌های جستجو (VLOOKUP)

#### قبل:
```excel
VLOOKUP(Kesheshi!B13,'ریل و خرده‌ریز'!B2:E15,3,0)
```

#### بعد:
```javascript
lookup(railName, railPriceTable, 'unitPrice')
```

**توضیح:** VLOOKUP به تابع `lookup` ساده‌تر با سه پارامتر (کلید، جدول، فیلد) تبدیل شد.

---

### 4. فرمول‌های ترکیبی (SEARCH + ISNUMBER + IF)

#### قبل:
```excel
IF(ISNUMBER(SEARCH("T5T9", B13)), "براکت کابین T9", "براکت کابین T16")
```

#### بعد:
```javascript
if(contains(railName, 'T5T9'), 'براکت کابین T9', 'براکت کابین T16')
```

**توضیح:** ترکیب پیچیده ISNUMBER و SEARCH به تابع ساده `contains` تبدیل شد.

---

### 5. فرمول‌های منطقی (AND)

#### قبل:
```excel
IF(AND(H2=Kesheshi!$C$6, I2=Kesheshi!$F$1, L2=Kesheshi!$C$1, N2=Kesheshi!$F$6), 1, 0)
```

#### بعد:
```javascript
and(motorSystem == selectedMotorSystem, motorRatio == selectedMotorRatio, motorCapacity == capacity, motorSpeed == speed)
```

**توضیح:** مراجع سلول به نام متغیرهای معنی‌دار تبدیل شدند.

---

### 6. فرمول‌های ROUNDUP

#### قبل:
```excel
ROUNDUP(((C5/5)*2),0.1)
```

#### بعد:
```javascript
roundup(((pitDepth/5)*2), 0.1)
```

**توضیح:** `C5` به `pitDepth` تبدیل شد.

---

### 7. فرمول‌های HLOOKUP

#### قبل:
```excel
HLOOKUP(C3,J3:U4,2,0)
```

#### بعد:
```javascript
lookup(buildingType, buildingTypeToFloorHeight)
```

**توضیح:** HLOOKUP به `lookup` ساده‌تر تبدیل شد.

## Mapping کامل سلول‌های اکسل به مولفه‌ها

### ورودی‌های اصلی
| سلول اکسل | نام مولفه | توضیح |
|-----------|-----------|-------|
| C1 | capacity | ظرفیت |
| C2 | floors | تعداد طبقات |
| C3 | buildingType | نوع کاربری ملک |
| C4 | floorHeight | ارتفاع طبقات |
| C5 | pitDepth | طول چاله |
| C6 | motorType | نوع موتور |
| C7 | speed | سرعت |
| F1 | motorRatio | نسبت موتور |

### خروجی‌های محاسبه شده (نمونه)
| سلول اکسل | نام مولفه | توضیح |
|-----------|-----------|-------|
| B13 | railName | نام ریل |
| C13 | railQuantity | تعداد ریل |
| E13 | railUnitPrice | قیمت واحد ریل |
| F13 | railTotalPrice | قیمت کل ریل |
| B14 | cabinBracketName | نام براکت کابین |
| C14 | cabinBracketQuantity | تعداد براکت کابین |
| E14 | cabinBracketUnitPrice | قیمت واحد براکت کابین |
| F14 | cabinBracketTotalPrice | قیمت کل براکت کابین |

## توابع جدید

### `lookup(key, table, field)`
جایگزین VLOOKUP/HLOOKUP اکسل
- **key**: کلید جستجو
- **table**: نام جدول
- **field**: نام فیلد مورد نظر

**مثال:**
```javascript
lookup(railName, railPriceTable, 'unitPrice')
```

---

### `if(condition, trueValue, falseValue)`
جایگزین IF اکسل

**مثال:**
```javascript
if(capacity >= 16, 'T5T16', 'T5T9')
```

---

### `and(...conditions)`
جایگزین AND اکسل

**مثال:**
```javascript
and(motorSystem == 'gearless', capacity >= 10)
```

---

### `contains(text, search)`
جایگزین ISNUMBER(SEARCH(...)) اکسل

**مثال:**
```javascript
contains(railName, 'T5T9')
```

---

### `roundup(value, decimals)`
جایگزین ROUNDUP اکسل

**مثال:**
```javascript
roundup(((pitDepth/5)*2), 0.1)
```

## مزایای تبدیل

### 1. خوانایی بهتر
فرمول‌ها اکنون خودتوضیح هستند و نیازی به دانستن mapping سلول‌ها نیست.

**قبل:** `C13*E13` → معنی واضح نیست  
**بعد:** `railQuantity * railUnitPrice` → کاملاً واضح است

### 2. قابل نگهداری
تغییر و به‌روزرسانی فرمول‌ها بسیار آسان‌تر شده است.

### 3. مستقل از اکسل
دیگر نیازی به فایل اکسل برای فهم فرمول‌ها نیست.

### 4. قابل تست
می‌توان فرمول‌ها را مستقل و به صورت unit test تست کرد.

### 5. مستندسازی خودکار
نام مولفه‌ها به‌عنوان مستندات عمل می‌کنند.

### 6. کاهش خطا
کمتر احتمال دارد که در mapping سلول‌ها اشتباه شود.

### 7. قابلیت جستجو
جستجوی فرمول‌هایی که از یک مولفه خاص استفاده می‌کنند بسیار آسان‌تر است.

## نحوه استفاده

### 1. Seed کردن فرمول‌ها در دیتابیس
```bash
cd elevator-inquiry-nestjs
npm run start:dev
```

سپس در پنل ادمین روی دکمه "📥 بارگذاری فرمول‌های اکسل" کلیک کنید.

### 2. مشاهده فرمول‌ها
در پنل ادمین، به بخش "مدیریت فرمول‌ها" بروید. در ستون "فرمول" می‌توانید فرمول‌های جدید را مشاهده کنید.

## فایل‌های تغییر یافته
1. `elevator-inquiry-nestjs/formulas-structure.json` - فرمول‌ها به‌روزرسانی شدند
2. `elevator-inquiry-nestjs/FORMULA_COMPONENT_MAPPING.md` - راهنمای mapping
3. `elevator-inquiry-nestjs/FORMULA_CHANGES_SUMMARY.md` - این فایل

## مراحل بعدی (اختیاری)
1. ✅ تبدیل فرمول‌ها به مولفه‌ها
2. 🔄 پیاده‌سازی engine اجرای فرمول‌ها (در صورت نیاز)
3. 🔄 ایجاد validator برای فرمول‌ها
4. 🔄 ایجاد تست‌های واحد برای فرمول‌ها

## نتیجه‌گیری
تمام 45 فرمول با موفقیت از فرمت اکسل به فرمت مبتنی بر مولفه تبدیل شدند. این تبدیل باعث می‌شود سیستم خواناتر، قابل نگهداری‌تر و مستقل از اکسل باشد.


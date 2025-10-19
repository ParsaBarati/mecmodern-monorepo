# تبدیل فرمول‌ها از اکسل به مولفه‌ها

## Mapping سلول‌های اکسل به مولفه‌ها

### ورودی‌های اصلی (Input Parameters)
- `C1` → `capacity` (ظرفیت)
- `C2` → `floors` (تعداد طبقات/توقف)
- `C3` → `buildingType` (نوع کاربری ملک)
- `C4` → `floorHeight` (ارتفاع طبقات)
- `C5` → `pitDepth` (طول چاله)
- `C6` → `motorType` (نوع موتور)
- `C7` → `speed` (سرعت)
- `F1` → `motorRatio` (نسبت موتور)

### خروجی‌های محاسبه شده (Calculated Outputs)
- `B13` → `railName` (نام ریل)
- `C13` → `railQuantity` (تعداد ریل)
- `E13` → `railUnitPrice` (قیمت واحد ریل)
- `F13` → `railTotalPrice` (قیمت کل ریل)
- `B14` → `cabinBracketName` (نام براکت کابین)
- `C14` → `cabinBracketQuantity` (تعداد براکت کابین)
- `E14` → `cabinBracketUnitPrice` (قیمت واحد براکت کابین)
- `F14` → `cabinBracketTotalPrice` (قیمت کل براکت کابین)
- `B15` → `counterweightBracketName` (نام براکت وزنه)
- `C15` → `counterweightBracketQuantity` (تعداد براکت وزنه)
- و غیره...

## تبدیل فرمول‌ها

### مثال 1: فرمول ساده محاسباتی
**قبل:** `((C2-1)*C4)+6`
**بعد:** `((floors-1)*floorHeight)+6`

### مثال 2: فرمول IF
**قبل:** `IF(C1>=16, 'T5T16', 'T5T9')`
**بعد:** `if(capacity>=16, 'T5T16', 'T5T9')`

### مثال 3: فرمول VLOOKUP
**قبل:** `VLOOKUP(B13,'ریل و خرده‌ریز'!B2:E15,3,0)`
**بعد:** `lookup(railName, railPriceTable, 'unitPrice')`

### مثال 4: فرمول SEARCH و ISNUMBER
**قبل:** `IF(ISNUMBER(SEARCH("T9", B14)), "براکت کابین T9", "براکت کابین T16")`
**بعد:** `if(contains(cabinBracketName, 'T9'), 'براکت کابین T9', 'براکت کابین T16')`

### مثال 5: فرمول AND
**قبل:** `IF(AND(H2=C6, I2=F1, L2=C1, N2=F6), 1, 0)`
**بعد:** `and(motorSystem == selectedMotorSystem, motorRatio == selectedMotorRatio, motorCapacity == capacity, motorSpeed == speed)`

## توابع جدید

### `lookup(key, table, field)`
جایگزین VLOOKUP/HLOOKUP اکسل
- `key`: کلید جستجو
- `table`: نام جدول
- `field`: نام فیلد مورد نظر

### `if(condition, trueValue, falseValue)`
جایگزین IF اکسل

### `and(...conditions)`
جایگزین AND اکسل

### `contains(text, search)`
جایگزین ISNUMBER(SEARCH(...)) اکسل

### `roundup(value, decimals)`
جایگزین ROUNDUP اکسل

## مزایا

1. **خوانایی بهتر**: فرمول‌ها به جای سلول‌های اکسل، نام مولفه‌ها را استفاده می‌کنند
2. **قابل نگهداری**: تغییرات آسان‌تر است
3. **مستقل از اکسل**: دیگر نیاز به فایل اکسل نیست
4. **قابل تست**: می‌توان فرمول‌ها را مستقل تست کرد
5. **مستندسازی خودکار**: نام مولفه‌ها معنی فرمول را واضح می‌کنند


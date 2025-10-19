# رفع مشکل نمایش سرعت پس از انتخاب موتور

تاریخ: 2025-10-19

## 🎯 مشکل:

پس از انتخاب برند موتور، سرعت آن در فیلد "سرعت" نمایش داده نمی‌شد، در حالی که موتور دارای سرعت بود.

---

## 🔍 علت مشکل:

### تفاوت بین فیلترهای نمایش و جستجو:

**در `useMemo` (برای نمایش لیست برندها):**
```javascript
// فیلترهای اعمال شده:
✅ system (geared/gearless)
✅ country (کشور سازنده)
✅ capacity (ظرفیت نفر)
```

**در `handleBrandChange` قدیمی (برای پیدا کردن موتور):**
```javascript
// فیلترهای اعمال شده:
✅ brand
✅ system (geared/gearless)
❌ country - اعمال نشده بود!
❌ capacity - اعمال نشده بود!
```

### نتیجه:

```
سناریو:
1. کاربر ظرفیت 6 نفر را انتخاب می‌کند
2. کاربر کشور "ایران" را انتخاب می‌کند
3. فقط موتورهای 6 نفره ایرانی در لیست نمایش داده می‌شوند
4. کاربر برند "بهران VVVF" را انتخاب می‌کند
5. handleBrandChange بدون فیلتر country و capacity جستجو می‌کند
6. ممکن است موتور دیگری (مثلاً آلمانی یا با ظرفیت دیگر) با همان برند پیدا کند
7. یا هیچ موتوری پیدا نکند و سرعت خالی بماند!
```

---

## ✅ راه‌حل:

### فیلترهای یکسان در `handleBrandChange`:

```javascript
const handleBrandChange = (brand) => {
  // ...
  
  const selectedMotor = catalog.motors.find(motor => {
    // 1. فیلتر بر اساس برند
    if (motor.brand !== brand) return false;
    
    // 2. فیلتر بر اساس سیستم
    if (motor.system !== (mechanicalCategory === 'gearbox' ? 'geared' : 'gearless')) 
      return false;
    
    // 3. فیلتر بر اساس ظرفیت (اگر انتخاب شده) ← جدید
    if (selectedCapacity) {
      if (motor.capacityPerson && parseInt(motor.capacityPerson) !== selectedCapacity) {
        return false;
      }
    }
    
    // 4. فیلتر بر اساس کشور (اگر انتخاب شده) ← جدید
    if (selectedCountry !== 'all' && motor.country !== selectedCountry) {
      return false;
    }
    
    return true;
  });
  
  // ...
};
```

---

## 📊 جریان کار (قبل و بعد):

### ❌ قبل (مشکل‌دار):

```
1. کاربر انتخاب می‌کند:
   - ظرفیت: 6 نفر
   - کشور: ایران
   - دسته: گیربکس
   
2. لیست برندها فیلتر می‌شود:
   ✅ فقط موتورهای گیربکس 6 نفره ایرانی
   
3. کاربر "بهران VVVF" را انتخاب می‌کند

4. handleBrandChange جستجو می‌کند:
   🔍 brand: "بهران VVVF"
   🔍 system: "geared"
   ❌ country: (بررسی نمی‌شد)
   ❌ capacity: (بررسی نمی‌شد)
   
5. نتیجه:
   ❌ موتور اشتباهی پیدا می‌کند
   ❌ یا هیچ موتوری پیدا نمی‌کند
   ❌ سرعت نمایش داده نمی‌شود
```

---

### ✅ بعد (اصلاح شده):

```
1. کاربر انتخاب می‌کند:
   - ظرفیت: 6 نفر
   - کشور: ایران
   - دسته: گیربکس
   
2. لیست برندها فیلتر می‌شود:
   ✅ فقط موتورهای گیربکس 6 نفره ایرانی
   
3. کاربر "بهران VVVF" را انتخاب می‌کند

4. handleBrandChange جستجو می‌کند:
   🔍 brand: "بهران VVVF"
   🔍 system: "geared"
   ✅ country: "ایران"        ← اضافه شد
   ✅ capacity: 6             ← اضافه شد
   
5. نتیجه:
   ✅ موتور صحیح پیدا می‌شود
   ✅ سرعت: 1 m/s
   ✅ نمایش داده می‌شود
```

---

## 🔧 تغییرات کد:

### فایل: `elevator-inquiry-react/src/components/steps/MechanicalWorkStep.js`

#### 1. دریافت ظرفیت انتخابی:

```javascript
const selectedCapacity = parseInt(formData.capacity) || null;
```

#### 2. لاگ debug برای ردیابی:

```javascript
console.log('🔍 جستجوی موتور:', {
  brand,
  system: formData.mechanicalCategory === 'gearbox' ? 'geared' : 'gearless',
  country: selectedCountry,
  capacity: selectedCapacity
});
```

#### 3. فیلتر کامل در find:

```javascript
const selectedMotor = catalog.motors.find(motor => {
  // فیلتر بر اساس برند
  if (motor.brand !== brand) return false;
  
  // فیلتر بر اساس سیستم
  if (motor.system !== (formData.mechanicalCategory === 'gearbox' ? 'geared' : 'gearless')) 
    return false;
  
  // فیلتر بر اساس ظرفیت (اگر انتخاب شده)
  if (selectedCapacity) {
    if (motor.capacityPerson && parseInt(motor.capacityPerson) !== selectedCapacity) {
      return false;
    }
  }
  
  // فیلتر بر اساس کشور (اگر انتخاب شده)
  if (selectedCountry !== 'all' && motor.country !== selectedCountry) {
    return false;
  }
  
  return true;
});
```

#### 4. لاگ نتیجه:

```javascript
if (selectedMotor) {
  console.log('✅ موتور پیدا شد:', selectedMotor);
  // استخراج سرعت...
} else {
  console.error('❌ موتور پیدا نشد برای برند:', brand);
  updateFormData({ speed: '' });
}
```

---

## 🧪 نحوه تست:

### تست 1: با فیلتر ظرفیت و کشور

```
1. رفتن به بخش "اطلاعات پایه"
   ✓ انتخاب ظرفیت: 6 نفر

2. رفتن به بخش "مکانیک کاری"
   ✓ انتخاب دسته: گیربکس
   ✓ انتخاب کشور: ایران
   
3. انتخاب برند:
   ✓ "بهران VVVF بدون انکودر"
   
4. بررسی Console (F12):
   ✅ "🔍 جستجوی موتور: { brand: 'بهران VVVF بدون انکودر', system: 'geared', country: 'ایران', capacity: 6 }"
   ✅ "✅ موتور پیدا شد: {brand: 'بهران VVVF بدون انکودر', system: 'geared', ...}"
   ✅ "✅ سرعت خودکار تنظیم شد: 1 m/s از موتور: بهران VVVF بدون انکودر"
   
5. بررسی فیلد سرعت:
   ✅ نمایش می‌دهد: "1 m/s"
```

---

### تست 2: بدون فیلتر

```
1. بدون انتخاب ظرفیت
2. انتخاب "همه کشورها"
3. انتخاب برند
   
Console:
✅ "🔍 جستجوی موتور: { brand: '...', system: 'geared', country: 'all', capacity: null }"
✅ "✅ موتور پیدا شد: ..."
✅ "✅ سرعت خودکار تنظیم شد: ..."
```

---

### تست 3: موتور پیدا نشود

```
1. انتخاب فیلترهایی که هیچ موتوری ندارند
2. سعی در انتخاب برند
   
Console:
⚠️ "❌ موتور پیدا نشد برای برند: ..."

فیلد سرعت:
✅ خالی می‌شود (پاک می‌شود)
```

---

## 📝 Debug Logs اضافه شده:

### 1. شروع جستجو:
```javascript
console.log('🔍 جستجوی موتور:', { brand, system, country, capacity });
```

### 2. موتور پیدا شد:
```javascript
console.log('✅ موتور پیدا شد:', selectedMotor);
```

### 3. سرعت تنظیم شد:
```javascript
console.log('✅ سرعت خودکار تنظیم شد:', speed, 'm/s', 'از موتور:', brand);
```

### 4. موتور سرعت ندارد:
```javascript
console.warn('⚠️ موتور سرعت ندارد:', selectedMotor);
```

### 5. موتور پیدا نشد:
```javascript
console.error('❌ موتور پیدا نشد برای برند:', brand);
```

---

## 💡 نکات مهم:

### 1. چرا فیلتر capacity شرطی است؟

```javascript
if (selectedCapacity) {
  if (motor.capacityPerson && parseInt(motor.capacityPerson) !== selectedCapacity) {
    return false;
  }
}
```

**دلیل:** 
- اگر کاربر ظرفیت انتخاب نکرده، همه موتورها را نشان می‌دهد
- اگر ظرفیت انتخاب کرده، فقط موتورهای با آن ظرفیت را نشان می‌دهد

---

### 2. چرا فیلتر country شرطی است؟

```javascript
if (selectedCountry !== 'all' && motor.country !== selectedCountry) {
  return false;
}
```

**دلیل:**
- اگر "همه کشورها" انتخاب شده، همه موتورها را نشان می‌دهد
- اگر کشور خاصی انتخاب شده، فقط موتورهای آن کشور را نشان می‌دهد

---

### 3. چرا system شرطی نیست؟

```javascript
if (motor.system !== (formData.mechanicalCategory === 'gearbox' ? 'geared' : 'gearless')) 
  return false;
```

**دلیل:**
- سیستم (گیربکس/گیرلس) همیشه انتخاب شده است
- بدون انتخاب دسته‌بندی، کاربر نمی‌تواند به این مرحله برسد

---

## ✅ فایل‌های تغییر یافته:

1. ✅ `elevator-inquiry-react/src/components/steps/MechanicalWorkStep.js`
   - اضافه شدن فیلتر capacity به handleBrandChange
   - اضافه شدن فیلتر country به handleBrandChange
   - اضافه شدن debug logs کامل
   - بهبود خطایابی

---

## 🎉 نتیجه:

✅ **سرعت نمایش داده می‌شود:** با فیلترهای صحیح، موتور درست پیدا می‌شود
✅ **Debug راحت‌تر:** لاگ‌های کامل برای ردیابی مشکلات
✅ **خطای کمتر:** اگر موتوری پیدا نشود، سرعت پاک می‌شود
✅ **یکسان‌سازی فیلترها:** همان فیلترهای لیست در جستجو نیز اعمال می‌شود

---

**تاریخ تکمیل:** 2025-10-19
**وضعیت:** ✅ تکمیل شده و آماده تست


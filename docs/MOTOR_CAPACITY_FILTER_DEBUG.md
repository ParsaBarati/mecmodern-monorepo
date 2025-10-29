# 🔍 Debug و رفع مشکل فیلتر ظرفیت موتورها

## ✅ تغییرات اعمال شده

### 1. **Backend - بهبود Mapping فیلدها**
فایل: `elevator-inquiry-nestjs/src/modules/public.service.ts`

#### تبدیل خودکار "نوع" به "system":
```typescript
// قبل
system: data['سیستم'] || data['system']

// بعد
let systemValue = data['سیستم'] || data['نوع'] || data['system'] || '';
if (systemValue === 'گیربکس' || systemValue.includes('gear')) {
  systemValue = 'geared';
} else if (systemValue === 'گیرلس' || systemValue.includes('gearless')) {
  systemValue = 'gearless';
}
```

#### افزودن Fallback های بیشتر:
- `سرعت` → `speedMin` و `speedMax`
- `ظرفیت وزن` → `ratedLoadMin` و `ratedLoadMax`
- `نوع` → `system`

### 2. **Frontend - افزودن Debug Logs**
فایل: `elevator-inquiry-react/src/components/steps/MechanicalWorkStep.js`

Console logs اضافه شدند برای دیدن:
- تعداد کل موتورها
- ظرفیت انتخاب شده
- capacityPerson هر موتور
- نتیجه فیلتر

---

## 🧪 نحوه تست و Debug

### مرحله 1: بررسی Console در مرورگر

1. **باز کردن Developer Console:**
   - کلید `F12` یا `Ctrl+Shift+I`
   - رفتن به تب "Console"

2. **رفتن به بخش مکانیک کاری:**
   - ظرفیت 6 نفر را در صفحه اول انتخاب کنید
   - به بخش مکانیک کاری بروید
   - در Console باید پیام‌های زیر را ببینید:

```javascript
🔍 Debug - فیلتر موتورها: {
  totalMotors: 1,
  selectedCapacity: 6,
  selectedCountry: "all",
  sampleMotor: {...}
}

موتور 1: {
  brand: "بهران VVVF بدون انکودر",
  system: "geared",
  capacityPerson: 6,
  country: "ایران"
}

چک ظرفیت: بهران VVVF بدون انکودر - موتور: 6 vs انتخاب شده: 6

✅ نتیجه فیلتر: {
  gearboxBrands: ["بهران VVVF بدون انکودر"],
  gearlessBrands: [],
  countries: ["ایران"]
}
```

### مرحله 2: بررسی مشکلات احتمالی

#### اگر `capacityPerson: null` است:
❌ **مشکل:** فیلد "ظرفیت نفر" در پنل ادمین خالی است یا نام آن اشتباه است

✅ **راه حل:**
1. پنل ادمین → موتورها
2. ویرایش موتور
3. مطمئن شوید فیلد "ظرفیت نفر" مقدار 6 دارد
4. ذخیره کنید

#### اگر `system: ""` است:
❌ **مشکل:** فیلد "نوع" یا "سیستم" خالی است یا مقدار نامعتبر دارد

✅ **راه حل:**
1. پنل ادمین → موتورها
2. ویرایش موتور
3. فیلد "نوع" را به **"گیربکس"** یا **"گیرلس"** تغییر دهید
4. ذخیره کنید

#### اگر موتور در لیست نیست:
❌ **مشکل:** Backend restart نشده یا API cache دارد

✅ **راه حل:**
```bash
# 1. Restart backend
cd elevator-inquiry-nestjs
npm run start:dev

# 2. Hard refresh در مرورگر
Ctrl + Shift + R
```

---

## 🗑️ حذف موتورهای قدیمی (Germany, Japan)

### روش 1: از پنل ادمین
1. وارد پنل ادمین شوید (`/admin`)
2. ورود با نام کاربری و رمز عبور
3. بخش "موتورها" (legacy motors)
4. موتورهای Germany و Japan را حذف کنید

### روش 2: Reset Database
```bash
cd elevator-inquiry-nestjs

# توقف backend (Ctrl+C)

# حذف database
rm elevator_inquiry.db

# راه‌اندازی مجدد
npm run start:dev
```

---

## 📋 Checklist تست

- [ ] Backend restart شده است
- [ ] Frontend با `Ctrl+Shift+R` refresh شده است
- [ ] Console logs نمایش داده می‌شوند
- [ ] `capacityPerson` مقدار صحیح دارد (6)
- [ ] `system` مقدار صحیح دارد ("geared")
- [ ] موتور در لیست برندها نمایش داده می‌شود
- [ ] موتورهای Germany و Japan حذف شده‌اند

---

## 🎯 نام فیلدهای پشتیبانی شده در پنل ادمین

| فیلد در Admin | نام‌های پشتیبانی شده | مقدار مثال |
|---------------|---------------------|------------|
| نوع/سیستم | `نوع`, `سیستم`, `system` | `گیربکس`, `گیرلس`, `geared`, `gearless` |
| ظرفیت نفر | `ظرفیت نفر`, `capacityPerson`, `capacity` | `6` (عدد) |
| سرعت | `سرعت`, `حداقل سرعت`, `speedMin` | `1` (عدد) |
| ظرفیت وزن | `ظرفیت وزن`, `حداقل بار نامی`, `ratedLoadMin` | `500` (عدد) |
| کشور | `کشور`, `country` | `ایران` (متن) |
| برند | `برند`, `brand` | `بهران VVVF` (متن) |

---

## ❓ سوالات متداول

### Q: چرا موتور من نمایش داده نمی‌شود؟
**A:** بررسی کنید:
1. فیلد "نوع" دقیقاً "گیربکس" یا "گیرلس" باشد
2. فیلد "ظرفیت نفر" عدد 6 باشد
3. Backend restart شده باشد
4. Console logs را بررسی کنید

### Q: Germany و Japan هنوز نمایش داده می‌شوند؟
**A:** این موتورها از جدول legacy هستند. باید از پنل ادمین یا با reset database حذف شوند.

### Q: چطور می‌توانم debug logs را ببینم؟
**A:** کلید F12 در مرورگر → تب Console

### Q: آیا باید همه فیلدها را پر کنم؟
**A:** خیر، فقط فیلدهای زیر الزامی هستند:
- برند
- نوع (گیربکس/گیرلس)
- ظرفیت نفر

---

**📝 توجه:** بعد از هر تغییر در پنل ادمین، backend را restart کنید و صفحه را با `Ctrl+Shift+R` refresh کنید.


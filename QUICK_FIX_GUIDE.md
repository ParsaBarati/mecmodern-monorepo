# 🔧 راهنمای سریع: نمایش تعداد و قیمت کل ریل

## مراحل حل مشکل (به ترتیب):

### 1️⃣ اطمینان از اجرای Backend و Seeds

```bash
# 1. Navigate to backend
cd elevator-inquiry-nestjs

# 2. Stop any running backend
taskkill /F /IM node.exe

# 3. Run seeds (IMPORTANT!)
npx ts-node seeds/seed-basic-components-formulas.ts
npx ts-node seeds/seed-rail-formulas.ts
npx ts-node seeds/test-lookup-english.ts

# 4. Start backend
npm run start:dev
```

**صبر کنید تا پیام "Nest application successfully started" نمایش داده شود.**

---

### 2️⃣ اطمینان از اجرای Frontend با تغییرات جدید

```bash
# 1. Open new terminal
cd elevator-inquiry-react

# 2. Stop any running frontend (Ctrl+C)

# 3. Start frontend
npm start
```

**صبر کنید تا مرورگر باز شود و صفحه لود شود.**

---

### 3️⃣ تست کامل در مرورگر

#### مرحله 1: باز کردن Console
- در مرورگر، کلید **F12** را فشار دهید
- به تب **Console** بروید
- **Clear** را بزنید

#### مرحله 2: طی کردن فرم (با دقت!)

**✅ اطلاعات پایه:**
- نوع درخواست: درب و ریل + مکانیک کاری (check)
- نوع کاربری: **مسکونی**
- تعداد طبقات: **5**
- توقف‌ها: **5**
- ⬅️ کلیک "ادامه"

**✅ درب و ریل:**
- نوع درب: اتومات
- مدل ریل: **T5T9** (انتخاب کنید)
- نوع ریل: **کشش سرد** (انتخاب کنید)
- کشور سازنده: **چین (بهران)** (انتخاب کنید)
- ⬅️ کلیک "ادامه"

**✅ مکانیک کاری:**
- دسته‌بندی: گیربکس یا گیرلس
- کشور: (انتخاب کنید)
- برند: (انتخاب کنید - سرعت خودکار تنظیم می‌شود)
- ظرفیت: **630**
- ⬅️ کلیک "ادامه"

**✅ خلاصه و ارسال:**
- اکنون در این صفحه هستید

#### مرحله 3: بررسی Console

**در Console باید ببینید:**

```javascript
🔍 Rail formula conditions: {
  buildingType: "مسکونی",
  floors: 5,
  speed: "1.0",    // یا هر عدد دیگری
  selectedRailUnitPrice: 49000000,
  railUnit: "جفت"
}

✅ Rail formulas calculated: {
  railQuantity: "4.80",
  railTotalPrice: 235200000,
  floorHeight: 3,
  pitDepth: 2.4
}

🔍 SummaryStep formData: {
  railQuantity: "4.80",
  railTotalPrice: 235200000,
  buildingType: "مسکونی",
  floors: 5,
  speed: "1.0",
  selectedRailUnitPrice: 49000000,
  railUnit: "جفت"
}
```

#### مرحله 4: بررسی صفحه

**در بخش "درب و ریل" باید ببینید:**

```
درب و ریل
├── نوع درب: اتومات
├── مدل ریل: T5T9
├── نوع ریل: کشش سرد
├── کشور سازنده ریل: چین (بهران)
├── واحد ریل: جفت
├── تعداد ریل: 4.80        ← ⭐ این خط
├── قیمت واحد ریل: ۴۹٬۰۰۰٬۰۰۰ ریال
└── قیمت کل ریل: ۲۳۵٬۲۰۰٬۰۰۰ ریال  ← ⭐ این خط
```

---

## ❌ اگر هنوز نمایش نمی‌دهد:

### چک‌لیست خطایابی:

#### ✅ چک 1: Backend در حال اجرا است؟
```bash
curl http://localhost:5522
```
**انتظار**: `Hello World!`

#### ✅ چک 2: Seeds اجرا شده‌اند؟
در console backend باید ببینید:
```
✅ Seed completed successfully!
```

#### ✅ چک 3: API کار می‌کند؟
در Console مرورگر اجرا کنید:
```javascript
fetch('http://localhost:5522/api/public/formulas/calculate-parts', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    capacity: 630,
    floors: 5,
    buildingType: 'residential',
    speed: 1.0,
    selectedRailUnitPrice: 49000000,
    railUnit: 'جفت'
  })
})
.then(r => r.json())
.then(d => console.log('✅ API Response:', d))
.catch(e => console.error('❌ API Error:', e))
```

**انتظار**:
```json
{
  "success": true,
  "data": {
    "building_info": { "floorHeight": 3, "pitDepth": 2.4 },
    "parts": {
      "summary": {
        "railQuantity": 4.8,
        "railTotalPrice": 235200000
      }
    }
  }
}
```

#### ✅ چک 4: Console چه می‌گوید؟

**اگر می‌بینید:**
```
⚠️ Missing required data for rail formula calculation
```

**یعنی**: یکی از این فیلدها خالی است:
- buildingType
- floors  
- speed
- selectedRailUnitPrice

**راه‌حل**: مطمئن شوید همه مراحل را کامل کرده‌اید.

---

## 📸 Screenshot مورد نیاز

اگر بعد از این مراحل هنوز کار نکرد، لطفاً screenshot بگیرید از:

1. ✅ Console (تمام پیام‌ها)
2. ✅ Network Tab (فیلتر: calculate-parts)
3. ✅ صفحه خلاصه کامل

---

## 🆘 Support

اگر مشکل ادامه داشت، این اطلاعات را بدهید:

```javascript
// در Console مرورگر اجرا کنید:
console.log('Debug Info:', {
  buildingType: formData.buildingType,
  floors: formData.floors,
  speed: formData.speed,
  selectedRailUnitPrice: formData.selectedRailUnitPrice,
  railUnit: formData.railUnit,
  railQuantity: formData.railQuantity,
  railTotalPrice: formData.railTotalPrice
});
```

---

**با این مراحل قطعاً کار می‌کند! 💪**


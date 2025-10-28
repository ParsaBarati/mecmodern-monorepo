# 🐛 Debug: Rail Formulas Not Showing

## مراحل Debug:

### 1️⃣ Refresh صفحه
- صفحه را Refresh کنید (Ctrl+Shift+R یا F5)
- یا dev server را restart کنید

### 2️⃣ باز کردن Console
- در مرورگر، F12 را فشار دهید
- به تب "Console" بروید

### 3️⃣ طی کردن مراحل فرم

**مرحله 1: اطلاعات پایه**
- نوع کاربری: مسکونی
- تعداد طبقات: 5
- توقف‌ها: 5

**مرحله 2: درب و ریل**
- نوع درب: اتومات
- ریل: T5T9
- واحد: جفت
- قیمت: 49,000,000

**مرحله 3: مکانیک**
- سرعت: 1.0 m/s
- ظرفیت: 630 kg

**مرحله 4: خلاصه**
- به این مرحله بروید

### 4️⃣ بررسی Console Logs

در console باید این پیام‌ها را ببینید:

#### ✅ اگر همه چیز درست باشد:
```
🔍 Rail formula conditions: {
  buildingType: "مسکونی",
  floors: 5,
  speed: 1,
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
  ...
}
```

#### ❌ اگر مشکل وجود داشته باشد:
```
⚠️ Missing required data for rail formula calculation
```

---

## مشکلات احتمالی و راه‌حل:

### ❌ مشکل 1: "Missing required data"
**علت**: یکی از فیلدهای زیر خالی است:
- `buildingType`
- `floors`
- `speed`
- `selectedRailUnitPrice`

**راه‌حل**: 
- مطمئن شوید در **مرحله اطلاعات پایه**: نوع کاربری و تعداد طبقات را وارد کرده‌اید
- مطمئن شوید در **مرحله مکانیک**: سرعت را انتخاب کرده‌اید
- مطمئن شوید در **مرحله درب و ریل**: ریل را کامل انتخاب کرده‌اید (مدل + نوع + کشور)

---

### ❌ مشکل 2: API Error
**علت**: Backend در حال اجرا نیست یا seeds اجرا نشده‌اند

**راه‌حل**:
```bash
# 1. Check backend
curl http://localhost:5522

# 2. Run seeds
cd elevator-inquiry-nestjs
npx ts-node seeds/seed-basic-components-formulas.ts
npx ts-node seeds/seed-rail-formulas.ts
npx ts-node seeds/test-lookup-english.ts

# 3. Restart backend
npm run start:dev
```

---

### ❌ مشکل 3: SummaryStep نمایش نمی‌دهد
**علت**: مقادیر `railQuantity` یا `railTotalPrice` null هستند

**راه‌حل**: بررسی کنید که در console:
```
railQuantity: "4.80"  ← باید عدد باشد، نه null
railTotalPrice: 235200000  ← باید عدد باشد، نه null
```

اگر null هستند، یعنی API call موفق نبوده.

---

## نکات مهم:

### 1. Dev Server
اگر از dev server استفاده می‌کنید:
```bash
cd elevator-inquiry-react
npm start
```

### 2. Production Build
اگر از production build استفاده می‌کنید:
```bash
cd elevator-inquiry-react
npm run build
# Then serve the build folder
```

### 3. Backend Connection
مطمئن شوید frontend به backend صحیح متصل است:
- Local dev: `http://localhost:5522`
- Production: `http://79.132.193.248:5522`

بررسی کنید `REACT_APP_API_URL` در `.env`:
```env
REACT_APP_API_URL=http://localhost:5522
```

---

## تست سریع API

در console مرورگر اجرا کنید:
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
.then(d => console.log('API Response:', d))
```

**انتظار می‌رود**:
```json
{
  "success": true,
  "data": {
    "building_info": {
      "floorHeight": 3,
      "pitDepth": 2.4
    },
    "parts": {
      "summary": {
        "railQuantity": 4.8,
        "railTotalPrice": 235200000
      }
    }
  }
}
```

---

## Screenshots مورد نیاز:

لطفاً screenshot از موارد زیر بگیرید:

1. ✅ Console logs (F12 → Console)
2. ✅ Network tab (F12 → Network → فیلتر: calculate-parts)
3. ✅ صفحه خلاصه (که مقادیر نمایش نمی‌دهد)

---

**با این اطلاعات می‌توانیم دقیقاً مشکل را پیدا کنیم! 🎯**


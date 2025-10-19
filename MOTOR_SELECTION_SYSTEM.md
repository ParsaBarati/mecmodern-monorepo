# سیستم انتخاب موتور با فیلتر کشور و سیستم

## خلاصه

سیستم انتخاب موتور در بخش "مکانیک کاری" به صورت خودکار:
1. ✅ موتورها را از **دیتابیس** (صفحه موتورها در ادمین) می‌خواند
2. ✅ بر اساس **سیستم** (گیربکس/گیرلس) فیلتر می‌کند
3. ✅ بر اساس **کشور سازنده** فیلتر می‌کند

---

## نحوه عملکرد

### 1️⃣ منبع داده‌ها

#### Backend API:
```
GET /api/catalog
```

موتورها از دو منبع می‌آیند:
- **جدول legacy motors:** `motors` table
- **سیستم دسته‌بندی پویا:** دسته "موتورها"

**فایل:** `elevator-inquiry-nestjs/src/modules/public.service.ts` (خطوط 37-101)

```typescript
async getCatalog() {
  // موتورهای legacy
  const legacyMotors = await this.motorRepository.find({ 
    where: { isActive: true } 
  });

  // موتورهای دسته‌بندی پویا
  const motorCategory = await this.categoryRepository.findOne({ 
    where: { name: 'موتورها' } 
  });
  
  if (motorCategory) {
    const motorRows = await this.categoryRowRepository.find({
      where: { categoryId: motorCategory.id }
    });
    
    dynamicMotors = motorRows.map(row => ({
      brand: data['برند'] || data['brand'],
      system: data['سیستم'] || data['system'],
      country: data['کشور'] || data['country'],
      // ... سایر فیلدها
    }));
  }

  return { motors: [...legacyMotors, ...dynamicMotors] };
}
```

---

### 2️⃣ فیلتر در Frontend

**فایل:** `elevator-inquiry-react/src/components/steps/MechanicalWorkStep.js`

#### الف) فیلتر بر اساس سیستم و کشور:

```javascript
const { gearboxBrands, gearlessBrands, availableCountries } = useMemo(() => {
  const geared = new Set();
  const gearless = new Set();
  const countries = new Set();

  catalog.motors.forEach(motor => {
    // جمع‌آوری کشورها
    if (motor.country) {
      countries.add(motor.country);
    }

    // فیلتر بر اساس کشور انتخابی
    if (selectedCountry !== 'all' && motor.country !== selectedCountry) {
      return; // این موتور را رد کن
    }

    // فیلتر بر اساس سیستم
    if (motor.system === 'geared') {
      geared.add(motor.brand);
    } else if (motor.system === 'gearless') {
      gearless.add(motor.brand);
    }
  });

  return {
    gearboxBrands: Array.from(geared).sort(),
    gearlessBrands: Array.from(gearless).sort(),
    availableCountries: Array.from(countries).sort()
  };
}, [catalog.motors, selectedCountry]);
```

#### ب) انتخاب برندها بر اساس دسته‌بندی:

```javascript
const brandOptions = useMemo(() => {
  const brands = formData.mechanicalCategory === 'gearbox' 
    ? gearboxBrands 
    : gearlessBrands;
  
  return [
    { value: '', label: 'انتخاب کنید...' },
    ...brands.map(brand => ({ value: brand, label: brand }))
  ];
}, [formData.mechanicalCategory, gearboxBrands, gearlessBrands]);
```

---

### 3️⃣ UI (رابط کاربری)

#### گام 1: انتخاب دسته‌بندی
```
┌─────────────────────────────────────────┐
│  دسته بندی مکانیک کاری                 │
├─────────────────────────────────────────┤
│  ┌─────────────┐    ┌─────────────┐    │
│  │  گیربکس     │    │   گیرلس     │    │
│  └─────────────┘    └─────────────┘    │
└─────────────────────────────────────────┘
```

#### گام 2: فیلتر کشور (اختیاری)
```
┌─────────────────────────────────────────┐
│  فیلتر بر اساس کشور                    │
│  ┌───────────────────────────────────┐  │
│  │ همه کشورها ▼                     │  │
│  │  - فنلاند                         │  │
│  │  - آمریکا                         │  │
│  │  - سوئیس                          │  │
│  │  - آلمان                          │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

#### گام 3: انتخاب برند
```
┌─────────────────────────────────────────┐
│  برند سیستم *                           │
│  ┌───────────────────────────────────┐  │
│  │ انتخاب کنید... ▼                 │  │
│  │  - KONE (فنلاند)                  │  │
│  │  - Schindler (سوئیس)              │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

---

## مثال عملی

### سناریو 1: انتخاب گیربکس از فنلاند

```
1. کاربر "گیربکس" را انتخاب می‌کند
2. لیست کشورها: [فنلاند، سوئیس]
3. کاربر "فنلاند" را انتخاب می‌کند
4. لیست برندها: [KONE]
5. کاربر "KONE" را انتخاب می‌کند
```

**Console Log:**
```javascript
Available brands for geared from فنلاند:
- KONE (Monospace)
```

### سناریو 2: انتخاب گیرلس از آلمان

```
1. کاربر "گیرلس" را انتخاب می‌کند
2. لیست کشورها: [آمریکا، آلمان]
3. کاربر "آلمان" را انتخاب می‌کند
4. لیست برندها: [ThyssenKrupp]
5. کاربر "ThyssenKrupp" را انتخاب می‌کند
```

**Console Log:**
```javascript
Available brands for gearless from آلمان:
- ThyssenKrupp (Synergy)
```

### سناریو 3: همه کشورها

```
1. کاربر "گیربکس" را انتخاب می‌کند
2. "همه کشورها" انتخاب شده است
3. لیست برندها: [KONE، Schindler]
```

---

## داده‌های نمونه

### موتورهای گیربکس:
| برند | مدل | کشور | سرعت |
|------|-----|-------|------|
| KONE | Monospace | فنلاند | 0.5-1.6 m/s |
| Schindler | 5500 | سوئیس | 0.63-1.0 m/s |

### موتورهای گیرلس:
| برند | مدل | کشور | سرعت |
|------|-----|-------|------|
| OTIS | Gen2 | آمریکا | 1.0-2.0 m/s |
| ThyssenKrupp | Synergy | آلمان | 1.0-2.5 m/s |

---

## نحوه استفاده از پنل ادمین

### اضافه کردن موتور جدید:

1. **ورود به پنل ادمین:**
   - مسیر: `/admin`

2. **رفتن به صفحه موتورها:**
   - منو → موتورها

3. **افزودن موتور:**
   ```
   برند: Mitsubishi
   مدل: NEXIEZ-MRL
   سیستم: gearless
   کشور: ژاپن
   سرعت: 1.0-2.5 m/s
   قیمت: 280,000,000 ریال
   ```

4. **ذخیره:**
   - موتور به صورت خودکار در لیست فرانت‌اند ظاهر می‌شود

---

## ساختار داده موتور

```typescript
interface Motor {
  id: string | number;
  brand: string;              // برند (KONE، OTIS، ...)
  model: string;              // مدل
  system: 'geared' | 'gearless';  // سیستم
  country: string;            // کشور سازنده
  speedMin: number;           // حداقل سرعت (m/s)
  speedMax: number;           // حداکثر سرعت (m/s)
  ratedLoadMin: number;       // حداقل بار نامی (kg)
  ratedLoadMax: number;       // حداکثر بار نامی (kg)
  price: number;              // قیمت (ریال)
  stock: number;              // موجودی
  isActive: boolean;          // فعال/غیرفعال
}
```

---

## مزایا

1. ✅ **داینامیک:** موتورها از دیتابیس خوانده می‌شوند
2. ✅ **فیلتر هوشمند:** بر اساس سیستم و کشور
3. ✅ **مدیریت آسان:** از پنل ادمین قابل مدیریت
4. ✅ **UX بهتر:** کاربر فقط موتورهای مرتبط را می‌بیند
5. ✅ **Real-time:** تغییرات در ادمین بلافاصله در فرانت‌اند اعمال می‌شود

---

## تست

### تست 1: فیلتر سیستم
1. به صفحه مکانیک کاری بروید
2. "گیربکس" را انتخاب کنید
3. **انتظار:** فقط برندهای گیربکس نمایش داده شود (KONE، Schindler)

### تست 2: فیلتر کشور
1. "گیربکس" را انتخاب کنید
2. کشور "فنلاند" را انتخاب کنید
3. **انتظار:** فقط KONE نمایش داده شود

### تست 3: تغییر کشور
1. کشور "سوئیس" را انتخاب کنید
2. **انتظار:** فقط Schindler نمایش داده شود

### تست 4: همه کشورها
1. "همه کشورها" را انتخاب کنید
2. **انتظار:** همه برندهای گیربکس نمایش داده شود

---

## فایل‌های مرتبط

### Backend:
- ✅ `elevator-inquiry-nestjs/src/modules/public.service.ts` (getCatalog)
- ✅ `elevator-inquiry-nestjs/src/modules/public.controller.ts` (API endpoint)
- ✅ `elevator-inquiry-nestjs/src/entities/motor.entity.ts` (Motor entity)

### Frontend:
- ✅ `elevator-inquiry-react/src/components/steps/MechanicalWorkStep.js` (UI)
- ✅ `elevator-inquiry-react/src/hooks/useElevatorData.js` (Data fetching)

---

## ✅ آماده است!

سیستم انتخاب موتور با فیلتر کشور و سیستم به طور کامل پیاده‌سازی شده و آماده استفاده است.

**🚀 لطفاً تست کنید!**


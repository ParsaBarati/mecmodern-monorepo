# 🚀 Deployment Summary - Rail Formula System

## تغییرات کامل شده ✅

### 1. Backend (NestJS)

#### ✅ Entities جدید:
- `Component` entity: برای تعریف دینامیک مولفه‌ها
- `LookupTable` entity: برای جداول lookup (مانند ارتفاع طبقات بر اساس نوع کاربری)

#### ✅ Services & Controllers:
- **FormulaFunctionsService**: 
  - ✅ تابع `LOOKUP()` اضافه شد
  
- **FormulaParserService**:
  - ✅ `LOOKUP` به لیست Excel functions اضافه شد
  - ✅ مشکل evaluation با `with` statement حل شد
  - ✅ پشتیبانی از lookup table string references
  
- **FormulaEvaluatorService**:
  - ✅ `selectedRailUnitPrice` و `railUnit` به interface اضافه شد
  - ✅ مشکل JSON parsing در lookup tables حل شد
  - ✅ ذخیره نتایج با both formula name و targetField

#### ✅ Modules:
- `ComponentModule`, `ComponentService`, `ComponentController`

#### ✅ Database Config:
- ✅ `Component`, `LookupTable` به entities اضافه شد

#### ✅ Seed Scripts:
- `seed-basic-components-formulas.ts`: بنیادی (floorHeight, pitDepth)
- `seed-rail-formulas.ts`: ریل (railQuantity, railTotalPrice)
- `test-lookup-english.ts`: کلیدهای انگلیسی برای lookup

### 2. Frontend (React)

#### ✅ ElevatorInquiryForm.js:
- ✅ useEffect برای call کردن API محاسبات
- ✅ Mapping فارسی به انگلیسی برای buildingType
- ✅ ذخیره `railQuantity` و `railTotalPrice` در formData

#### ✅ SummaryStep.js:
- ✅ نمایش واحد ریل
- ✅ نمایش تعداد ریل (محاسبه شده)
- ✅ نمایش قیمت واحد ریل
- ✅ نمایش قیمت کل ریل (محاسبه شده)

#### ✅ DoorRailStepNew.js:
- ✅ ذخیره `railUnit` و `selectedRailUnitPrice` در formData

### 3. Admin Panel

#### ✅ Components.tsx (جدید):
- صفحه مدیریت مولفه‌ها

#### ✅ App.tsx:
- ✅ Route جدید `/admin/components`

#### ✅ Sidebar.tsx:
- ✅ منوی "مولفه‌ها"

---

## فرمول‌های ایجاد شده 📐

### 1️⃣ floorHeight (ارتفاع میانگین طبقات)
```
LOOKUP(buildingType, 'buildingTypeHeights')
```
**Lookup Table**:
- residential (مسکونی): 3.0 متر
- office (اداری): 3.6 متر
- commercial (تجاری): 4.0 متر

### 2️⃣ pitDepth (طول چاله)
```
MAX(1.5 + (floorHeight * 0.3), IF(speed > 1.6, 2.5, 1.8))
```

### 3️⃣ railQuantity (تعداد ریل)
```
ROUNDUP((pitDepth * 2), 0.1)
```

### 4️⃣ railTotalPrice (قیمت کل ریل)
```
railQuantity * selectedRailUnitPrice
```

---

## نحوه Deploy 🚀

### 1. Backend:

   ```bash
cd elevator-inquiry-nestjs

# Build
npm run build

# Run seeds (if needed on production)
npx ts-node seeds/seed-basic-components-formulas.ts
npx ts-node seeds/seed-rail-formulas.ts
npx ts-node seeds/test-lookup-english.ts

# Start
npm run start:prod
```

### 2. Frontend:

```bash
cd elevator-inquiry-react

# Build
npm run build

# Deploy dist folder to server
```

### 3. Admin:

```bash
cd elevator-inquiry-admin

# Build
npm run build

# Deploy dist folder to server
```

---

## تست Production ✅

### Test API:
```bash
curl -X POST http://79.132.193.248:5522/api/public/formulas/calculate-parts \
  -H "Content-Type: application/json" \
  -d '{
    "capacity": 630,
    "floors": 5,
    "buildingType": "residential",
    "speed": 1.0,
    "selectedRailUnitPrice": 1500000,
    "railUnit": "متر"
  }'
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
        "railTotalPrice": 7200000
      }
    }
  }
}
```

---

## Files Changed 📁

### Backend (11 files):
1. `src/entities/component.entity.ts` (new)
2. `src/entities/lookup-table.entity.ts` (new)
3. `src/modules/component.module.ts` (new)
4. `src/modules/component.service.ts` (new)
5. `src/modules/component.controller.ts` (new)
6. `src/modules/formula-functions.service.ts` (modified)
7. `src/modules/formula-parser.service.ts` (modified)
8. `src/modules/formula-evaluator.service.ts` (modified)
9. `src/config/database.config.ts` (modified)
10. `seeds/seed-basic-components-formulas.ts` (new)
11. `seeds/seed-rail-formulas.ts` (new)

### Frontend (2 files):
1. `src/components/ElevatorInquiryForm.js` (modified)
2. `src/components/steps/SummaryStep.js` (modified)
3. `src/components/steps/DoorRailStepNew.js` (modified)

### Admin (3 files):
1. `src/pages/Components.tsx` (new)
2. `src/App.tsx` (modified)
3. `src/components/Layout/Sidebar.tsx` (modified)

### Documentation (4 files):
1. `COMPONENT_FORMULA_MIGRATION_GUIDE.md` (new)
2. `RAIL_FORMULA_GUIDE.md` (new)
3. `RAIL_FORMULA_SUCCESS.md` (new)
4. `DEPLOYMENT_SUMMARY.md` (new - این فایل)

---

## نکات مهم ⚠️

### 1. Mapping فارسی به انگلیسی:
Frontend از mapping استفاده می‌کند:
```javascript
{
  'مسکونی': 'residential',
  'اداری': 'office',
  'تجاری': 'commercial',
}
```

### 2. Database Seeds:
Seeds حتماً باید در production اجرا شوند (یکبار):
- `seed-basic-components-formulas.ts`
- `seed-rail-formulas.ts`
- `test-lookup-english.ts`

### 3. Environment Variables:
مطمئن شوید `production.env` صحیح است:
```env
PORT=5522
NODE_ENV=production
PG_HOST=localhost
DB_PORT=5432
USERNAME_PG_DB=postgres
PASSWORD_PG_DB=123456
DATABASE_PG_DB=Elevator
JWT_SECRET=your-secret-key
CORS_ORIGIN=http://79.132.193.248:3355,http://79.132.193.248:4468
```

### 4. CORS:
مطمئن شوید frontend و admin URLs در CORS_ORIGIN هستند.

---

## Rollback Plan 🔄

اگر مشکلی پیش آمد:

### 1. Backend:
```bash
git checkout HEAD~1 -- elevator-inquiry-nestjs/
npm run build
pm2 restart elevator-inquiry-backend
```

### 2. Frontend:
```bash
git checkout HEAD~1 -- elevator-inquiry-react/
npm run build
# Deploy previous build
```

---

## Post-Deployment Checklist ✅

- [ ] Backend started successfully
- [ ] Seeds executed successfully
- [ ] API `/api/public/formulas/calculate-parts` returns correct results
- [ ] Frontend shows rail calculations in summary page
- [ ] Admin panel shows components and formulas
- [ ] No console errors in browser
- [ ] No errors in backend logs

---

**همه چیز آماده است برای production deployment! 🎉**

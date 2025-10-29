# اضافه شدن فیلد "طول چاله آسانسور"

## خلاصه تغییرات

فیلد "طول چاله آسانسور" (pitDepth) به فرم اضافه شد تا کاربر بتواند آن را **مستقیماً وارد کند** (در صورتی که می‌داند) یا سیستم آن را **به صورت خودکار محاسبه کند**.

---

## تغییرات انجام شده

### 1️⃣ Frontend (React)

#### `ElevatorInquiryForm.js`
- ✅ فیلد `pitDepth: 0` به `formData` اضافه شد

#### `BasicInfoStep.js`
- ✅ فیلد input برای "طول چاله آسانسور" اضافه شد
- ✅ نوع: `ProfessionalNumberInput`
- ✅ واحد: متر
- ✅ فیلد اختیاری است (optional)
- ✅ راهنما: "اختیاری - اگر خالی باشد، به صورت خودکار محاسبه می‌شود"

#### `AccessoriesTableStep.js`
- ✅ منطق به روز شد:
  - **اگر کاربر `pitDepth` را وارد کرد** → از مقدار وارد شده استفاده می‌شود
  - **اگر وارد نکرد** → به صورت خودکار محاسبه می‌شود: `((stops-1) × floorHeight) + 6`

#### `CalculationStep.js`
- ✅ `pitDepth` به request ارسالی به backend اضافه شد

### 2️⃣ Backend (NestJS)

#### `calculate-parts.dto.ts`
- ✅ فیلد `pitDepth?: number` به DTO اضافه شد (optional)

#### `formula-evaluator.service.ts`
- ✅ `pitDepth` به interface `CalculatePartsInput` اضافه شد
- ✅ اگر کاربر `pitDepth` ارائه دهد، در context قرار می‌گیرد
- ✅ اگر ارائه ندهد، از فرمول `طول چاله آسانسور` در `formulas-structure.json` محاسبه می‌شود

---

## فرمول محاسبه خودکار

اگر کاربر `pitDepth` را وارد نکند، سیستم آن را به صورت زیر محاسبه می‌کند:

```javascript
// ارتفاع طبقه بر اساس نوع کاربری
const buildingTypeHeights = {
  'مسکونی': 3.6,
  'اداری': 4.5,
  'تجاری': 6,
  'بیمارستان': 4.5
};
const floorHeight = buildingTypeHeights[buildingType] || 3.6;

// فرمول طول چاله
pitDepth = ((stops - 1) × floorHeight) + 6
```

### مثال:
- **ساختمان مسکونی، 5 توقف:**
  ```
  pitDepth = ((5-1) × 3.6) + 6 = 20.4 متر
  ```

- **ساختمان تجاری، 4 توقف:**
  ```
  pitDepth = ((4-1) × 6) + 6 = 24 متر
  ```

---

## نحوه استفاده

### حالت 1: کاربر طول چاله را می‌داند
1. در صفحه **اطلاعات ساختمان**:
   - نوع کاربری را انتخاب کنید
   - تعداد طبقات را وارد کنید
   - تعداد توقف را وارد کنید
   - **طول چاله آسانسور** را وارد کنید (مثلاً: 25.5 متر)

2. سیستم از مقدار وارد شده برای محاسبات استفاده می‌کند

### حالت 2: کاربر طول چاله را نمی‌داند (محاسبه خودکار)
1. در صفحه **اطلاعات ساختمان**:
   - نوع کاربری را انتخاب کنید
   - تعداد طبقات را وارد کنید
   - تعداد توقف را وارد کنید
   - فیلد **طول چاله آسانسور** را خالی بگذارید

2. سیستم به صورت خودکار محاسبه می‌کند:
   ```
   pitDepth = ((stops-1) × floorHeight[buildingType]) + 6
   ```

---

## دیباگ و مشاهده محاسبات

Console مرورگر (F12) را باز کنید:

### اگر کاربر pitDepth را وارد کند:
```
طول چاله توسط کاربر وارد شد: 25.5
ریل کششی سرد محاسبه شد: {
  capacity: 12,
  stops: 5,
  pitDepth: 25.5,
  railQuantity: 10.2
}
```

### اگر سیستم pitDepth را محاسبه کند:
```
طول چاله به صورت خودکار محاسبه شد: {
  buildingType: "مسکونی",
  floorHeight: 3.6,
  stops: 5,
  pitDepth: 20.4
}
ریل کششی سرد محاسبه شد: {
  capacity: 12,
  stops: 5,
  pitDepth: 20.4,
  railQuantity: 8.2
}
```

---

## مزایا

1. ✅ **انعطاف‌پذیری:** کاربر می‌تواند طول چاله را مستقیماً وارد کند یا از محاسبه خودکار استفاده کند
2. ✅ **دقت بالاتر:** اگر کاربر طول دقیق چاله را می‌داند، می‌تواند وارد کند
3. ✅ **راحتی:** اگر نمی‌داند، سیستم به صورت خودکار محاسبه می‌کند
4. ✅ **مطابق اکسل:** فرمول محاسبه دقیقاً مطابق فایل اکسل است

---

## فایل‌های تغییر یافته

### Frontend:
- `elevator-inquiry-react/src/components/ElevatorInquiryForm.js`
- `elevator-inquiry-react/src/components/steps/BasicInfoStep.js`
- `elevator-inquiry-react/src/components/steps/AccessoriesTableStep.js`
- `elevator-inquiry-react/src/components/steps/CalculationStep.js`

### Backend:
- `elevator-inquiry-nestjs/src/modules/dto/calculate-parts.dto.ts`
- `elevator-inquiry-nestjs/src/modules/formula-evaluator.service.ts`

---

## تست

1. صفحه را Refresh کنید: `Ctrl + Shift + R`
2. یک نوع درخواست انتخاب کنید
3. فیلد "طول چاله آسانسور" را مشاهده کنید
4. **تست 1:** آن را خالی بگذارید و ببینید سیستم محاسبه می‌کند
5. **تست 2:** یک مقدار وارد کنید (مثلاً 25.5) و ببینید از آن استفاده می‌شود


import React, { useMemo } from "react";
import styled from "styled-components";
import {
  ProfessionalCard,
  ProfessionalFormGroup,
  ProfessionalSelect,
  Icon,
  ProfessionalValidator,
  createValidationRules,
} from "../ui";

const StepContainer = styled.div`
  max-width: 1000px;
  margin: 0 auto;
  padding: 0 1rem;
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
`;

const CategoryContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const CategoryOption = styled.div`
  border: 2px solid ${(props) => (props.selected ? "#667eea" : "#e1e5e9")};
  border-radius: 16px;
  padding: 2rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: ${(props) =>
    props.selected
      ? "linear-gradient(135deg, #f8f9ff 0%, #e8f4fd 100%)"
      : "white"};
  box-shadow: ${(props) =>
    props.selected
      ? "0 8px 32px rgba(102, 126, 234, 0.15)"
      : "0 2px 8px rgba(0,0,0,0.05)"};

  &:hover {
    border-color: #667eea;
    transform: translateY(-4px);
    box-shadow: 0 8px 32px rgba(102, 126, 234, 0.2);
  }
`;

const CategoryTitle = styled.h4`
  margin-bottom: 0.75rem;
  color: ${(props) => (props.selected ? "#667eea" : "#495057")};
  font-size: 1.25rem;
  font-weight: 700;
`;

const CategoryDescription = styled.p`
  font-size: 0.95rem;
  color: #6c757d;
  margin: 0;
  line-height: 1.5;
`;

const SuccessCard = styled.div`
  background: linear-gradient(135deg, #e8f5e8 0%, #f0f8f0 100%);
  border: 2px solid #28a745;
  border-radius: 16px;
  padding: 2rem;
  text-align: center;
  box-shadow: 0 8px 32px rgba(40, 167, 69, 0.15);
`;

const SuccessTitle = styled.h4`
  color: #28a745;
  margin-bottom: 1rem;
  font-size: 1.25rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
`;

const SuccessDetails = styled.div`
  color: #495057;
  font-size: 1rem;
  line-height: 1.6;

  strong {
    color: #28a745;
    font-weight: 600;
  }
`;

const MechanicalWorkStep = ({ formData, updateFormData, catalog }) => {
  const [selectedCountry, setSelectedCountry] = React.useState("all");

  const handleInputChange = (field, value) => {
    updateFormData({ [field]: value });
  };

  const handleCountryChange = (country) => {
    setSelectedCountry(country);
    // Reset brand selection when country changes
    if (formData.mechanicalBrand) {
      updateFormData({ mechanicalBrand: "", speed: "" });
    }
  };

  // تنظیم خودکار سرعت بر اساس برند انتخابی
  const handleBrandChange = (brand) => {
    handleInputChange("mechanicalBrand", brand);

    // پیدا کردن موتور انتخابی و تنظیم سرعت آن
    if (brand && catalog?.motors) {
      const selectedCapacity = parseInt(formData.capacity) || null;

      console.log("🔍 جستجوی موتور:", {
        brand,
        system:
          formData.mechanicalCategory === "gearbox" ? "geared" : "gearless",
        country: selectedCountry,
        capacity: selectedCapacity,
      });

      const selectedMotor = catalog.motors.find((motor) => {
        // فیلتر بر اساس برند
        if (motor.brand !== brand) return false;

        // فیلتر بر اساس سیستم
        if (
          motor.system !==
          (formData.mechanicalCategory === "gearbox" ? "geared" : "gearless")
        )
          return false;

        // فیلتر بر اساس ظرفیت (اگر انتخاب شده)
        if (selectedCapacity) {
          if (
            motor.capacityPerson &&
            parseInt(motor.capacityPerson) !== selectedCapacity
          ) {
            return false;
          }
        }

        // فیلتر بر اساس کشور (اگر انتخاب شده)
        if (selectedCountry !== "all" && motor.country !== selectedCountry) {
          return false;
        }

        return true;
      });

      if (selectedMotor) {
        console.log("✅ موتور پیدا شد:", selectedMotor);

        // استفاده از سرعت موتور (با پشتیبانی از فیلدهای مختلف)
        const speed =
          selectedMotor["سرعت "] || // با فاصله (نام ستون در پنل ادمین)
          selectedMotor["سرعت"] || // بدون فاصله
          selectedMotor.speed ||
          selectedMotor.speedMax ||
          selectedMotor.speed_max ||
          selectedMotor.speedMin ||
          selectedMotor.speed_min;

        // استخراج قیمت موتور
        const motorPrice =
          selectedMotor["قیمت (ریال)"] ||
          selectedMotor["قیمت"] ||
          selectedMotor.price ||
          0;

        // استخراج واحد پول
        const motorCurrency =
          selectedMotor["واحد پول"] ||
          selectedMotor.currency ||
          "ریال";

        if (speed) {
          updateFormData({ 
            speed: speed.toString(),
            motorPrice: motorPrice,
            motorCurrency: motorCurrency,
            motorPriceFormatted: `${motorPrice.toLocaleString('fa-IR')} ${motorCurrency}`
          });
          console.log(
            "✅ سرعت و قیمت خودکار تنظیم شد:",
            speed,
            "m/s",
            "قیمت:",
            motorPrice,
            motorCurrency,
            "از موتور:",
            selectedMotor.brand
          );
        } else {
          console.warn("⚠️ موتور سرعت ندارد:", selectedMotor);
        }
      } else {
        console.error("❌ موتور پیدا نشد برای برند:", brand);
        updateFormData({ speed: "", motorPrice: 0, motorCurrency: "", motorPriceFormatted: "" });
      }
    }
  };

  // Validation rules
  const validationRules = {
    mechanicalCategory: [
      createValidationRules.required("نوع سیستم مکانیک کاری را انتخاب کنید"),
    ],
    mechanicalBrand: [
      createValidationRules.required("برند سیستم را انتخاب کنید"),
    ],
  };

  const categories = [
    {
      id: "gearbox",
      title: "گیربکس",
      description: "سیستم گیربکس دار",
    },
    {
      id: "gearless",
      title: "گیرلس",
      description: "سیستم بدون گیربکس",
    },
  ];

  // Extract unique brands from motors based on system type, country, and capacity
  const { gearboxBrands, gearlessBrands, allSpeeds, availableCountries } =
    useMemo(() => {
      if (!catalog?.motors) {
        return {
          gearboxBrands: [],
          gearlessBrands: [],
          allSpeeds: [],
          availableCountries: [],
        };
      }

      const geared = new Set();
      const gearless = new Set();
      const speeds = new Set();
      const countries = new Set();
      const selectedCapacity = parseInt(formData.capacity) || null;

      // Debug: نمایش اطلاعات موتورها
      console.log("🔍 Debug - فیلتر موتورها:", {
        totalMotors: catalog.motors.length,
        selectedCapacity: selectedCapacity,
        selectedCountry: selectedCountry,
        sampleMotor: catalog.motors[0], // نمونه اولین موتور
      });

      catalog.motors.forEach((motor, index) => {
        // Debug: نمایش capacityPerson هر موتور
        if (index < 3) {
          console.log(`موتور ${index + 1}:`, {
            brand: motor.brand,
            system: motor.system,
            capacityPerson: motor.capacityPerson,
            country: motor.country,
          });
        }

        // فیلتر کشورها بر اساس دسته‌بندی مکانیک کاری انتخاب شده
        if (motor.country && formData.mechanicalCategory) {
          const expectedSystem = formData.mechanicalCategory === "gearbox" ? "geared" : "gearless";
          if (motor.system === expectedSystem) {
            countries.add(motor.country);
          }
        }

        // Filter by capacity if selected (ظرفیت نفر)
        // فقط اگر موتور capacityPerson داشته باشد، چک می‌کنیم
        if (selectedCapacity && motor.capacityPerson) {
          const motorCapacity = parseInt(motor.capacityPerson);
          console.log(
            `چک ظرفیت: ${motor.brand} - موتور: ${motorCapacity} vs انتخاب شده: ${selectedCapacity}`
          );
          if (motorCapacity !== selectedCapacity) {
            return; // Skip this motor if capacity doesn't match
          }
        }

        // Filter by country if selected
        if (selectedCountry !== "all" && motor.country !== selectedCountry) {
          return; // Skip this motor if country doesn't match
        }

        if (motor.brand) {
          if (motor.system === "geared") {
            geared.add(motor.brand);
          } else if (motor.system === "gearless") {
            gearless.add(motor.brand);
          }
        }

        // Extract speeds (handle both camelCase from API and snake_case from sample data)
        const speedMin = motor.speedMin || motor.speed_min;
        const speedMax = motor.speedMax || motor.speed_max;
        if (speedMin) speeds.add(parseFloat(speedMin));
        if (speedMax) speeds.add(parseFloat(speedMax));
      });

      console.log("✅ نتیجه فیلتر:", {
        gearboxBrands: Array.from(geared),
        gearlessBrands: Array.from(gearless),
        countries: Array.from(countries),
      });

      return {
        gearboxBrands: Array.from(geared).sort(),
        gearlessBrands: Array.from(gearless).sort(),
        allSpeeds: Array.from(speeds).sort((a, b) => a - b),
        availableCountries: Array.from(countries).sort(),
      };
    }, [catalog?.motors, selectedCountry, formData.capacity, formData.mechanicalCategory]);

  const brandOptions = (
    formData.mechanicalCategory === "gearbox" ? gearboxBrands : gearlessBrands
  ).map((brand) => ({
    value: brand,
    label: brand,
  }));

  return (
    <StepContainer>
      <ProfessionalCard
        title="دسته بندی مکانیک کاری"
        subtitle={
          formData.mechanicalCategory
            ? "نوع سیستم مکانیک کاری مورد نیاز را انتخاب کنید (می‌توانید تغییر دهید)"
            : "نوع سیستم مکانیک کاری مورد نیاز را انتخاب کنید"
        }
        icon={<Icon name="gear" size="xl" />}
        iconVariant="primary"
        elevation="medium"
        hoverable={false}
      >
        <CategoryContainer>
          {categories.map((category) => (
            <CategoryOption
              key={category.id}
              selected={formData.mechanicalCategory === category.id}
              onClick={() => {
                handleInputChange("mechanicalCategory", category.id);
                // Reset brand, speed, and country filter when changing category
                if (formData.mechanicalCategory !== category.id) {
                  updateFormData({ mechanicalBrand: "", speed: "" });
                  setSelectedCountry("all");
                }
              }}
            >
              <CategoryTitle
                selected={formData.mechanicalCategory === category.id}
              >
                {category.title}
              </CategoryTitle>
              <CategoryDescription>{category.description}</CategoryDescription>
            </CategoryOption>
          ))}
        </CategoryContainer>
      </ProfessionalCard>

      {formData.mechanicalCategory && (
        <ProfessionalCard
          title="مشخصات مکانیک کاری"
          subtitle="جزئیات سیستم مکانیک کاری را تکمیل کنید"
          icon={<Icon name="wrench" size="xl" />}
          iconVariant="success"
          elevation="medium"
        >
          {/* Country Filter */}
          {availableCountries.length > 0 && (
            <div style={{ marginBottom: "2rem" }}>
              <ProfessionalFormGroup
                label="فیلتر بر اساس کشور"
                helpText="می‌توانید برندها را بر اساس کشور سازنده فیلتر کنید"
              >
                <ProfessionalSelect
                  options={[
                    { value: "all", label: "همه کشورها" },
                    ...availableCountries.map((country) => ({
                      value: country,
                      label: country,
                    })),
                  ]}
                  value={selectedCountry}
                  onChange={(value) => handleCountryChange(value)}
                  placeholder="انتخاب کشور..."
                />
              </ProfessionalFormGroup>
            </div>
          )}
          {brandOptions.length === 0 ? (
            <div
              style={{
                padding: "2rem",
                textAlign: "center",
                background: "linear-gradient(135deg, #fff3cd 0%, #ffeaa7 100%)",
                borderRadius: "12px",
                border: "2px solid #ffc107",
                color: "#856404",
              }}
            >
              <div style={{ fontSize: "2rem", marginBottom: "1rem" }}>⚠️</div>
              <h4 style={{ marginBottom: "0.5rem" }}>
                هیچ موتوری در دسته "
                {
                  categories.find((c) => c.id === formData.mechanicalCategory)
                    ?.title
                }
                " موجود نیست
              </h4>
              <p style={{ margin: "0.5rem 0 1.5rem 0", fontSize: "0.95rem" }}>
                لطفاً از پنل ادمین موتورهای مورد نیاز را اضافه کنید یا دسته
                دیگری را انتخاب کنید.
              </p>

              {/* دکمه تغییر دسته‌بندی */}
              <div
                style={{
                  display: "flex",
                  gap: "1rem",
                  justifyContent: "center",
                  flexWrap: "wrap",
                }}
              >
                {categories
                  .filter((cat) => cat.id !== formData.mechanicalCategory)
                  .map((category) => (
                    <button
                      key={category.id}
                      onClick={() => {
                        handleInputChange("mechanicalCategory", category.id);
                        // Reset brand, speed, and country filter when changing category
                        updateFormData({ mechanicalBrand: "", speed: "" });
                        setSelectedCountry("all");
                      }}
                      style={{
                        padding: "0.75rem 1.5rem",
                        background: "white",
                        border: "2px solid #ffc107",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontSize: "0.95rem",
                        fontWeight: "600",
                        color: "#856404",
                        transition: "all 0.3s ease",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "0.25rem",
                        minWidth: "150px",
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.background = "#ffc107";
                        e.target.style.color = "white";
                        e.target.style.transform = "translateY(-2px)";
                        e.target.style.boxShadow =
                          "0 4px 12px rgba(255, 193, 7, 0.3)";
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.background = "white";
                        e.target.style.color = "#856404";
                        e.target.style.transform = "translateY(0)";
                        e.target.style.boxShadow = "none";
                      }}
                    >
                      <span style={{ fontSize: "1.2rem" }}>🔄</span>
                      <span>{category.title}</span>
                      <span style={{ fontSize: "0.8rem", opacity: 0.8 }}>
                        {category.description}
                      </span>
                    </button>
                  ))}
              </div>
            </div>
          ) : (
            <>
              {/* Capacity Filter Info */}
              {formData.capacity && (
                <div
                  style={{
                    marginBottom: "1.5rem",
                    padding: "1rem",
                    background:
                      "linear-gradient(135deg, #e3f2fd 0%, #f0f8ff 100%)",
                    borderRadius: "12px",
                    border: "2px solid #2196f3",
                    color: "#0d47a1",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      marginBottom: "0.5rem",
                    }}
                  >
                    <span style={{ fontSize: "1.2rem" }}>ℹ️</span>
                    <strong>فیلتر بر اساس ظرفیت</strong>
                  </div>
                  <p style={{ margin: 0, fontSize: "0.9rem" }}>
                    فقط موتورهای مناسب برای ظرفیت{" "}
                    <strong>{formData.capacity} نفر</strong> نمایش داده می‌شوند
                  </p>
                </div>
              )}

              <FormGrid>
                <ProfessionalValidator
                  value={formData.mechanicalBrand}
                  rules={validationRules.mechanicalBrand}
                >
                  <ProfessionalFormGroup
                    label="برند سیستم"
                    required
                    helpText={
                      selectedCountry !== "all"
                        ? `برندهای موجود از ${selectedCountry}`
                        : "برند مورد نظر برای سیستم مکانیک کاری"
                    }
                  >
                    <ProfessionalSelect
                      options={brandOptions}
                      value={formData.mechanicalBrand}
                      onChange={(value) => handleBrandChange(value)}
                      placeholder="انتخاب برند..."
                      searchable
                    />
                  </ProfessionalFormGroup>
                </ProfessionalValidator>

                <ProfessionalFormGroup
                  label="سرعت"
                  helpText="سرعت خودکار بر اساس موتور انتخابی تنظیم می‌شود"
                >
                  <ProfessionalSelect
                    options={
                      formData.speed
                        ? [
                            {
                              value: formData.speed,
                              label: `${formData.speed} m/s`,
                            },
                          ]
                        : []
                    }
                    value={formData.speed}
                    disabled
                    hideArrow
                    placeholder={
                      formData.speed
                        ? `${formData.speed} m/s`
                        : "ابتدا برند را انتخاب کنید"
                    }
                    style={{
                      backgroundColor: "#f8f9fa",
                      cursor: "not-allowed",
                      opacity: 0.8,
                    }}
                  />
                </ProfessionalFormGroup>
              </FormGrid>
            </>
          )}
        </ProfessionalCard>
      )}

      {formData.mechanicalCategory &&
        formData.mechanicalBrand &&
        formData.speed && (
          <SuccessCard>
            <SuccessTitle>
              <Icon name="success" size="large" color="#28a745" />
              مکانیک کاری انتخاب شد
            </SuccessTitle>
            <SuccessDetails>
              <div style={{ marginBottom: "0.5rem" }}>
                <strong>دسته بندی:</strong>{" "}
                {
                  categories.find((c) => c.id === formData.mechanicalCategory)
                    ?.title
                }
              </div>
              <div style={{ marginBottom: "0.5rem" }}>
                <strong>برند:</strong> {formData.mechanicalBrand}
              </div>
              {selectedCountry !== "all" && (
                <div style={{ marginBottom: "0.5rem" }}>
                  <strong>کشور:</strong> {selectedCountry}
                </div>
              )}
              <div style={{ marginBottom: "0.5rem" }}>
                <strong>سرعت:</strong> {formData.speed} m/s
              </div>
              <div
                style={{
                  marginTop: "1rem",
                  paddingTop: "1rem",
                  borderTop: "1px solid #d4edda",
                  fontSize: "0.9rem",
                  color: "#155724",
                }}
              >
                💡 در مرحله بعد می‌توانید موتور خاصی از کاتالوگ انتخاب کنید
              </div>
            </SuccessDetails>
          </SuccessCard>
        )}
    </StepContainer>
  );
};

export default MechanicalWorkStep;

import React, { useState, useEffect, useCallback, useMemo } from "react";
import styled from "styled-components";
import axios from "axios";
import {
  ProfessionalCard,
  ProfessionalFormGroup,
  ProfessionalSelect,
  ProfessionalNumberInput,
  Icon,
} from "../ui";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5522";

const StepContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 1rem;
`;

const InfoBox = styled.div`
  margin-top: 1rem;
  margin-bottom: 1.5rem;
  padding: 1rem;
  background: #e8f4fd;
  border-radius: 8px;
  border: 1px solid #667eea;
  font-size: 0.9rem;
  color: #495057;
`;

const OptionGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-top: 1.5rem;
`;

const OptionCard = styled.div`
  padding: 1.5rem;
  border: 2px solid ${(props) => (props.selected ? "#667eea" : "#e1e5e9")};
  border-radius: 12px;
  background: ${(props) =>
    props.selected
      ? "linear-gradient(135deg, #f0f4ff 0%, #e8f2ff 100%)"
      : "white"};
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: center;

  &:hover {
    border-color: #667eea;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
  }
`;

const OptionIcon = styled.div`
  margin-bottom: 1rem;
  color: ${(props) => (props.selected ? "#667eea" : "#6c757d")};
  font-size: 2rem;
`;

const OptionTitle = styled.h3`
  margin: 0 0 0.5rem 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: ${(props) => (props.selected ? "#667eea" : "#495057")};
`;

const SectionTitle = styled.h3`
  color: #495057;
  margin: 2rem 0 1rem 0;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #e9ecef;
  font-size: 1.2rem;
`;

const AccessoriesGrid = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 1rem;
`;

const AccessoryHeader = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1rem;
  background: #667eea;
  color: white;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.9rem;

  @media (max-width: 768px) {
    display: none;
  }
`;

const AccessoryItem = styled.div`
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #dee2e6;
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr;
  align-items: center;
  gap: 1rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 0.75rem;
  }
`;

const PriceDisplay = styled.div`
  padding: 0.75rem 1rem;
  background: ${(props) => (props.highlight ? "#e8f4fd" : "#f8f9fa")};
  border: 1px solid ${(props) => (props.highlight ? "#667eea" : "#dee2e6")};
  border-radius: 8px;
  font-size: 1rem;
  font-weight: ${(props) => (props.highlight ? "600" : "500")};
  color: #495057;
  text-align: right;
  direction: ltr;
`;

const DoorRailCombinedStep = ({ formData, updateFormData }) => {
  const [expandedSection, setExpandedSection] = useState("rail");
  const [isRailQuantityManual, setIsRailQuantityManual] = useState(false);
  const [isBracketManual, setIsBracketManual] = useState({
    t9: false,
    t5: false,
    t16: false,
  });
  const [isLocmeManual, setIsLocmeManual] = useState({
    t9: false,
    t5: false,
    t16: false,
  });
  const [accessoriesData, setAccessoriesData] = useState([]);
  const [floorDoorsData, setFloorDoorsData] = useState([]);
  const [selectedFloorDoor, setSelectedFloorDoor] = useState(null);
  const [selectedHingedDoor, setSelectedHingedDoor] = useState(null);
  const [floorSteelCoverData, setFloorSteelCoverData] = useState([]);
  const [selectedFloorSteelCover, setSelectedFloorSteelCover] = useState(null);

  // گزینه‌های نوع درب طبقات
  const floorDoorTypeOptions = [
    {
      id: "automatic",
      title: "اتوماتیک",
      description: "درب طبقات اتوماتیک",
      icon: "⚡",
    },
    {
      id: "hinged",
      title: "لولایی",
      description: "درب طبقات لولایی",
      icon: "🚪",
    },
    {
      id: "combined",
      title: "ترکیبی",
      description: "ترکیب اتوماتیک و لولایی",
      icon: "🔄",
    },
  ];

  // دریافت قیمت‌های متعلقات از API (از دسته‌بندی "متعلقات درب و ریل")
  useEffect(() => {
    const fetchAccessories = async () => {
      try {
        // دریافت دسته‌بندی "متعلقات درب و ریل"
        const categoryResponse = await axios.get(
          `${API_BASE_URL}/api/categories/name/متعلقات درب و ریل`
        );
        if (!categoryResponse.data || !categoryResponse.data.id) {
          console.warn("دسته‌بندی متعلقات درب و ریل یافت نشد");
          return;
        }

        // دریافت ردیف‌های دسته‌بندی
        const rowsResponse = await axios.get(
          `${API_BASE_URL}/api/categories/${categoryResponse.data.id}/rows`
        );
        if (rowsResponse.data) {
          setAccessoriesData(rowsResponse.data);
          console.log("✅ Accessories data loaded:", rowsResponse.data.length, "items");
          // نمایش نمونه داده‌ها برای دیباگ
          if (rowsResponse.data.length > 0) {
            console.log("📋 Sample accessory data:", rowsResponse.data[0]?.data);
            console.log("📋 All accessory names:", rowsResponse.data.map(row => 
              row.data["نام"] || row.data["name"] || row.data["مدل"] || "N/A"
            ));
          }
        }
      } catch (error) {
        console.error("❌ Error fetching accessories:", error);
      }
    };
    fetchAccessories();
  }, []);

  // دریافت داده‌های درب طبقات از API
  useEffect(() => {
    const fetchFloorDoors = async () => {
      try {
        // دریافت دسته‌بندی درب طبقات
        const categoryResponse = await axios.get(
          `${API_BASE_URL}/api/categories/name/درب طبقات`
        );
        if (!categoryResponse.data || !categoryResponse.data.id) {
          console.warn("دسته‌بندی درب طبقات یافت نشد");
          return;
        }

        // دریافت ردیف‌های دسته‌بندی
        const rowsResponse = await axios.get(
          `${API_BASE_URL}/api/categories/${categoryResponse.data.id}/rows`
        );
        if (rowsResponse.data) {
          setFloorDoorsData(rowsResponse.data);
          console.log("✅ Floor doors data loaded:", rowsResponse.data.length, "items");
        }
      } catch (error) {
        console.error("❌ Error fetching floor doors:", error);
      }
    };
    fetchFloorDoors();
  }, []);

  // دریافت داده‌های روکش استیل درب طبقه از API
  useEffect(() => {
    const fetchFloorSteelCover = async () => {
      try {
        // دریافت دسته‌بندی "روکش استیل درب طبقه"
        const categoryResponse = await axios.get(
          `${API_BASE_URL}/api/categories/name/روکش استیل درب طبقه`
        );
        if (!categoryResponse.data || !categoryResponse.data.id) {
          console.warn("دسته‌بندی روکش استیل درب طبقه یافت نشد");
          return;
        }

        // دریافت ردیف‌های دسته‌بندی
        const rowsResponse = await axios.get(
          `${API_BASE_URL}/api/categories/${categoryResponse.data.id}/rows`
        );
        if (rowsResponse.data) {
          setFloorSteelCoverData(rowsResponse.data);
          console.log("✅ Floor steel cover data loaded:", rowsResponse.data.length, "items");
        }
      } catch (error) {
        console.error("❌ Error fetching floor steel cover:", error);
      }
    };
    fetchFloorSteelCover();
  }, []);

  // Helper function to get field value with flexible key matching
  const getFieldValue = useCallback((data, ...possibleKeys) => {
    // First try exact match
    for (const key of possibleKeys) {
      if (data[key] !== undefined && data[key] !== null && data[key] !== "") {
        return data[key];
      }
    }
    // Then try trimmed keys (for fields with extra spaces)
    const dataKeys = Object.keys(data);
    for (const possibleKey of possibleKeys) {
      const trimmedPossibleKey = possibleKey.trim();
      const foundKey = dataKeys.find((k) => k.trim() === trimmedPossibleKey);
      if (
        foundKey &&
        data[foundKey] !== undefined &&
        data[foundKey] !== null &&
        data[foundKey] !== ""
      ) {
        return data[foundKey];
      }
    }
    return null;
  }, []);

  // فیلتر کردن داده‌های درب اتوماتیک بر اساس انتخاب‌های کاربر
  const filteredAutomaticDoors = useMemo(() => {
    if (!formData.automaticDoorSize || !formData.automaticDoorHeight || !formData.automaticDoorBrand || !formData.automaticDoorLeaves || !formData.automaticDoorDirection) {
      return [];
    }

    const filtered = floorDoorsData.filter((door) => {
      const doorData = door.data || door;
      const size = getFieldValue(doorData, "سایز", "size");
      const height = getFieldValue(doorData, "ارتفاع", "height");
      const brand = getFieldValue(doorData, "برند", "brand");
      const doorLeaves = getFieldValue(doorData, "تعداد لت درب", "doorLeaves", "leaves");
      const doorType = getFieldValue(doorData, "نوع درب", "نوع", "type");
      const direction = getFieldValue(doorData, "جهت بازشو", "direction");

      // فقط درب‌های اتوماتیک (تلسکوپی یا سانترال)
      if (!doorType || (doorType.toString() !== "تلسکوپی" && doorType.toString() !== "سانترال")) {
        return false;
      }

      // فیلتر بر اساس سایز
      const sizeStr = size ? size.toString() : "";
      const sizeNumberMatch = sizeStr.match(/\d+/);
      const sizeNumber = sizeNumberMatch ? sizeNumberMatch[0] : sizeStr;
      const sizeMatch = sizeNumber === formData.automaticDoorSize || sizeStr.includes(formData.automaticDoorSize);

      // فیلتر بر اساس ارتفاع
      const heightMatch = height && height.toString() === formData.automaticDoorHeight;

      // فیلتر بر اساس برند
      const brandMatch = brand && brand.toString() === formData.automaticDoorBrand;

      // فیلتر بر اساس تعداد لت درب
      const leavesMatch = doorLeaves && doorLeaves.toString() === formData.automaticDoorLeaves;

      // فیلتر بر اساس نوع درب (تلسکوپی یا سانترال) و جهت بازشو
      let typeMatch = false;
      let directionMatch = false;
      
      if (formData.automaticDoorDirection === "چپ" || formData.automaticDoorDirection === "راست") {
        // اگر چپ یا راست انتخاب شده، باید تلسکوپی باشد و جهت بازشو مطابقت داشته باشد
        typeMatch = doorType && doorType.toString() === "تلسکوپی";
        directionMatch = direction && direction.toString() === formData.automaticDoorDirection;
      } else if (formData.automaticDoorDirection === "سانترال") {
        // اگر سانترال انتخاب شده، باید نوع درب سانترال باشد و جهت بازشو "-" یا خالی باشد
        typeMatch = doorType && doorType.toString() === "سانترال";
        directionMatch = !direction || direction.toString() === "-" || direction.toString() === "";
      }

      return sizeMatch && heightMatch && brandMatch && leavesMatch && typeMatch && directionMatch;
    });
    
    return filtered;
  }, [
    floorDoorsData,
    formData.automaticDoorSize,
    formData.automaticDoorHeight,
    formData.automaticDoorBrand,
    formData.automaticDoorLeaves,
    formData.automaticDoorDirection,
    getFieldValue,
  ]);

  // فیلتر کردن داده‌های روکش استیل درب طبقه بر اساس سایز، ارتفاع و تعداد لت درب اتوماتیک
  const filteredFloorSteelCovers = useMemo(() => {
    // فقط اگر درب اتوماتیک انتخاب شده باشد و فیلترها پر شده باشند
    if (
      !formData.automaticDoorSize ||
      !formData.automaticDoorHeight ||
      !formData.automaticDoorLeaves ||
      !selectedFloorDoor
    ) {
      return [];
    }

    return floorSteelCoverData.filter((cover) => {
      const coverData = cover.data || cover;
      const size = getFieldValue(coverData, "سایز", "size");
      const height = getFieldValue(coverData, "ارتفاع", "height");
      const doorLeaves = getFieldValue(coverData, "تعداد لت درب", "doorLeaves", "leaves");

      // فیلتر بر اساس سایز
      let sizeMatch = true;
      if (size) {
        const sizeStr = size.toString();
        const sizeNumberMatch = sizeStr.match(/\d+/);
        const sizeNumber = sizeNumberMatch ? sizeNumberMatch[0] : sizeStr;
        sizeMatch =
          sizeNumber === formData.automaticDoorSize ||
          sizeStr.includes(formData.automaticDoorSize);
      }

      // فیلتر بر اساس ارتفاع
      const heightMatch = height
        ? height.toString() === formData.automaticDoorHeight
        : true; // اگر فیلد ارتفاع در روکش استیل وجود نداشته باشد، همیشه match کند

      // فیلتر بر اساس تعداد لت درب
      const leavesMatch = doorLeaves
        ? doorLeaves.toString() === formData.automaticDoorLeaves
        : true; // اگر فیلد تعداد لت در روکش استیل وجود نداشته باشد، همیشه match کند

      return sizeMatch && heightMatch && leavesMatch;
    });
  }, [
    floorSteelCoverData,
    formData.automaticDoorSize,
    formData.automaticDoorHeight,
    formData.automaticDoorLeaves,
    selectedFloorDoor,
    getFieldValue,
  ]);

  // فیلتر کردن داده‌های درب لولایی بر اساس انتخاب‌های کاربر
  const filteredHingedDoors = useMemo(() => {
    if (!formData.hingedDoorSize || !formData.hingedDoorHeight || !formData.hingedDoorBrand || !formData.hingedDoorDirection) {
      return [];
    }

    return floorDoorsData.filter((door) => {
      const doorData = door.data || door;
      const size = getFieldValue(doorData, "سایز", "size");
      const height = getFieldValue(doorData, "ارتفاع", "height");
      const brand = getFieldValue(doorData, "برند", "brand");
      const doorType = getFieldValue(doorData, "نوع درب", "نوع", "type");
      const direction = getFieldValue(doorData, "جهت بازشو", "direction");

      // فقط درب‌های لولایی
      if (!doorType || doorType.toString() !== "لولایی") {
        return false;
      }

      // فیلتر بر اساس سایز
      const sizeStr = size ? size.toString() : "";
      const sizeNumberMatch = sizeStr.match(/\d+/);
      const sizeNumber = sizeNumberMatch ? sizeNumberMatch[0] : sizeStr;
      const sizeMatch = sizeNumber === formData.hingedDoorSize || sizeStr.includes(formData.hingedDoorSize);

      // فیلتر بر اساس ارتفاع
      const heightMatch = height && height.toString() === formData.hingedDoorHeight;

      // فیلتر بر اساس برند
      const brandMatch = brand && brand.toString() === formData.hingedDoorBrand;

      // فیلتر بر اساس جهت بازشو
      const directionMatch = direction && direction.toString() === formData.hingedDoorDirection;

      return sizeMatch && heightMatch && brandMatch && directionMatch;
    });
  }, [
    floorDoorsData,
    formData.hingedDoorSize,
    formData.hingedDoorHeight,
    formData.hingedDoorBrand,
    formData.hingedDoorDirection,
    getFieldValue,
  ]);

  // محاسبه قیمت کل
  const automaticDoorTotalPrice = useMemo(() => {
    if (!selectedFloorDoor) {
      return 0;
    }
    const doorData = selectedFloorDoor.data || selectedFloorDoor;
    const price = parseFloat(getFieldValue(doorData, "قیمت (ریال)", "قیمت", "price") || 0);
    // استفاده از تعداد درب طبقات
    const quantity = parseInt(formData.totalFloorDoors || formData.stops || 0);
    return price * quantity;
  }, [selectedFloorDoor, formData.totalFloorDoors, formData.stops, getFieldValue]);

  // useEffect حذف شد - درب فقط در onChange فیلترها reset می‌شود

  // به‌روزرسانی روکش استیل درب طبقه انتخاب شده
  useEffect(() => {
    if (selectedFloorSteelCover) {
      const coverData = selectedFloorSteelCover.data || selectedFloorSteelCover;
      const price = getFieldValue(coverData, "قیمت (ریال)", "قیمت", "price");
      const productCode = getFieldValue(coverData, "کد کالا", "productCode", "code");
      const description = getFieldValue(coverData, "شرح کالا", "description", "نام", "name");
      const unit = getFieldValue(coverData, "واحد", "unit");

      // Remove commas and parse as float for price
      let parsedPrice = 0;
      if (typeof price === "string") {
        const cleanedPrice = price.replace(/[,،]/g, "");
        parsedPrice = parseFloat(cleanedPrice) || 0;
      } else if (typeof price === "number") {
        parsedPrice = price;
      }

      // ذخیره اطلاعات روکش استیل در formData
      updateFormData({
        automaticDoorSteelCoverPrice: parsedPrice,
        automaticDoorSteelCoverProductCode: productCode,
        automaticDoorSteelCoverDescription: description,
        automaticDoorSteelCoverUnit: unit,
        selectedAutomaticDoorSteelCoverId: selectedFloorSteelCover.id,
      });
    } else {
      // اگر روکش استیل انتخاب نشده باشد، اطلاعات را پاک کن
      updateFormData({
        automaticDoorSteelCoverPrice: null,
        automaticDoorSteelCoverProductCode: null,
        automaticDoorSteelCoverDescription: null,
        automaticDoorSteelCoverUnit: null,
        selectedAutomaticDoorSteelCoverId: null,
      });
    }
  }, [selectedFloorSteelCover, getFieldValue, updateFormData]);

  // به‌روزرسانی درب اتوماتیک انتخاب شده
  useEffect(() => {
    if (selectedFloorDoor) {
      const doorData = selectedFloorDoor.data || selectedFloorDoor;
      const price = getFieldValue(doorData, "قیمت (ریال)", "قیمت", "price");
      const productCode = getFieldValue(doorData, "کد کالا", "productCode", "code");
      const description = getFieldValue(doorData, "شرح کالا", "description");
      const unit = getFieldValue(doorData, "واحد", "unit");
      const doorType = getFieldValue(doorData, "نوع درب", "نوع", "type");
      const size = getFieldValue(doorData, "سایز", "size");
      const height = getFieldValue(doorData, "ارتفاع", "height");
      const brand = getFieldValue(doorData, "برند", "brand");
      const doorLeaves = getFieldValue(doorData, "تعداد لت درب", "doorLeaves", "leaves");
      const direction = getFieldValue(doorData, "جهت بازشو", "direction");
      
      // ذخیره اطلاعات کامل درب در formData
      updateFormData({
        automaticDoorPrice: price,
        automaticDoorProductCode: productCode,
        automaticDoorDescription: description,
        automaticDoorUnit: unit,
        automaticDoorType: doorType,
      });
    }
  }, [selectedFloorDoor, getFieldValue, updateFormData]);

  // به‌روزرسانی درب لولایی انتخاب شده
  useEffect(() => {
    if (selectedHingedDoor) {
      const doorData = selectedHingedDoor.data || selectedHingedDoor;
      const price = getFieldValue(doorData, "قیمت (ریال)", "قیمت", "price");
      const productCode = getFieldValue(doorData, "کد کالا", "productCode", "code");
      const description = getFieldValue(doorData, "شرح کالا", "description");
      const unit = getFieldValue(doorData, "واحد", "unit");
      const doorType = getFieldValue(doorData, "نوع درب", "نوع", "type");
      const size = getFieldValue(doorData, "سایز", "size");
      const height = getFieldValue(doorData, "ارتفاع", "height");
      const brand = getFieldValue(doorData, "برند", "brand");
      const direction = getFieldValue(doorData, "جهت بازشو", "direction");
      const design = getFieldValue(doorData, "طرح درب", "design");
      
      // ذخیره اطلاعات کامل درب در formData
      updateFormData({
        hingedDoorPrice: price,
        hingedDoorProductCode: productCode,
        hingedDoorDescription: description,
        hingedDoorUnit: unit,
        hingedDoorType: doorType,
        hingedDoorDesign: design,
      });
    }
  }, [selectedHingedDoor, getFieldValue, updateFormData]);

  // محاسبه قیمت کل درب لولایی
  const hingedDoorTotalPrice = useMemo(() => {
    if (!selectedHingedDoor) {
      return 0;
    }
    const doorData = selectedHingedDoor.data || selectedHingedDoor;
    const price = parseFloat(getFieldValue(doorData, "قیمت (ریال)", "قیمت", "price") || 0);
    // استفاده از تعداد درب طبقات
    const quantity = parseInt(formData.totalFloorDoors || formData.stops || 0);
    return price * quantity;
  }, [selectedHingedDoor, formData.totalFloorDoors, formData.stops, getFieldValue]);

  // تابع تبدیل اعداد فارسی به انگلیسی
  const normalizeNumbers = (str) => {
    const persianNumbers = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    const englishNumbers = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
    let normalized = str;
    persianNumbers.forEach((persian, index) => {
      normalized = normalized.replace(new RegExp(persian, 'g'), englishNumbers[index]);
    });
    return normalized;
  };

  // تابع نرمال‌سازی نام برای جستجو (حذف فاصله‌ها و تبدیل اعداد)
  const normalizeName = (name) => {
    return normalizeNumbers(name)
      .replace(/\s+/g, '') // حذف تمام فاصله‌ها
      .replace(/‌/g, '') // حذف فاصله‌های نیم‌فاصله
      .toLowerCase();
  };

  // تابع دریافت قیمت متعلق با قیمت پیش‌فرض
  const getAccessoryPrice = useCallback(
    (itemName, defaultPrice) => {
      if (accessoriesData.length === 0) {
        console.log(`⚠️ No accessories data for "${itemName}"`);
        return defaultPrice;
      }

      const normalizedSearchName = normalizeName(itemName);
      console.log(`🔍 Searching for "${itemName}" (normalized: "${normalizedSearchName}")`);

      const matchedItem = accessoriesData.find((row) => {
        const name = (
          row.data["نام"] ||
          row.data["name"] ||
          row.data["عنوان"] ||
          row.data["title"] ||
          row.data["مدل"] ||
          ""
        );

        if (!name) return false;

        const normalizedName = normalizeName(name);
        const matches = 
          normalizedName === normalizedSearchName ||
          normalizedName.includes(normalizedSearchName) ||
          normalizedSearchName.includes(normalizedName);

        if (matches) {
          console.log(`✅ Found match: "${name}" (normalized: "${normalizedName}")`);
        }

        return matches;
      });

      if (matchedItem) {
        const priceValue =
          matchedItem.data["قیمت (ریال)"] ||
          matchedItem.data["قیمت"] ||
          matchedItem.data["price"] ||
          null;
        
        if (priceValue !== null && priceValue !== undefined && priceValue !== '') {
          const parsedPrice =
            typeof priceValue === "string"
              ? parseFloat(priceValue.replace(/,/g, '')) || null
              : priceValue;
          
          if (parsedPrice !== null && !isNaN(parsedPrice)) {
            console.log(`💰 Price for "${itemName}": ${parsedPrice} ریال (from DB)`);
            return parsedPrice;
          }
        }
      }

      console.log(`⚠️ No match found for "${itemName}"`);
      return defaultPrice;
    },
    [accessoriesData]
  );

  // قیمت‌های پایه متعلقات
  const accessoryPrices = useMemo(
    () => {
      console.log("🔧 Calculating accessory prices...");
      const prices = {
      // براکت‌ها
      bracketCabinT9: getAccessoryPrice("براکت کابین T9", 850000),
      bracketCabinT16: getAccessoryPrice("براکت کابین T16", 900000),
      bracketWeightT5: getAccessoryPrice("براکت وزنه T5", 400000),
      bracketWeightT9: getAccessoryPrice("براکت وزنه T9", 500000),

      // لقمه‌ها
      locmeT5: getAccessoryPrice("لقمه T5", 50000),
      locmeT9: getAccessoryPrice("لقمه T9", 75000),
      locmeT16: getAccessoryPrice("لقمه T16", 90000),

      // پشت‌بندها (خواندن از API)
      // جستجو با نام‌های مختلف برای تطابق بهتر
      pashtbandT5: (() => {
        const names = ["پشت بند T5", "پشت‌بند T5", "پشت بند T۵", "پشت‌بند T۵"];
        for (const name of names) {
          const price = getAccessoryPrice(name, null);
          if (price !== null && price !== 0) return price;
        }
        return 1000; // قیمت پیش‌فرض
      })(),
      pashtbandT9: (() => {
        const names = ["پشت بند T9", "پشت‌بند T9", "پشت بند T۹", "پشت‌بند T۹"];
        for (const name of names) {
          const price = getAccessoryPrice(name, null);
          if (price !== null && price !== 0) return price;
        }
        return 2000; // قیمت پیش‌فرض
      })(),
      pashtbandT16: (() => {
        const names = ["پشت بند T16", "پشت‌بند T16", "پشت بند T۱۶", "پشت‌بند T۱۶"];
        for (const name of names) {
          const price = getAccessoryPrice(name, null);
          if (price !== null && price !== 0) return price;
        }
        return 3000; // قیمت پیش‌فرض
      })(),

      // پیچ‌ها
      screw8: getAccessoryPrice("پیچ نمره ۸", 5000),
      screw10: getAccessoryPrice("پیچ نمره ۱۰", 7000),
      screw12: getAccessoryPrice("پیچ نمره ۱۲", 10000),
    };
      console.log("💰 Final accessory prices:", {
        pashtbandT5: prices.pashtbandT5,
        pashtbandT9: prices.pashtbandT9,
        pashtbandT16: prices.pashtbandT16,
      });
      return prices;
    },
    [getAccessoryPrice]
  );

  const handleFloorDoorTypeSelect = (type) => {
    updateFormData({ floorDoorType: type });
  };

  // تغییر دستی تعداد ریل توسط کاربر
  const handleRailQuantityChange = (value) => {
    setIsRailQuantityManual(true);
    updateFormData({ railQuantity: value });
  };

  // تغییر دستی براکت توسط کاربر
  const handleBracketChange = (bracketType, value) => {
    setIsBracketManual((prev) => ({ ...prev, [bracketType]: true }));
    updateFormData({ [`bracket_${bracketType}`]: value });
  };

  // تغییر دستی لقمه توسط کاربر
  const handleLocmeChange = (locmeType, value) => {
    setIsLocmeManual((prev) => ({ ...prev, [locmeType]: true }));
    updateFormData({ [`loghme_${locmeType}`]: value });
  };

  // محاسبه تعداد ریل بر اساس فرمول: ROUNDUP(pitDepth / 2.5)
  // فقط در صورتی که کاربر به صورت دستی تغییر نداده باشد
  useEffect(() => {
    if (isRailQuantityManual) {
      return;
    }

    const autoRailQuantity = formData.autoRailQuantity;
    if (autoRailQuantity !== null && autoRailQuantity !== undefined) {
      const normalized = Math.ceil(Number(autoRailQuantity));
      if (!Number.isNaN(normalized) && normalized > 0 && Number(formData.railQuantity) !== normalized) {
        console.log("✨ استفاده از مقدار محاسبه‌شده ریل از فرمول:", {
          autoRailQuantity,
          normalized,
          current: formData.railQuantity,
        });
        updateFormData({ railQuantity: normalized });
      }
      return;
    }

    const pitDepth = parseFloat(formData.pitDepth) || 0;
    if (pitDepth > 0) {
      const calculatedQuantity = Math.ceil(pitDepth / 2.5);
      const intQuantity = parseInt(calculatedQuantity);
      console.log("محاسبه تعداد ریل (fallback):", {
        pitDepth,
        calculatedQuantity,
        intQuantity,
      });
      if (Number(formData.railQuantity) !== intQuantity) {
        updateFormData({ railQuantity: intQuantity });
      }
    }
  }, [formData.autoRailQuantity, formData.pitDepth, updateFormData, isRailQuantityManual, formData.railQuantity]);

  // محاسبه خودکار براکت‌ها بر اساس تعداد ریل
  // فرمول براکت کابین: (railQuantity * 3) + 4
  // فرمول براکت وزنه: برابر با براکت کابین
  useEffect(() => {
    const toNumberOrNull = (value) => {
      if (value === null || value === undefined || value === "") {
        return null;
      }
      const num = Number(value);
      return Number.isNaN(num) ? null : num;
    };

    const railQuantity = toNumberOrNull(formData.railQuantity);
    const autoCabinBracket = toNumberOrNull(formData.autoCabinBracketQuantity);
    const autoCounterweightBracket = toNumberOrNull(
      formData.autoCounterweightBracketQuantity
    );

    const baseCabinBracket =
      autoCabinBracket !== null && autoCabinBracket > 0
        ? Math.ceil(autoCabinBracket)
        : railQuantity !== null && railQuantity > 0
        ? railQuantity * 3 + 4
        : null;

    const baseCounterweightBracket =
      autoCounterweightBracket !== null && autoCounterweightBracket > 0
        ? Math.ceil(autoCounterweightBracket)
        : baseCabinBracket;

    if (
      baseCabinBracket === null ||
      baseCounterweightBracket === null ||
      !formData.railType
    ) {
      return;
    }

    if (formData.railType === "T5T9") {
      if (!isBracketManual.t9 && Number(formData.bracket_t9) !== baseCabinBracket) {
        updateFormData({ bracket_t9: baseCabinBracket });
      }
      if (!isBracketManual.t5 && Number(formData.bracket_t5) !== baseCounterweightBracket) {
        updateFormData({ bracket_t5: baseCounterweightBracket });
      }
    } else if (formData.railType === "T5T16") {
      if (!isBracketManual.t16 && Number(formData.bracket_t16) !== baseCabinBracket) {
        updateFormData({ bracket_t16: baseCabinBracket });
      }
      if (!isBracketManual.t5 && Number(formData.bracket_t5) !== baseCounterweightBracket) {
        updateFormData({ bracket_t5: baseCounterweightBracket });
      }
    } else if (formData.railType === "T9T16") {
      if (!isBracketManual.t16 && Number(formData.bracket_t16) !== baseCabinBracket) {
        updateFormData({ bracket_t16: baseCabinBracket });
      }
      if (!isBracketManual.t9 && Number(formData.bracket_t9) !== baseCounterweightBracket) {
        updateFormData({ bracket_t9: baseCounterweightBracket });
      }
    }

    console.log("محاسبه براکت‌ها:", {
      railQuantity,
      railType: formData.railType,
      baseCabinBracket,
      baseCounterweightBracket,
      isBracketManual,
      source: autoCabinBracket !== null ? "formula" : "fallback",
    });
  }, [
    formData.autoCabinBracketQuantity,
    formData.autoCounterweightBracketQuantity,
    formData.railQuantity,
    formData.railType,
    updateFormData,
    isBracketManual,
    formData.bracket_t9,
    formData.bracket_t16,
    formData.bracket_t5,
  ]);

  // محاسبه خودکار لقمه‌ها بر اساس براکت‌ها
  // فرمول لقمه: تعداد براکت × 2
  useEffect(() => {
    // بر اساس نوع ریل، لقمه‌ها را محاسبه می‌کنیم
    if (formData.railType === "T5T9") {
      // لقمه T9 (سومین) = براکت T9 × 2
      const bracket_t9 = parseInt(formData.bracket_t9) || 0;
      if (bracket_t9 > 0 && !isLocmeManual.t9) {
        const locmeT9Quantity = bracket_t9 * 2;
        if (formData.loghme_t9 !== locmeT9Quantity) {
          updateFormData({ loghme_t9: locmeT9Quantity });
        }
      }

      // لقمه T5 (چهارمین) = براکت T5 × 2
      const bracket_t5 = parseInt(formData.bracket_t5) || 0;
      if (bracket_t5 > 0 && !isLocmeManual.t5) {
        const locmeT5Quantity = bracket_t5 * 2;
        if (formData.loghme_t5 !== locmeT5Quantity) {
          updateFormData({ loghme_t5: locmeT5Quantity });
        }
      }
    } else if (formData.railType === "T5T16") {
      // لقمه T16 (سومین) = براکت T16 × 2
      const bracket_t16 = parseInt(formData.bracket_t16) || 0;
      if (bracket_t16 > 0 && !isLocmeManual.t16) {
        const locmeT16Quantity = bracket_t16 * 2;
        if (formData.loghme_t16 !== locmeT16Quantity) {
          updateFormData({ loghme_t16: locmeT16Quantity });
        }
      }

      // لقمه T5 (چهارمین) = براکت T5 × 2
      const bracket_t5 = parseInt(formData.bracket_t5) || 0;
      if (bracket_t5 > 0 && !isLocmeManual.t5) {
        const locmeT5Quantity = bracket_t5 * 2;
        if (formData.loghme_t5 !== locmeT5Quantity) {
          updateFormData({ loghme_t5: locmeT5Quantity });
        }
      }
    } else if (formData.railType === "T9T16") {
      // لقمه T16 (سومین) = براکت T16 × 2
      const bracket_t16 = parseInt(formData.bracket_t16) || 0;
      if (bracket_t16 > 0 && !isLocmeManual.t16) {
        const locmeT16Quantity = bracket_t16 * 2;
        if (formData.loghme_t16 !== locmeT16Quantity) {
          updateFormData({ loghme_t16: locmeT16Quantity });
        }
      }

      // لقمه T9 (چهارمین) = براکت T9 × 2
      const bracket_t9 = parseInt(formData.bracket_t9) || 0;
      if (bracket_t9 > 0 && !isLocmeManual.t9) {
        const locmeT9Quantity = bracket_t9 * 2;
        if (formData.loghme_t9 !== locmeT9Quantity) {
          updateFormData({ loghme_t9: locmeT9Quantity });
        }
      }
    }

    console.log("محاسبه لقمه‌ها:", {
      railType: formData.railType,
      brackets: {
        t9: formData.bracket_t9,
        t5: formData.bracket_t5,
        t16: formData.bracket_t16,
      },
      locmes: {
        t9: formData.loghme_t9,
        t5: formData.loghme_t5,
        t16: formData.loghme_t16,
      },
      isLocmeManual,
    });
  }, [
    formData.bracket_t9,
    formData.bracket_t5,
    formData.bracket_t16,
    formData.railType,
    updateFormData,
    isLocmeManual,
  ]);

  // محاسبه خودکار پشت بند براکت‌ها بر اساس تعداد ریل و نوع ریل
  // فرمول: تعداد پشت بند = تعداد ریل
  useEffect(() => {
    const railQuantity = parseInt(formData.railQuantity) || 0;
    const railType = formData.railType;
    
    if (railQuantity <= 0 || !railType) {
      return;
    }

    const updates = {};
    
    // بر اساس نوع ریل، پشت بند مناسب را محاسبه می‌کنیم
    if (railType === 'T5T9') {
      // پشت بند T9 (کابین) = تعداد ریل
      if (formData.pashtband_t9 !== railQuantity) {
        updates.pashtband_t9 = railQuantity;
      }
      // پشت بند T5 (وزنه) = تعداد ریل
      if (formData.pashtband_t5 !== railQuantity) {
        updates.pashtband_t5 = railQuantity;
      }
    } else if (railType === 'T5T16') {
      // پشت بند T16 (کابین) = تعداد ریل
      if (formData.pashtband_t16 !== railQuantity) {
        updates.pashtband_t16 = railQuantity;
      }
      // پشت بند T5 (وزنه) = تعداد ریل
      if (formData.pashtband_t5 !== railQuantity) {
        updates.pashtband_t5 = railQuantity;
      }
    } else if (railType === 'T9T16') {
      // پشت بند T16 (کابین) = تعداد ریل
      if (formData.pashtband_t16 !== railQuantity) {
        updates.pashtband_t16 = railQuantity;
      }
      // پشت بند T9 (وزنه) = تعداد ریل
      if (formData.pashtband_t9 !== railQuantity) {
        updates.pashtband_t9 = railQuantity;
      }
    }
    
    // ذخیره قیمت‌های پشت‌بند در formData
    if (accessoryPrices.pashtbandT5 !== undefined) {
      updates.pashtbandT5Price = accessoryPrices.pashtbandT5;
    }
    if (accessoryPrices.pashtbandT9 !== undefined) {
      updates.pashtbandT9Price = accessoryPrices.pashtbandT9;
    }
    if (accessoryPrices.pashtbandT16 !== undefined) {
      updates.pashtbandT16Price = accessoryPrices.pashtbandT16;
    }
    
    if (Object.keys(updates).length > 0) {
      console.log("محاسبه پشت بند براکت‌ها:", {
        railType,
        railQuantity,
        updates
      });
      updateFormData(updates);
    }
  }, [
    formData.railQuantity,
    formData.railType,
    formData.pashtband_t5,
    formData.pashtband_t9,
    formData.pashtband_t16,
    accessoryPrices.pashtbandT5,
    accessoryPrices.pashtbandT9,
    accessoryPrices.pashtbandT16,
    updateFormData
  ]);

  // محاسبه خودکار پیچ‌ها بر اساس نوع ریل و تعداد ریل
  useEffect(() => {
    const railQuantity = parseInt(formData.railQuantity) || 0;
    const railType = formData.railType;
    
    if (railQuantity <= 0 || !railType) {
      return;
    }

    const updates = {};
    
    if (railType === 'T5T9' || railType === 'T5T16') {
      // پیچ نمره ۸: 16 * ((تعداد ریل / 2) - 1)
      const screw8 = Math.ceil(Math.max(0, 16 * ((railQuantity / 2) - 1)));
      if (formData.screw_8 !== screw8) {
        updates.screw_8 = screw8;
      }
      
      // پیچ نمره ۱۰: 2 * [4 + (تعداد ریل * 3)]
      const screw10 = Math.ceil(2 * (4 + (railQuantity * 3)));
      if (formData.screw_10 !== screw10) {
        updates.screw_10 = screw10;
      }
      
      // پیچ نمره ۱۲: 2 * [16 * ((تعداد ریل / 2) - 1)]
      const screw12 = Math.ceil(Math.max(0, 2 * (16 * ((railQuantity / 2) - 1))));
      if (formData.screw_12 !== screw12) {
        updates.screw_12 = screw12;
      }
    } else if (railType === 'T9T16') {
      // پیچ نمره ۸: صفر
      if (formData.screw_8 !== 0) {
        updates.screw_8 = 0;
      }
      
      // پیچ نمره ۱۰: صفر
      if (formData.screw_10 !== 0) {
        updates.screw_10 = 0;
      }
      
      // پیچ نمره ۱۲: [2 * (4 + (3 * تعداد ریل))] + [32 * ((تعداد ریل / 2) - 1)]
      const screw12 = Math.ceil(Math.max(0, 
        (2 * (4 + (3 * railQuantity))) + (32 * ((railQuantity / 2) - 1))
      ));
      if (formData.screw_12 !== screw12) {
        updates.screw_12 = screw12;
      }
    }
    
    if (Object.keys(updates).length > 0) {
      console.log("محاسبه پیچ‌ها:", {
        railType,
        railQuantity,
        updates
      });
      updateFormData(updates);
    }
  }, [
    formData.railQuantity,
    formData.railType,
    formData.screw_8,
    formData.screw_10,
    formData.screw_12,
    updateFormData
  ]);

  // دریافت قیمت ریل از دیتابیس بر اساس مدل، نوع و کشور
  useEffect(() => {
    const fetchRailPrice = async () => {
      const { railType, railVariant, railCountry } = formData;

      if (railType && railVariant && railCountry) {
        try {
          // TODO: این باید با API واقعی جایگزین شود
          // فعلاً از قیمت نمونه استفاده می‌کنیم

          // قیمت‌های نمونه برای تست
          const samplePrices = {
            "T5T9-سوپرساورا-اسپانیا": 96278500,
            "T5T16-سوپرساورا-اسپانیا": 208240000,
            "T9T16-سوپرساورا-اسپانیا": 250000000,
          };

          const priceKey = `${railType}-${railVariant}-${railCountry}`;
          const price = samplePrices[priceKey] || 96278500; // قیمت پیش‌فرض

          console.log("دریافت قیمت ریل:", {
            railType,
            railVariant,
            railCountry,
            priceKey,
            price,
          });

          // تنظیم واحد بر اساس نوع ریل
          const unit = "جفت"; // می‌تواند بر اساس نوع ریل تغییر کند

          // تبدیل قیمت به عدد صحیح برای جلوگیری از مشکلات اعشاری
          const intPrice = parseInt(price);

          if (formData.railPrice !== intPrice || formData.railUnit !== unit) {
            console.log("به‌روزرسانی قیمت و واحد:", { price: intPrice, unit });
            updateFormData({
              railPrice: intPrice,
              railUnit: unit,
            });
          }
        } catch (error) {
          console.error("خطا در دریافت قیمت ریل:", error);
        }
      }
    };

    fetchRailPrice();
  }, [
    formData.railType,
    formData.railVariant,
    formData.railCountry,
    updateFormData,
  ]);

  // محاسبه قیمت کل ریل
  const calculateRailTotalPrice = () => {
    // استفاده از parseInt برای اطمینان از اعداد صحیح
    const quantity = parseInt(formData.railQuantity) || 0;
    const price = parseInt(formData.railPrice) || 0;
    const totalPrice = quantity * price;
    console.log("محاسبه قیمت کل:", { quantity, price, totalPrice });
    return totalPrice;
  };

  // فرمت کردن اعداد با جداکننده هزارگان بدون اعشار
  const formatPrice = (num) => {
    if (!num && num !== 0) return "0";
    // استفاده از parseInt برای حذف کامل اعشار بدون گرد کردن
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(parseInt(num));
  };

  // محاسبه قیمت کل متعلق
  const calculateAccessoryTotal = (quantity, unitPrice) => {
    const qty = parseInt(quantity) || 0;
    const price = parseInt(unitPrice) || 0;
    return qty * price;
  };

  return (
    <StepContainer>
      {/* اطلاعات از صفحه قبل */}
      <ProfessionalCard
        title="اطلاعات پایه"
        icon={<Icon name="info" size="large" />}
        elevation={2}
      >
        <div
          style={{
            display: "grid",
            gap: "1rem",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          }}
        >
          <ProfessionalFormGroup label="ظرفیت آسانسور">
            <ProfessionalSelect
              options={[
                {
                  value: String(formData.capacity || ""),
                  label: formData.capacity
                    ? `${formData.capacity} نفر`
                    : "انتخاب نشده",
                },
              ]}
              value={String(formData.capacity || "")}
              disabled
            />
          </ProfessionalFormGroup>

          <ProfessionalFormGroup label="تعداد طبقات">
            <ProfessionalSelect
              options={[
                {
                  value: String(formData.floors || ""),
                  label: formData.floors
                    ? `${formData.floors} طبقه`
                    : "انتخاب نشده",
                },
              ]}
              value={String(formData.floors || "")}
              disabled
            />
          </ProfessionalFormGroup>

          <ProfessionalFormGroup label="تعداد درب کابین">
            <ProfessionalSelect
              options={[
                {
                  value: String(formData.totalCabinDoors || ""),
                  label: formData.totalCabinDoors
                    ? String(formData.totalCabinDoors)
                    : "انتخاب نشده",
                },
              ]}
              value={String(formData.totalCabinDoors || "")}
              disabled
            />
          </ProfessionalFormGroup>

          <ProfessionalFormGroup label="تعداد درب طبقات">
            <ProfessionalSelect
              options={[
                {
                  value: String(formData.stops || ""),
                  label: formData.stops
                    ? String(formData.stops)
                    : "انتخاب نشده",
                },
              ]}
              value={String(formData.stops || "")}
              disabled
            />
          </ProfessionalFormGroup>
        </div>

        <InfoBox>
          بر اساس ظرفیت آسانسور، یکی از این سایزها پیشنهاد می‌شود:
          <br />• برای ۶ و ۸ نفره: <strong>T5T9</strong>
          <br />• برای ۱۰ و ۱۳ نفره: <strong>T5T16</strong>
          <br />• برای ۱۶ نفر و بیشتر: <strong>T9T16</strong>
        </InfoBox>
      </ProfessionalCard>

      {/* مشخصات ریل */}
      <ProfessionalCard
        title="ریل"
        icon={<Icon name="settings" size="large" />}
        elevation={2}
        style={{ marginTop: "2rem" }}
      >
        <div
          style={{
            display: "grid",
            gap: "1rem",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          }}
        >
          {/* مدل */}
          <ProfessionalFormGroup label="مدل *">
            <ProfessionalSelect
              options={[
                { value: "", label: "انتخاب کنید..." },
                { value: "T5T9", label: "T5T9" },
                { value: "T5T16", label: "T5T16" },
                { value: "T9T16", label: "T9T16" },
              ]}
              value={formData.railType || ""}
              onChange={(value) => updateFormData({ railType: value })}
            />
          </ProfessionalFormGroup>

          {/* نوع */}
          <ProfessionalFormGroup label="نوع *">
            <ProfessionalSelect
              options={[
                { value: "", label: "انتخاب کنید..." },
                { value: "سوپرساورا", label: "سوپرساورا" },
                { value: "معمولی", label: "معمولی" },
              ]}
              value={formData.railVariant || ""}
              onChange={(value) => updateFormData({ railVariant: value })}
            />
          </ProfessionalFormGroup>

          {/* کشور */}
          <ProfessionalFormGroup label="کشور *">
            <ProfessionalSelect
              options={[
                { value: "", label: "انتخاب کنید..." },
                { value: "اسپانیا", label: "اسپانیا" },
                { value: "ایران", label: "ایران" },
                { value: "چین", label: "چین" },
                { value: "ترکیه", label: "ترکیه" },
              ]}
              value={formData.railCountry || ""}
              onChange={(value) => updateFormData({ railCountry: value })}
            />
          </ProfessionalFormGroup>

          {/* واحد - غیرقابل ویرایش */}
          <ProfessionalFormGroup label="واحد">
            <ProfessionalSelect
              options={[
                { value: "جفت", label: "جفت" },
                { value: "عدد", label: "عدد" },
                { value: "متر", label: "متر" },
              ]}
              value={formData.railUnit || "جفت"}
              disabled
            />
          </ProfessionalFormGroup>

          {/* تعداد - از فرمول محاسبه می‌شود یا قابل ویرایش دستی */}
          <ProfessionalFormGroup label="تعداد">
            <ProfessionalNumberInput
              value={formData.railQuantity || ""}
              onChange={handleRailQuantityChange}
              min={0}
              placeholder="تعداد ریل"
            />
          </ProfessionalFormGroup>

          {/* قیمت - غیرقابل ویرایش */}
          <ProfessionalFormGroup label="قیمت (ریال)">
            <PriceDisplay>{formatPrice(formData.railPrice || 0)}</PriceDisplay>
          </ProfessionalFormGroup>

          {/* قیمت کل - محاسبه شده */}
          <ProfessionalFormGroup label="قیمت کل (ریال)">
            <PriceDisplay highlight>
              {formatPrice(calculateRailTotalPrice())}
            </PriceDisplay>
          </ProfessionalFormGroup>
        </div>
      </ProfessionalCard>

      {/* متعلقات */}
      <ProfessionalCard
        title="متعلقات"
        icon={<Icon name="settings" size="large" />}
        elevation={2}
        style={{ marginTop: "2rem" }}
      >
        {/* T5T9 */}
        {formData.railType === "T5T9" && (
          <div>
            <SectionTitle>متعلقات T5T9</SectionTitle>
            <AccessoriesGrid>
              {/* Header */}
              <AccessoryHeader>
                <div>نام</div>
                <div>تعداد</div>
                <div>قیمت واحد (ریال)</div>
                <div>قیمت کل (ریال)</div>
              </AccessoryHeader>

              {/* براکت T9 */}
              <AccessoryItem>
                <div>
                  <strong>براکت T9</strong>
                  <div
                    style={{
                      fontSize: "0.85rem",
                      color: "#6c757d",
                      marginTop: "0.25rem",
                    }}
                  >
                    براکت کابین
                  </div>
                </div>
                <ProfessionalNumberInput
                  value={formData.bracket_t9 || ""}
                  onChange={(value) => handleBracketChange("t9", value)}
                  placeholder="تعداد"
                  min={0}
                />
                <PriceDisplay>
                  {formatPrice(accessoryPrices.bracketCabinT9)}
                </PriceDisplay>
                <PriceDisplay highlight>
                  {formatPrice(
                    calculateAccessoryTotal(
                      formData.bracket_t9,
                      accessoryPrices.bracketCabinT9
                    )
                  )}
                </PriceDisplay>
              </AccessoryItem>

              {/* براکت T5 */}
              <AccessoryItem>
                <div>
                  <strong>براکت T5</strong>
                  <div
                    style={{
                      fontSize: "0.85rem",
                      color: "#6c757d",
                      marginTop: "0.25rem",
                    }}
                  >
                    براکت وزنه
                  </div>
                </div>
                <ProfessionalNumberInput
                  value={formData.bracket_t5 || ""}
                  onChange={(value) => handleBracketChange("t5", value)}
                  placeholder="تعداد"
                  min={0}
                />
                <PriceDisplay>
                  {formatPrice(accessoryPrices.bracketWeightT5)}
                </PriceDisplay>
                <PriceDisplay highlight>
                  {formatPrice(
                    calculateAccessoryTotal(
                      formData.bracket_t5,
                      accessoryPrices.bracketWeightT5
                    )
                  )}
                </PriceDisplay>
              </AccessoryItem>

              {/* لقمه T9 */}
              <AccessoryItem>
                <strong>لقمه T9</strong>
                <ProfessionalNumberInput
                  value={formData.loghme_t9 || ""}
                  onChange={(value) => handleLocmeChange("t9", value)}
                  placeholder="محاسبه از فرمول"
                  min={0}
                />
                <PriceDisplay>
                  {formatPrice(accessoryPrices.locmeT9)}
                </PriceDisplay>
                <PriceDisplay highlight>
                  {formatPrice(
                    calculateAccessoryTotal(
                      formData.loghme_t9,
                      accessoryPrices.locmeT9
                    )
                  )}
                </PriceDisplay>
              </AccessoryItem>

              {/* لقمه T5 */}
              <AccessoryItem>
                <strong>لقمه T5</strong>
                <ProfessionalNumberInput
                  value={formData.loghme_t5 || ""}
                  onChange={(value) => handleLocmeChange("t5", value)}
                  placeholder="محاسبه از فرمول"
                  min={0}
                />
                <PriceDisplay>
                  {formatPrice(accessoryPrices.locmeT5)}
                </PriceDisplay>
                <PriceDisplay highlight>
                  {formatPrice(
                    calculateAccessoryTotal(
                      formData.loghme_t5,
                      accessoryPrices.locmeT5
                    )
                  )}
                </PriceDisplay>
              </AccessoryItem>

              {/* پشت‌بند T5 */}
              <AccessoryItem>
                <strong>پشت‌بند T5</strong>
                <ProfessionalNumberInput
                  value={formData.pashtband_t5 || ""}
                  onChange={(value) => updateFormData({ pashtband_t5: value })}
                  placeholder="تعداد"
                  min={0}
                  disabled
                  style={{ backgroundColor: "#f8f9fa" }}
                />
                <PriceDisplay>
                  {formatPrice(accessoryPrices.pashtbandT5)}
                </PriceDisplay>
                <PriceDisplay highlight>
                  {formatPrice(
                    calculateAccessoryTotal(
                      formData.pashtband_t5,
                      accessoryPrices.pashtbandT5
                    )
                  )}
                </PriceDisplay>
              </AccessoryItem>

              {/* پشت‌بند T9 */}
              <AccessoryItem>
                <strong>پشت‌بند T9</strong>
                <ProfessionalNumberInput
                  value={formData.pashtband_t9 || ""}
                  onChange={(value) => updateFormData({ pashtband_t9: value })}
                  placeholder="تعداد"
                  min={0}
                  disabled
                  style={{ backgroundColor: "#f8f9fa" }}
                />
                <PriceDisplay>
                  {formatPrice(accessoryPrices.pashtbandT9)}
                </PriceDisplay>
                <PriceDisplay highlight>
                  {formatPrice(
                    calculateAccessoryTotal(
                      formData.pashtband_t9,
                      accessoryPrices.pashtbandT9
                    )
                  )}
                </PriceDisplay>
              </AccessoryItem>

              {/* پیچ نمره ۸ */}
              <AccessoryItem>
                <strong>پیچ نمره ۸</strong>
                <ProfessionalNumberInput
                  value={formData.screw_8 || ""}
                  onChange={(value) => updateFormData({ screw_8: value })}
                  placeholder="تعداد"
                  min={0}
                />
                <PriceDisplay>
                  {formatPrice(accessoryPrices.screw8)}
                </PriceDisplay>
                <PriceDisplay highlight>
                  {formatPrice(
                    calculateAccessoryTotal(
                      formData.screw_8,
                      accessoryPrices.screw8
                    )
                  )}
                </PriceDisplay>
              </AccessoryItem>

              {/* پیچ نمره ۱۰ */}
              <AccessoryItem>
                <strong>پیچ نمره ۱۰</strong>
                <ProfessionalNumberInput
                  value={formData.screw_10 || ""}
                  onChange={(value) => updateFormData({ screw_10: value })}
                  placeholder="تعداد"
                  min={0}
                />
                <PriceDisplay>
                  {formatPrice(accessoryPrices.screw10)}
                </PriceDisplay>
                <PriceDisplay highlight>
                  {formatPrice(
                    calculateAccessoryTotal(
                      formData.screw_10,
                      accessoryPrices.screw10
                    )
                  )}
                </PriceDisplay>
              </AccessoryItem>

              {/* پیچ نمره ۱۲ */}
              <AccessoryItem>
                <strong>پیچ نمره ۱۲</strong>
                <ProfessionalNumberInput
                  value={formData.screw_12 || ""}
                  onChange={(value) => updateFormData({ screw_12: value })}
                  placeholder="تعداد"
                  min={0}
                />
                <PriceDisplay>
                  {formatPrice(accessoryPrices.screw12)}
                </PriceDisplay>
                <PriceDisplay highlight>
                  {formatPrice(
                    calculateAccessoryTotal(
                      formData.screw_12,
                      accessoryPrices.screw12
                    )
                  )}
                </PriceDisplay>
              </AccessoryItem>
            </AccessoriesGrid>
          </div>
        )}

        {/* T5T16 */}
        {formData.railType === "T5T16" && (
          <div>
            <SectionTitle>متعلقات T5T16</SectionTitle>
            <AccessoriesGrid>
              {/* Header */}
              <AccessoryHeader>
                <div>نام</div>
                <div>تعداد</div>
                <div>قیمت واحد (ریال)</div>
                <div>قیمت کل (ریال)</div>
              </AccessoryHeader>

              {/* براکت T16 */}
              <AccessoryItem>
                <div>
                  <strong>براکت T16</strong>
                  <div
                    style={{
                      fontSize: "0.85rem",
                      color: "#6c757d",
                      marginTop: "0.25rem",
                    }}
                  >
                    براکت کابین
                  </div>
                </div>
                <ProfessionalNumberInput
                  value={formData.bracket_t16 || ""}
                  onChange={(value) => handleBracketChange("t16", value)}
                  placeholder="تعداد"
                  min={0}
                />
                <PriceDisplay>
                  {formatPrice(accessoryPrices.bracketCabinT16)}
                </PriceDisplay>
                <PriceDisplay highlight>
                  {formatPrice(
                    calculateAccessoryTotal(
                      formData.bracket_t16,
                      accessoryPrices.bracketCabinT16
                    )
                  )}
                </PriceDisplay>
              </AccessoryItem>

              {/* براکت T5 */}
              <AccessoryItem>
                <div>
                  <strong>براکت T5</strong>
                  <div
                    style={{
                      fontSize: "0.85rem",
                      color: "#6c757d",
                      marginTop: "0.25rem",
                    }}
                  >
                    براکت وزنه
                  </div>
                </div>
                <ProfessionalNumberInput
                  value={formData.bracket_t5 || ""}
                  onChange={(value) => handleBracketChange("t5", value)}
                  placeholder="تعداد"
                  min={0}
                />
                <PriceDisplay>
                  {formatPrice(accessoryPrices.bracketWeightT5)}
                </PriceDisplay>
                <PriceDisplay highlight>
                  {formatPrice(
                    calculateAccessoryTotal(
                      formData.bracket_t5,
                      accessoryPrices.bracketWeightT5
                    )
                  )}
                </PriceDisplay>
              </AccessoryItem>

              {/* لقمه T16 */}
              <AccessoryItem>
                <strong>لقمه T16</strong>
                <ProfessionalNumberInput
                  value={formData.loghme_t16 || ""}
                  onChange={(value) => handleLocmeChange("t16", value)}
                  placeholder="محاسبه از فرمول"
                  min={0}
                />
                <PriceDisplay>
                  {formatPrice(accessoryPrices.locmeT16)}
                </PriceDisplay>
                <PriceDisplay highlight>
                  {formatPrice(
                    calculateAccessoryTotal(
                      formData.loghme_t16,
                      accessoryPrices.locmeT16
                    )
                  )}
                </PriceDisplay>
              </AccessoryItem>

              {/* لقمه T5 */}
              <AccessoryItem>
                <strong>لقمه T5</strong>
                <ProfessionalNumberInput
                  value={formData.loghme_t5 || ""}
                  onChange={(value) => handleLocmeChange("t5", value)}
                  placeholder="محاسبه از فرمول"
                  min={0}
                />
                <PriceDisplay>
                  {formatPrice(accessoryPrices.locmeT5)}
                </PriceDisplay>
                <PriceDisplay highlight>
                  {formatPrice(
                    calculateAccessoryTotal(
                      formData.loghme_t5,
                      accessoryPrices.locmeT5
                    )
                  )}
                </PriceDisplay>
              </AccessoryItem>

              {/* پشت‌بند T5 */}
              <AccessoryItem>
                <strong>پشت‌بند T5</strong>
                <ProfessionalNumberInput
                  value={formData.pashtband_t5 || ""}
                  onChange={(value) => updateFormData({ pashtband_t5: value })}
                  placeholder="تعداد"
                  min={0}
                  disabled
                  style={{ backgroundColor: "#f8f9fa" }}
                />
                <PriceDisplay>
                  {formatPrice(accessoryPrices.pashtbandT5)}
                </PriceDisplay>
                <PriceDisplay highlight>
                  {formatPrice(
                    calculateAccessoryTotal(
                      formData.pashtband_t5,
                      accessoryPrices.pashtbandT5
                    )
                  )}
                </PriceDisplay>
              </AccessoryItem>

              {/* پشت‌بند T16 */}
              <AccessoryItem>
                <strong>پشت‌بند T16</strong>
                <ProfessionalNumberInput
                  value={formData.pashtband_t16 || ""}
                  onChange={(value) => updateFormData({ pashtband_t16: value })}
                  placeholder="تعداد"
                  min={0}
                  disabled
                  style={{ backgroundColor: "#f8f9fa" }}
                />
                <PriceDisplay>
                  {formatPrice(accessoryPrices.pashtbandT16)}
                </PriceDisplay>
                <PriceDisplay highlight>
                  {formatPrice(
                    calculateAccessoryTotal(
                      formData.pashtband_t16,
                      accessoryPrices.pashtbandT16
                    )
                  )}
                </PriceDisplay>
              </AccessoryItem>

              {/* پیچ نمره ۸ */}
              <AccessoryItem>
                <strong>پیچ نمره ۸</strong>
                <ProfessionalNumberInput
                  value={formData.screw_8 || ""}
                  onChange={(value) => updateFormData({ screw_8: value })}
                  placeholder="تعداد"
                  min={0}
                />
                <PriceDisplay>
                  {formatPrice(accessoryPrices.screw8)}
                </PriceDisplay>
                <PriceDisplay highlight>
                  {formatPrice(
                    calculateAccessoryTotal(
                      formData.screw_8,
                      accessoryPrices.screw8
                    )
                  )}
                </PriceDisplay>
              </AccessoryItem>

              {/* پیچ نمره ۱۰ */}
              <AccessoryItem>
                <strong>پیچ نمره ۱۰</strong>
                <ProfessionalNumberInput
                  value={formData.screw_10 || ""}
                  onChange={(value) => updateFormData({ screw_10: value })}
                  placeholder="تعداد"
                  min={0}
                />
                <PriceDisplay>
                  {formatPrice(accessoryPrices.screw10)}
                </PriceDisplay>
                <PriceDisplay highlight>
                  {formatPrice(
                    calculateAccessoryTotal(
                      formData.screw_10,
                      accessoryPrices.screw10
                    )
                  )}
                </PriceDisplay>
              </AccessoryItem>

              {/* پیچ نمره ۱۲ */}
              <AccessoryItem>
                <strong>پیچ نمره ۱۲</strong>
                <ProfessionalNumberInput
                  value={formData.screw_12 || ""}
                  onChange={(value) => updateFormData({ screw_12: value })}
                  placeholder="تعداد"
                  min={0}
                />
                <PriceDisplay>
                  {formatPrice(accessoryPrices.screw12)}
                </PriceDisplay>
                <PriceDisplay highlight>
                  {formatPrice(
                    calculateAccessoryTotal(
                      formData.screw_12,
                      accessoryPrices.screw12
                    )
                  )}
                </PriceDisplay>
              </AccessoryItem>
            </AccessoriesGrid>
          </div>
        )}

        {/* T9T16 */}
        {formData.railType === "T9T16" && (
          <div>
            <SectionTitle>متعلقات T9T16</SectionTitle>
            <AccessoriesGrid>
              {/* Header */}
              <AccessoryHeader>
                <div>نام</div>
                <div>تعداد</div>
                <div>قیمت واحد (ریال)</div>
                <div>قیمت کل (ریال)</div>
              </AccessoryHeader>

              {/* براکت T16 */}
              <AccessoryItem>
                <div>
                  <strong>براکت T16</strong>
                  <div
                    style={{
                      fontSize: "0.85rem",
                      color: "#6c757d",
                      marginTop: "0.25rem",
                    }}
                  >
                    براکت کابین
                  </div>
                </div>
                <ProfessionalNumberInput
                  value={formData.bracket_t16 || ""}
                  onChange={(value) => handleBracketChange("t16", value)}
                  placeholder="تعداد"
                  min={0}
                />
                <PriceDisplay>
                  {formatPrice(accessoryPrices.bracketCabinT16)}
                </PriceDisplay>
                <PriceDisplay highlight>
                  {formatPrice(
                    calculateAccessoryTotal(
                      formData.bracket_t16,
                      accessoryPrices.bracketCabinT16
                    )
                  )}
                </PriceDisplay>
              </AccessoryItem>

              {/* براکت T9 */}
              <AccessoryItem>
                <div>
                  <strong>براکت T9</strong>
                  <div
                    style={{
                      fontSize: "0.85rem",
                      color: "#6c757d",
                      marginTop: "0.25rem",
                    }}
                  >
                    براکت وزنه
                  </div>
                </div>
                <ProfessionalNumberInput
                  value={formData.bracket_t9 || ""}
                  onChange={(value) => handleBracketChange("t9", value)}
                  placeholder="تعداد"
                  min={0}
                />
                <PriceDisplay>
                  {formatPrice(accessoryPrices.bracketWeightT9)}
                </PriceDisplay>
                <PriceDisplay highlight>
                  {formatPrice(
                    calculateAccessoryTotal(
                      formData.bracket_t9,
                      accessoryPrices.bracketWeightT9
                    )
                  )}
                </PriceDisplay>
              </AccessoryItem>

              {/* لقمه T16 */}
              <AccessoryItem>
                <strong>لقمه T16</strong>
                <ProfessionalNumberInput
                  value={formData.loghme_t16 || ""}
                  onChange={(value) => handleLocmeChange("t16", value)}
                  placeholder="محاسبه از فرمول"
                  min={0}
                />
                <PriceDisplay>
                  {formatPrice(accessoryPrices.locmeT16)}
                </PriceDisplay>
                <PriceDisplay highlight>
                  {formatPrice(
                    calculateAccessoryTotal(
                      formData.loghme_t16,
                      accessoryPrices.locmeT16
                    )
                  )}
                </PriceDisplay>
              </AccessoryItem>

              {/* لقمه T9 */}
              <AccessoryItem>
                <strong>لقمه T9</strong>
                <ProfessionalNumberInput
                  value={formData.loghme_t9 || ""}
                  onChange={(value) => handleLocmeChange("t9", value)}
                  placeholder="محاسبه از فرمول"
                  min={0}
                />
                <PriceDisplay>
                  {formatPrice(accessoryPrices.locmeT9)}
                </PriceDisplay>
                <PriceDisplay highlight>
                  {formatPrice(
                    calculateAccessoryTotal(
                      formData.loghme_t9,
                      accessoryPrices.locmeT9
                    )
                  )}
                </PriceDisplay>
              </AccessoryItem>

              {/* پشت‌بند T9 */}
              <AccessoryItem>
                <strong>پشت‌بند T9</strong>
                <ProfessionalNumberInput
                  value={formData.pashtband_t9 || ""}
                  onChange={(value) => updateFormData({ pashtband_t9: value })}
                  placeholder="تعداد"
                  min={0}
                  disabled
                  style={{ backgroundColor: "#f8f9fa" }}
                />
                <PriceDisplay>
                  {formatPrice(accessoryPrices.pashtbandT9)}
                </PriceDisplay>
                <PriceDisplay highlight>
                  {formatPrice(
                    calculateAccessoryTotal(
                      formData.pashtband_t9,
                      accessoryPrices.pashtbandT9
                    )
                  )}
                </PriceDisplay>
              </AccessoryItem>

              {/* پشت‌بند T16 */}
              <AccessoryItem>
                <strong>پشت‌بند T16</strong>
                <ProfessionalNumberInput
                  value={formData.pashtband_t16 || ""}
                  onChange={(value) => updateFormData({ pashtband_t16: value })}
                  placeholder="تعداد"
                  min={0}
                  disabled
                  style={{ backgroundColor: "#f8f9fa" }}
                />
                <PriceDisplay>
                  {formatPrice(accessoryPrices.pashtbandT16)}
                </PriceDisplay>
                <PriceDisplay highlight>
                  {formatPrice(
                    calculateAccessoryTotal(
                      formData.pashtband_t16,
                      accessoryPrices.pashtbandT16
                    )
                  )}
                </PriceDisplay>
              </AccessoryItem>

              {/* پیچ نمره ۱۲ */}
              <AccessoryItem>
                <strong>پیچ نمره ۱۲</strong>
                <ProfessionalNumberInput
                  value={formData.screw_12 || ""}
                  onChange={(value) => updateFormData({ screw_12: value })}
                  placeholder="تعداد"
                  min={0}
                />
                <PriceDisplay>
                  {formatPrice(accessoryPrices.screw12)}
                </PriceDisplay>
                <PriceDisplay highlight>
                  {formatPrice(
                    calculateAccessoryTotal(
                      formData.screw_12,
                      accessoryPrices.screw12
                    )
                  )}
                </PriceDisplay>
              </AccessoryItem>
            </AccessoriesGrid>
          </div>
        )}
      </ProfessionalCard>

      {/* درب طبقات */}
      <ProfessionalCard
        title="درب طبقات"
        icon={<Icon name="door" size="large" />}
        elevation={2}
        style={{ marginTop: "2rem" }}
      >
        <ProfessionalFormGroup label="تعداد درب طبقات">
          <ProfessionalNumberInput
            value={formData.totalFloorDoors || formData.stops || ""}
            onChange={(value) =>
              updateFormData({ totalFloorDoors: parseInt(value) || 0 })
            }
            min={0}
            placeholder="تعداد درب طبقات"
          />
        </ProfessionalFormGroup>

        {/* انتخاب نوع درب */}
        <OptionGrid>
          {floorDoorTypeOptions.map((option) => {
            const isSelected = formData.floorDoorType === option.id;
            return (
              <OptionCard
                key={option.id}
                selected={isSelected}
                onClick={() => handleFloorDoorTypeSelect(option.id)}
              >
                <OptionIcon selected={isSelected}>{option.icon}</OptionIcon>
                <OptionTitle selected={isSelected}>{option.title}</OptionTitle>
              </OptionCard>
            );
          })}
        </OptionGrid>

        {/* درب اتوماتیک */}
        {(formData.floorDoorType === "automatic" ||
          formData.floorDoorType === "combined") && (
          <div style={{ marginTop: "2rem" }}>
            <SectionTitle>درب طبقات اتوماتیک</SectionTitle>

            {formData.floorDoorType === "combined" && (
              <ProfessionalFormGroup label="تعداد درب طبقات اتوماتیک *">
                <ProfessionalNumberInput
                  value={formData.automaticDoorCount || ""}
                  onChange={(value) =>
                    updateFormData({ automaticDoorCount: parseInt(value) || 0 })
                  }
                  min={0}
                  placeholder="ورود عدد صحیح"
                />
              </ProfessionalFormGroup>
            )}

            {/* فیلترها */}
            <SectionTitle>فیلتر</SectionTitle>
            <div
              style={{
                display: "grid",
                gap: "1rem",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                marginTop: "1rem",
              }}
            >
              <ProfessionalFormGroup label="سایز *">
                <ProfessionalSelect
                  options={[
                    { value: "", label: "انتخاب کنید..." },
                    ...Array.from(
                      new Set(
                        floorDoorsData
                          .filter((door) => {
                            const doorData = door.data || door;
                            const doorType = getFieldValue(doorData, "نوع درب", "نوع", "type");
                            return doorType && (doorType.toString() === "تلسکوپی" || doorType.toString() === "سانترال");
                          })
                          .map((door) => {
                            const doorData = door.data || door;
                            const size = getFieldValue(doorData, "سایز", "size");
                            if (size) {
                              const sizeStr = size.toString();
                              const numberMatch = sizeStr.match(/\d+/);
                              return numberMatch ? numberMatch[0] : sizeStr;
                            }
                            return null;
                          })
                          .filter(Boolean)
                      )
                    )
                      .sort((a, b) => parseInt(a) - parseInt(b))
                      .map((size) => ({
                        value: size.toString(),
                        label: size.toString(),
                      })),
                  ]}
                  value={formData.automaticDoorSize || ""}
                  onChange={(value) => {
                    updateFormData({ 
                      automaticDoorSize: value,
                      automaticDoorHeight: "",
                      automaticDoorBrand: "",
                      automaticDoorLeaves: "",
                      automaticDoorDirection: "",
                      selectedFloorDoorId: null,
                      selectedAutomaticDoorSteelCoverId: null,
                    });
                    setSelectedFloorDoor(null);
                    setSelectedFloorSteelCover(null);
                  }}
                />
              </ProfessionalFormGroup>

              <ProfessionalFormGroup label="ارتفاع *">
                <ProfessionalSelect
                  options={[
                    { value: "", label: "انتخاب کنید..." },
                    ...Array.from(
                      new Set(
                        floorDoorsData
                          .filter((door) => {
                            const doorData = door.data || door;
                            const doorType = getFieldValue(doorData, "نوع درب", "نوع", "type");
                            if (!doorType || (doorType.toString() !== "تلسکوپی" && doorType.toString() !== "سانترال")) {
                              return false;
                            }
                            if (!formData.automaticDoorSize) return false;
                            const size = getFieldValue(doorData, "سایز", "size");
                            if (!size) return false;
                            const sizeStr = size.toString();
                            const sizeNumberMatch = sizeStr.match(/\d+/);
                            const sizeNumber = sizeNumberMatch ? sizeNumberMatch[0] : sizeStr;
                            return sizeNumber === formData.automaticDoorSize || sizeStr.includes(formData.automaticDoorSize);
                          })
                          .map((door) => {
                            const doorData = door.data || door;
                            return getFieldValue(doorData, "ارتفاع", "height");
                          })
                          .filter(Boolean)
                      )
                    )
                      .sort((a, b) => parseInt(a) - parseInt(b))
                      .map((height) => ({
                        value: height.toString(),
                        label: height.toString(),
                      })),
                  ]}
                  value={formData.automaticDoorHeight || ""}
                  onChange={(value) => {
                    updateFormData({ 
                      automaticDoorHeight: value,
                      automaticDoorBrand: "",
                      automaticDoorLeaves: "",
                      automaticDoorDirection: "",
                      selectedFloorDoorId: null,
                      selectedAutomaticDoorSteelCoverId: null,
                    });
                    setSelectedFloorDoor(null);
                    setSelectedFloorSteelCover(null);
                  }}
                  disabled={!formData.automaticDoorSize}
                />
              </ProfessionalFormGroup>

              <ProfessionalFormGroup label="برند *">
                <ProfessionalSelect
                  options={[
                    { value: "", label: "انتخاب کنید..." },
                    ...Array.from(
                      new Set(
                        floorDoorsData
                          .filter((door) => {
                            const doorData = door.data || door;
                            const doorType = getFieldValue(doorData, "نوع درب", "نوع", "type");
                            if (!doorType || (doorType.toString() !== "تلسکوپی" && doorType.toString() !== "سانترال")) {
                              return false;
                            }
                            if (!formData.automaticDoorSize || !formData.automaticDoorHeight) return false;
                            const size = getFieldValue(doorData, "سایز", "size");
                            const height = getFieldValue(doorData, "ارتفاع", "height");
                            if (!size || !height) return false;
                            const sizeStr = size.toString();
                            const sizeNumberMatch = sizeStr.match(/\d+/);
                            const sizeNumber = sizeNumberMatch ? sizeNumberMatch[0] : sizeStr;
                            const sizeMatch = sizeNumber === formData.automaticDoorSize || sizeStr.includes(formData.automaticDoorSize);
                            const heightMatch = height && height.toString() === formData.automaticDoorHeight;
                            return sizeMatch && heightMatch;
                          })
                          .map((door) => {
                            const doorData = door.data || door;
                            return getFieldValue(doorData, "برند", "brand");
                          })
                          .filter(Boolean)
                      )
                    )
                      .sort()
                      .map((brand) => ({
                        value: brand.toString(),
                        label: brand.toString(),
                      })),
                  ]}
                  value={formData.automaticDoorBrand || ""}
                  onChange={(value) => {
                    updateFormData({ 
                      automaticDoorBrand: value,
                      automaticDoorLeaves: "",
                      automaticDoorDirection: "",
                      selectedFloorDoorId: null,
                      selectedAutomaticDoorSteelCoverId: null,
                    });
                    setSelectedFloorDoor(null);
                    setSelectedFloorSteelCover(null);
                  }}
                  disabled={!formData.automaticDoorSize || !formData.automaticDoorHeight}
                />
              </ProfessionalFormGroup>

              <ProfessionalFormGroup label="تعداد لت درب *">
                <ProfessionalSelect
                  options={[
                    { value: "", label: "انتخاب کنید..." },
                    ...Array.from(
                      new Set(
                        floorDoorsData
                          .filter((door) => {
                            const doorData = door.data || door;
                            const doorType = getFieldValue(doorData, "نوع درب", "نوع", "type");
                            if (!doorType || (doorType.toString() !== "تلسکوپی" && doorType.toString() !== "سانترال")) {
                              return false;
                            }
                            if (!formData.automaticDoorSize || !formData.automaticDoorHeight || !formData.automaticDoorBrand) return false;
                            const size = getFieldValue(doorData, "سایز", "size");
                            const height = getFieldValue(doorData, "ارتفاع", "height");
                            const brand = getFieldValue(doorData, "برند", "brand");
                            if (!size || !height || !brand) return false;
                            const sizeStr = size.toString();
                            const sizeNumberMatch = sizeStr.match(/\d+/);
                            const sizeNumber = sizeNumberMatch ? sizeNumberMatch[0] : sizeStr;
                            const sizeMatch = sizeNumber === formData.automaticDoorSize || sizeStr.includes(formData.automaticDoorSize);
                            const heightMatch = height && height.toString() === formData.automaticDoorHeight;
                            const brandMatch = brand && brand.toString() === formData.automaticDoorBrand;
                            return sizeMatch && heightMatch && brandMatch;
                          })
                          .map((door) => {
                            const doorData = door.data || door;
                            return getFieldValue(doorData, "تعداد لت درب", "doorLeaves", "leaves");
                          })
                          .filter(Boolean)
                      )
                    )
                      .sort()
                      .map((leaves) => ({
                        value: leaves.toString(),
                        label: leaves.toString(),
                      })),
                  ]}
                  value={formData.automaticDoorLeaves || ""}
                  onChange={(value) => {
                    updateFormData({ 
                      automaticDoorLeaves: value,
                      automaticDoorDirection: "",
                      selectedFloorDoorId: null,
                      selectedAutomaticDoorSteelCoverId: null,
                    });
                    setSelectedFloorDoor(null);
                    setSelectedFloorSteelCover(null);
                  }}
                  disabled={!formData.automaticDoorSize || !formData.automaticDoorHeight || !formData.automaticDoorBrand}
                />
              </ProfessionalFormGroup>

              <ProfessionalFormGroup label="جهت *">
                <ProfessionalSelect
                  options={[
                    { value: "", label: "انتخاب کنید..." },
                    { value: "چپ", label: "چپ" },
                    { value: "راست", label: "راست" },
                    { value: "سانترال", label: "سانترال" },
                  ]}
                  value={formData.automaticDoorDirection || ""}
                  onChange={(value) => {
                    updateFormData({ 
                      automaticDoorDirection: value,
                      selectedFloorDoorId: null,
                      selectedAutomaticDoorSteelCoverId: null,
                    });
                    setSelectedFloorDoor(null);
                    setSelectedFloorSteelCover(null);
                  }}
                  disabled={!formData.automaticDoorSize || !formData.automaticDoorHeight || !formData.automaticDoorBrand || !formData.automaticDoorLeaves}
                />
              </ProfessionalFormGroup>
            </div>

            {/* لیست درب‌های فیلتر شده برای انتخاب */}
            {filteredAutomaticDoors.length > 0 && (
              <ProfessionalFormGroup label="انتخاب درب *" style={{ marginTop: "1.5rem" }}>
                <ProfessionalSelect
                  options={[
                    { value: "", label: "انتخاب کنید..." },
                    ...filteredAutomaticDoors.map((door) => {
                      const doorData = door.data || door;
                      const productCode = getFieldValue(doorData, "کد کالا", "productCode", "code");
                      const description = getFieldValue(doorData, "شرح کالا", "description");
                      const label = description || productCode || `درب ${door.id}`;
                      return {
                        value: String(door.id),
                        label: label,
                      };
                    }),
                  ]}
                  value={selectedFloorDoor ? String(selectedFloorDoor.id) : ""}
                  onChange={(value) => {
                    if (value) {
                      const door = filteredAutomaticDoors.find((d) => String(d.id) === value);
                      if (door) {
                        setSelectedFloorDoor(door);
                        updateFormData({ 
                          selectedFloorDoorId: parseInt(value),
                          selectedAutomaticDoorSteelCoverId: null,
                        });
                        // Reset روکش استیل when door changes
                        setSelectedFloorSteelCover(null);
                      }
                    } else {
                      setSelectedFloorDoor(null);
                      updateFormData({ 
                        selectedFloorDoorId: null,
                        selectedAutomaticDoorSteelCoverId: null,
                      });
                      // Reset روکش استیل when door is cleared
                      setSelectedFloorSteelCover(null);
                    }
                  }}
                />
              </ProfessionalFormGroup>
            )}

            {/* نمایش اطلاعات درب انتخاب شده */}
            {selectedFloorDoor && (
              <div
                style={{
                  marginTop: "2rem",
                  padding: "1.5rem",
                  background: "#f8f9fa",
                  borderRadius: "8px",
                  border: "1px solid #dee2e6",
                }}
              >
                <SectionTitle>اطلاعات درب انتخاب شده</SectionTitle>
                <div
                  style={{
                    display: "grid",
                    gap: "1rem",
                    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                    marginTop: "1rem",
                  }}
                >
                  {(() => {
                    const doorData = selectedFloorDoor.data || selectedFloorDoor;
                    const productCode = getFieldValue(doorData, "کد کالا", "productCode", "code");
                    const description = getFieldValue(doorData, "شرح کالا", "description");
                    const unit = getFieldValue(doorData, "واحد", "unit");
                    const doorType = getFieldValue(doorData, "نوع درب", "نوع", "type");
                    const size = getFieldValue(doorData, "سایز", "size");
                    const height = getFieldValue(doorData, "ارتفاع", "height");
                    const brand = getFieldValue(doorData, "برند", "brand");
                    const doorLeaves = getFieldValue(doorData, "تعداد لت درب", "doorLeaves", "leaves");
                    const direction = getFieldValue(doorData, "جهت بازشو", "direction");
                    const price = getFieldValue(doorData, "قیمت (ریال)", "قیمت", "price");
                    const quantity = formData.totalFloorDoors || formData.stops || 0;
                    const totalPrice = parseFloat(price || 0) * quantity;

                    return (
                      <>
                        <ProfessionalFormGroup label="کد کالا">
                          <PriceDisplay>{productCode || "-"}</PriceDisplay>
                        </ProfessionalFormGroup>

                        <ProfessionalFormGroup label="شرح کالا">
                          <PriceDisplay>{description || "-"}</PriceDisplay>
                        </ProfessionalFormGroup>

                        <ProfessionalFormGroup label="واحد">
                          <PriceDisplay>{unit || "-"}</PriceDisplay>
                        </ProfessionalFormGroup>

                        <ProfessionalFormGroup label="نوع درب">
                          <PriceDisplay>{doorType || "-"}</PriceDisplay>
                        </ProfessionalFormGroup>

                        <ProfessionalFormGroup label="سایز">
                          <PriceDisplay>{size || "-"}</PriceDisplay>
                        </ProfessionalFormGroup>

                        <ProfessionalFormGroup label="ارتفاع">
                          <PriceDisplay>{height || "-"}</PriceDisplay>
                        </ProfessionalFormGroup>

                        <ProfessionalFormGroup label="برند">
                          <PriceDisplay>{brand || "-"}</PriceDisplay>
                        </ProfessionalFormGroup>

                        <ProfessionalFormGroup label="تعداد لت درب">
                          <PriceDisplay>{doorLeaves || "-"}</PriceDisplay>
                        </ProfessionalFormGroup>

                        <ProfessionalFormGroup label="جهت بازشو">
                          <PriceDisplay>{direction || "-"}</PriceDisplay>
                        </ProfessionalFormGroup>

                        <ProfessionalFormGroup label="قیمت (ریال)">
                          <PriceDisplay>
                            {price ? parseFloat(price).toLocaleString("fa-IR") : "-"}
                          </PriceDisplay>
                        </ProfessionalFormGroup>

                        <ProfessionalFormGroup label="قیمت کل (ریال)">
                          <PriceDisplay highlight>
                            {totalPrice.toLocaleString("fa-IR")}
                          </PriceDisplay>
                        </ProfessionalFormGroup>
                      </>
                    );
                  })()}
                </div>
              </div>
            )}

            {/* انتخاب روکش استیل درب طبقه */}
            {selectedFloorDoor && filteredFloorSteelCovers.length > 0 && (
              <div
                style={{
                  marginTop: "2rem",
                  padding: "1.5rem",
                  background: "#f8f9fa",
                  borderRadius: "8px",
                  border: "1px solid #dee2e6",
                }}
              >
                <SectionTitle>روکش استیل درب طبقه</SectionTitle>
                <InfoBox>
                  روکش استیل درب طبقه بر اساس سایز ({formData.automaticDoorSize})، ارتفاع ({formData.automaticDoorHeight}) و تعداد لت درب ({formData.automaticDoorLeaves}) که وارد کرده‌اید فیلتر شده است.
                </InfoBox>

                <ProfessionalFormGroup label="انتخاب روکش استیل *" style={{ marginTop: "1.5rem" }}>
                  <ProfessionalSelect
                    options={[
                      { value: "", label: "انتخاب کنید..." },
                      ...filteredFloorSteelCovers.map((cover) => {
                        const coverData = cover.data || cover;
                        const productCode = getFieldValue(coverData, "کد کالا", "productCode", "code");
                        const description = getFieldValue(coverData, "شرح کالا", "description", "نام", "name");
                        const price = getFieldValue(coverData, "قیمت (ریال)", "قیمت", "price");
                        
                        let parsedPrice = 0;
                        if (typeof price === "string") {
                          const cleanedPrice = price.replace(/[,،]/g, "");
                          parsedPrice = parseFloat(cleanedPrice) || 0;
                        } else if (typeof price === "number") {
                          parsedPrice = price;
                        }

                        const label = description 
                          ? `${description}${parsedPrice > 0 ? ` - ${parsedPrice.toLocaleString("fa-IR")} ریال` : ""}`
                          : productCode || `روکش ${cover.id}`;
                        return {
                          value: String(cover.id),
                          label: label,
                        };
                      }),
                    ]}
                    value={selectedFloorSteelCover ? String(selectedFloorSteelCover.id) : ""}
                    onChange={(value) => {
                      if (value) {
                        const cover = filteredFloorSteelCovers.find((c) => String(c.id) === value);
                        if (cover) {
                          setSelectedFloorSteelCover(cover);
                        }
                      } else {
                        setSelectedFloorSteelCover(null);
                      }
                    }}
                  />
                </ProfessionalFormGroup>

                {/* نمایش اطلاعات روکش استیل انتخاب شده */}
                {selectedFloorSteelCover && (
                  <div
                    style={{
                      marginTop: "1.5rem",
                      padding: "1rem",
                      background: "#e8f4fd",
                      borderRadius: "8px",
                      border: "1px solid #667eea",
                    }}
                  >
                    <h4 style={{ margin: "0 0 1rem 0", color: "#495057" }}>
                      اطلاعات روکش استیل انتخاب شده
                    </h4>
                    <div
                      style={{
                        display: "grid",
                        gap: "1rem",
                        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                        marginTop: "1rem",
                      }}
                    >
                      {(() => {
                        const coverData = selectedFloorSteelCover.data || selectedFloorSteelCover;
                        const productCode = getFieldValue(coverData, "کد کالا", "productCode", "code");
                        const description = getFieldValue(coverData, "شرح کالا", "description", "نام", "name");
                        const unit = getFieldValue(coverData, "واحد", "unit");
                        const price = getFieldValue(coverData, "قیمت (ریال)", "قیمت", "price");
                        
                        let parsedPrice = 0;
                        if (typeof price === "string") {
                          const cleanedPrice = price.replace(/[,،]/g, "");
                          parsedPrice = parseFloat(cleanedPrice) || 0;
                        } else if (typeof price === "number") {
                          parsedPrice = price;
                        }

                        const quantity = formData.floorDoorType === "combined" 
                          ? (formData.automaticDoorCount || 0)
                          : (formData.totalFloorDoors || formData.stops || 0);
                        const totalPrice = parsedPrice * quantity;

                        return (
                          <>
                            <ProfessionalFormGroup label="کد کالا">
                              <PriceDisplay>{productCode || "-"}</PriceDisplay>
                            </ProfessionalFormGroup>

                            <ProfessionalFormGroup label="شرح کالا">
                              <PriceDisplay>{description || "-"}</PriceDisplay>
                            </ProfessionalFormGroup>

                            <ProfessionalFormGroup label="واحد">
                              <PriceDisplay>{unit || "-"}</PriceDisplay>
                            </ProfessionalFormGroup>

                            <ProfessionalFormGroup label="قیمت واحد (ریال)">
                              <PriceDisplay>
                                {parsedPrice > 0 ? parsedPrice.toLocaleString("fa-IR") : "-"}
                              </PriceDisplay>
                            </ProfessionalFormGroup>

                            <ProfessionalFormGroup label="تعداد">
                              <PriceDisplay>{quantity}</PriceDisplay>
                            </ProfessionalFormGroup>

                            <ProfessionalFormGroup label="قیمت کل (ریال)">
                              <PriceDisplay highlight>
                                {totalPrice.toLocaleString("fa-IR")}
                              </PriceDisplay>
                            </ProfessionalFormGroup>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* درب لولایی */}
        {(formData.floorDoorType === "hinged" ||
          formData.floorDoorType === "combined") && (
          <div style={{ marginTop: "2rem" }}>
            <SectionTitle>درب طبقات لولایی</SectionTitle>

            {formData.floorDoorType === "combined" && (
              <ProfessionalFormGroup label="تعداد درب طبقات لولایی *">
                <ProfessionalNumberInput
                  value={formData.hingedDoorCount || ""}
                  onChange={(value) =>
                    updateFormData({ hingedDoorCount: parseInt(value) || 0 })
                  }
                  min={0}
                  placeholder="ورود عدد صحیح"
                />
              </ProfessionalFormGroup>
            )}

            {/* فیلترها */}
            <SectionTitle>فیلتر</SectionTitle>
            <div
              style={{
                display: "grid",
                gap: "1rem",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                marginTop: "1rem",
              }}
            >
              <ProfessionalFormGroup label="سایز *">
                <ProfessionalSelect
                  options={[
                    { value: "", label: "انتخاب کنید..." },
                    ...Array.from(
                      new Set(
                        floorDoorsData
                          .filter((door) => {
                            const doorData = door.data || door;
                            const doorType = getFieldValue(doorData, "نوع درب", "نوع", "type");
                            return doorType && doorType.toString() === "لولایی";
                          })
                          .map((door) => {
                            const doorData = door.data || door;
                            const size = getFieldValue(doorData, "سایز", "size");
                            if (size) {
                              const sizeStr = size.toString();
                              const numberMatch = sizeStr.match(/\d+/);
                              return numberMatch ? numberMatch[0] : sizeStr;
                            }
                            return null;
                          })
                          .filter(Boolean)
                      )
                    )
                      .sort((a, b) => parseInt(a) - parseInt(b))
                      .map((size) => ({
                        value: size.toString(),
                        label: size.toString(),
                      })),
                  ]}
                  value={formData.hingedDoorSize || ""}
                  onChange={(value) => {
                    updateFormData({ 
                      hingedDoorSize: value,
                      hingedDoorHeight: "",
                      hingedDoorBrand: "",
                      hingedDoorDirection: "",
                      selectedHingedDoorId: null,
                    });
                    setSelectedHingedDoor(null);
                  }}
                />
              </ProfessionalFormGroup>

              <ProfessionalFormGroup label="ارتفاع *">
                <ProfessionalSelect
                  options={[
                    { value: "", label: "انتخاب کنید..." },
                    ...Array.from(
                      new Set(
                        floorDoorsData
                          .filter((door) => {
                            const doorData = door.data || door;
                            const doorType = getFieldValue(doorData, "نوع درب", "نوع", "type");
                            if (!doorType || doorType.toString() !== "لولایی") {
                              return false;
                            }
                            if (!formData.hingedDoorSize) return false;
                            const size = getFieldValue(doorData, "سایز", "size");
                            if (!size) return false;
                            const sizeStr = size.toString();
                            const sizeNumberMatch = sizeStr.match(/\d+/);
                            const sizeNumber = sizeNumberMatch ? sizeNumberMatch[0] : sizeStr;
                            return sizeNumber === formData.hingedDoorSize || sizeStr.includes(formData.hingedDoorSize);
                          })
                          .map((door) => {
                            const doorData = door.data || door;
                            return getFieldValue(doorData, "ارتفاع", "height");
                          })
                          .filter(Boolean)
                      )
                    )
                      .sort((a, b) => parseInt(a) - parseInt(b))
                      .map((height) => ({
                        value: height.toString(),
                        label: height.toString(),
                      })),
                  ]}
                  value={formData.hingedDoorHeight || ""}
                  onChange={(value) => {
                    updateFormData({ 
                      hingedDoorHeight: value,
                      hingedDoorBrand: "",
                      hingedDoorDirection: "",
                      selectedHingedDoorId: null,
                    });
                    setSelectedHingedDoor(null);
                  }}
                  disabled={!formData.hingedDoorSize}
                />
              </ProfessionalFormGroup>

              <ProfessionalFormGroup label="برند *">
                <ProfessionalSelect
                  options={[
                    { value: "", label: "انتخاب کنید..." },
                    ...Array.from(
                      new Set(
                        floorDoorsData
                          .filter((door) => {
                            const doorData = door.data || door;
                            const doorType = getFieldValue(doorData, "نوع درب", "نوع", "type");
                            if (!doorType || doorType.toString() !== "لولایی") {
                              return false;
                            }
                            if (!formData.hingedDoorSize || !formData.hingedDoorHeight) return false;
                            const size = getFieldValue(doorData, "سایز", "size");
                            const height = getFieldValue(doorData, "ارتفاع", "height");
                            if (!size || !height) return false;
                            const sizeStr = size.toString();
                            const sizeNumberMatch = sizeStr.match(/\d+/);
                            const sizeNumber = sizeNumberMatch ? sizeNumberMatch[0] : sizeStr;
                            const sizeMatch = sizeNumber === formData.hingedDoorSize || sizeStr.includes(formData.hingedDoorSize);
                            const heightMatch = height && height.toString() === formData.hingedDoorHeight;
                            return sizeMatch && heightMatch;
                          })
                          .map((door) => {
                            const doorData = door.data || door;
                            return getFieldValue(doorData, "برند", "brand");
                          })
                          .filter(Boolean)
                      )
                    )
                      .sort()
                      .map((brand) => ({
                        value: brand.toString(),
                        label: brand.toString(),
                      })),
                  ]}
                  value={formData.hingedDoorBrand || ""}
                  onChange={(value) => {
                    updateFormData({ 
                      hingedDoorBrand: value,
                      hingedDoorDirection: "",
                      selectedHingedDoorId: null,
                    });
                    setSelectedHingedDoor(null);
                  }}
                  disabled={!formData.hingedDoorSize || !formData.hingedDoorHeight}
                />
              </ProfessionalFormGroup>

              <ProfessionalFormGroup label="جهت *">
                <ProfessionalSelect
                  options={[
                    { value: "", label: "انتخاب کنید..." },
                    { value: "چپ", label: "چپ" },
                    { value: "راست", label: "راست" },
                  ]}
                  value={formData.hingedDoorDirection || ""}
                  onChange={(value) => {
                    updateFormData({ 
                      hingedDoorDirection: value,
                      selectedHingedDoorId: null,
                    });
                    setSelectedHingedDoor(null);
                  }}
                  disabled={!formData.hingedDoorSize || !formData.hingedDoorHeight || !formData.hingedDoorBrand}
                />
              </ProfessionalFormGroup>
            </div>

            {/* لیست درب‌های فیلتر شده برای انتخاب */}
            {filteredHingedDoors.length > 0 && (
              <ProfessionalFormGroup label="انتخاب درب *" style={{ marginTop: "1.5rem" }}>
                <ProfessionalSelect
                  options={[
                    { value: "", label: "انتخاب کنید..." },
                    ...filteredHingedDoors.map((door) => {
                      const doorData = door.data || door;
                      const productCode = getFieldValue(doorData, "کد کالا", "productCode", "code");
                      const description = getFieldValue(doorData, "شرح کالا", "description");
                      const label = description || productCode || `درب ${door.id}`;
                      return {
                        value: String(door.id),
                        label: label,
                      };
                    }),
                  ]}
                  value={selectedHingedDoor ? String(selectedHingedDoor.id) : ""}
                  onChange={(value) => {
                    if (value) {
                      const door = filteredHingedDoors.find((d) => String(d.id) === value);
                      if (door) {
                        setSelectedHingedDoor(door);
                        updateFormData({ selectedHingedDoorId: parseInt(value) });
                      }
                    } else {
                      setSelectedHingedDoor(null);
                      updateFormData({ selectedHingedDoorId: null });
                    }
                  }}
                />
              </ProfessionalFormGroup>
            )}

            {/* نمایش اطلاعات درب انتخاب شده */}
            {selectedHingedDoor && (
              <div
                style={{
                  marginTop: "2rem",
                  padding: "1.5rem",
                  background: "#f8f9fa",
                  borderRadius: "8px",
                  border: "1px solid #dee2e6",
                }}
              >
                <SectionTitle>اطلاعات درب انتخاب شده</SectionTitle>
                <div
                  style={{
                    display: "grid",
                    gap: "1rem",
                    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                    marginTop: "1rem",
                  }}
                >
                  {(() => {
                    const doorData = selectedHingedDoor.data || selectedHingedDoor;
                    const productCode = getFieldValue(doorData, "کد کالا", "productCode", "code");
                    const description = getFieldValue(doorData, "شرح کالا", "description");
                    const unit = getFieldValue(doorData, "واحد", "unit");
                    const doorType = getFieldValue(doorData, "نوع درب", "نوع", "type");
                    const size = getFieldValue(doorData, "سایز", "size");
                    const height = getFieldValue(doorData, "ارتفاع", "height");
                    const brand = getFieldValue(doorData, "برند", "brand");
                    const direction = getFieldValue(doorData, "جهت بازشو", "direction");
                    const design = getFieldValue(doorData, "طرح درب", "design");
                    const price = getFieldValue(doorData, "قیمت (ریال)", "قیمت", "price");
                    const quantity = formData.totalFloorDoors || formData.stops || 0;
                    const totalPrice = parseFloat(price || 0) * quantity;

                    return (
                      <>
                        <ProfessionalFormGroup label="کد کالا">
                          <PriceDisplay>{productCode || "-"}</PriceDisplay>
                        </ProfessionalFormGroup>

                        <ProfessionalFormGroup label="شرح کالا">
                          <PriceDisplay>{description || "-"}</PriceDisplay>
                        </ProfessionalFormGroup>

                        <ProfessionalFormGroup label="واحد">
                          <PriceDisplay>{unit || "-"}</PriceDisplay>
                        </ProfessionalFormGroup>

                        <ProfessionalFormGroup label="نوع درب">
                          <PriceDisplay>{doorType || "-"}</PriceDisplay>
                        </ProfessionalFormGroup>

                        <ProfessionalFormGroup label="سایز">
                          <PriceDisplay>{size || "-"}</PriceDisplay>
                        </ProfessionalFormGroup>

                        <ProfessionalFormGroup label="ارتفاع">
                          <PriceDisplay>{height || "-"}</PriceDisplay>
                        </ProfessionalFormGroup>

                        <ProfessionalFormGroup label="برند">
                          <PriceDisplay>{brand || "-"}</PriceDisplay>
                        </ProfessionalFormGroup>

                        <ProfessionalFormGroup label="جهت بازشو">
                          <PriceDisplay>{direction || "-"}</PriceDisplay>
                        </ProfessionalFormGroup>

                        <ProfessionalFormGroup label="طرح درب">
                          <PriceDisplay>{design || "-"}</PriceDisplay>
                        </ProfessionalFormGroup>

                        <ProfessionalFormGroup label="قیمت (ریال)">
                          <PriceDisplay>
                            {price ? parseFloat(price).toLocaleString("fa-IR") : "-"}
                          </PriceDisplay>
                        </ProfessionalFormGroup>

                        <ProfessionalFormGroup label="قیمت کل (ریال)">
                          <PriceDisplay highlight>
                            {totalPrice.toLocaleString("fa-IR")}
                          </PriceDisplay>
                        </ProfessionalFormGroup>
                      </>
                    );
                  })()}
                </div>
              </div>
            )}
          </div>
        )}
      </ProfessionalCard>
    </StepContainer>
  );
};

export default DoorRailCombinedStep;

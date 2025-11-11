import React, { useState, useEffect, useMemo, useCallback } from "react";
import styled from "styled-components";
import axios from "axios";
import { ProfessionalCard, ProfessionalNumberInput, Icon } from "../ui";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5522";

const StepContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 1rem;
`;

const AccessoryTypeContainer = styled.div`
  display: flex;
  justify-content: center;
  gap: 2rem;
  margin-bottom: 2rem;
`;

const AccessoryTypeOption = styled.div`
  border: 2px solid ${(props) => (props.selected ? "#28a745" : "#e1e5e9")};
  border-radius: 12px;
  padding: 1.5rem 2rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: ${(props) => (props.selected ? "#f8fff8" : "white")};
  min-width: 200px;

  &:hover {
    border-color: #28a745;
    transform: translateY(-2px);
  }
`;

const AccessoryTypeTitle = styled.h4`
  margin-bottom: 0.5rem;
  color: ${(props) => (props.selected ? "#28a745" : "#495057")};
`;

const AccessoriesTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-top: 2rem;
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const TableHeader = styled.thead`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
`;

const TableHeaderCell = styled.th`
  padding: 1rem;
  text-align: center;
  font-weight: 600;
  border: none;
`;

const TableBody = styled.tbody``;

const TableRow = styled.tr`
  &:nth-child(even) {
    background: #f8f9fa;
  }

  &:hover {
    background: #e8f5e8;
  }
`;

const TableCell = styled.td`
  padding: 1rem;
  text-align: center;
  border-bottom: 1px solid #e9ecef;
`;

const QuantityContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
`;

const PriceCell = styled.td`
  padding: 1rem;
  text-align: center;
  border-bottom: 1px solid #e9ecef;
  font-weight: 600;
  color: #28a745;
`;

const TotalRow = styled.tr`
  background: linear-gradient(135deg, #28a745 0%, #20c997 100%) !important;
  color: white;
  font-weight: bold;
`;

const TotalCell = styled.td`
  padding: 1rem;
  text-align: center;
  font-size: 1.1rem;
  font-weight: bold;
`;

const DropdownSelect = styled.select`
  width: 100%;
  padding: 0.5rem;
  border: 2px solid #e1e5e9;
  border-radius: 6px;
  font-family: "Yekan Bakh", sans-serif;
  font-size: 0.9rem;
  background: white;
  cursor: pointer;
  transition: all 0.3s ease;

  &:focus {
    outline: none;
    border-color: #667eea;
  }

  &:hover {
    border-color: #667eea;
  }
`;

const AccessoriesTableStep = ({ formData, updateFormData }) => {
  const [accessoryType, setAccessoryType] = useState(
    formData.accessoryType || "with"
  );
  const [accessories, setAccessories] = useState(formData.accessories || []);
  const [accessoriesData, setAccessoriesData] = useState([]);
  const [bicycleCablesData, setBicycleCablesData] = useState([]);
  const [cabinDoorsData, setCabinDoorsData] = useState([]);
  const [idlerPulleysData, setIdlerPulleysData] = useState([]);
  const [cabinSteelCoverData, setCabinSteelCoverData] = useState([]);
  const [floorSteelCoverData, setFloorSteelCoverData] = useState([]);

  // Helper function to get field value with flexible key matching (handles spaces)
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

  // State for dropdown selections
  const [selectedCabinDoor, setSelectedCabinDoor] = useState(
    formData.selectedCabinDoor || ""
  );
  const [selectedBracketCabin, setSelectedBracketCabin] = useState(
    formData.selectedBracketCabin || ""
  );
  const [selectedBracketWeight, setSelectedBracketWeight] = useState(
    formData.selectedBracketWeight || ""
  );
  const [selectedCabinSteelCover, setSelectedCabinSteelCover] = useState(
    formData.selectedCabinSteelCover || ""
  );
  const [selectedFloorSteelCover, setSelectedFloorSteelCover] = useState(
    formData.selectedFloorSteelCover || ""
  );
  const [selectedBicycleGuide, setSelectedBicycleGuide] = useState(
    formData.selectedBicycleGuide || ""
  );
  const [selectedWallFisher, setSelectedWallFisher] = useState(
    formData.selectedWallFisher || ""
  );
  const [selectedIdlerPulley, setSelectedIdlerPulley] = useState(
    formData.selectedIdlerPulley || ""
  );

  // New state for dropdown selections
  const [selectedSystemNumber4, setSelectedSystemNumber4] = useState(
    formData.selectedSystemNumber4 || "سیم شماره 4 (درجه 1)"
  );
  const [selectedSystemNumber75, setSelectedSystemNumber75] = useState(
    formData.selectedSystemNumber75 || "سیم 75 (درجه 1)"
  );
  const [selectedTelescopicNumber6, setSelectedTelescopicNumber6] = useState(
    formData.selectedTelescopicNumber6 || "سیم تلفنی (6 زوج) تمام مسی"
  );
  const [selectedDecorator, setSelectedDecorator] = useState(
    formData.selectedDecorator || "دیکتاتور سپاهان"
  );
  const [selectedOilFilter, setSelectedOilFilter] = useState(
    formData.selectedOilFilter || "قفل درب لولایی ایستا"
  );
  const [selectedOilCable, setSelectedOilCable] = useState(
    formData.selectedOilCable || "تراول کابل اصلی نرگیز ترکیه 24 رشته"
  );
  const [selectedGovernor, setSelectedGovernor] = useState(
    formData.selectedGovernor || "گاورنر 30 سانت سرعت 1 متر آرمیتاژ"
  );
  const [selectedBuffer, setSelectedBuffer] = useState(
    formData.selectedBuffer || "بافر ایستا1300-  6 نفره"
  );
  const [selectedLimitSwitch, setSelectedLimitSwitch] = useState(
    formData.selectedLimitSwitch ||
      "لیمیت سوئیچ شالتر پروانه‌ای mf (بسته 4 عددی) درجه 1شهاب"
  );
  const [selectedElectricalPanel, setSelectedElectricalPanel] = useState(
    formData.selectedElectricalPanel || "تابلو برق 3 فاز درجه 1 20000000 ریال"
  );

  const electricalPanelOptions = useMemo(
    () => ({
      placeholder: "نوع تابلو برق 3 فاز را انتخاب کنید",
      options: [
        { value: "تابلو برق 3 فاز درجه 1  ", price: 20000000 },
        { value: "تابلو برق 3 فاز درجه 2", price: 14000000 },
      ],
    }),
    []
  );

  // Fetch accessories from category API (by displaySection = accessories)
  useEffect(() => {
    const fetchAccessories = async () => {
      try {
        // First, get the category that has displaySection = 'accessories'
        const categoryResponse = await axios.get(
          `${API_BASE_URL}/api/categories/by-section/accessories`
        );
        if (!categoryResponse.data || !categoryResponse.data.id) {
          console.warn("No category found with displaySection = accessories");
          return;
        }

        console.log("Found accessories category:", categoryResponse.data);

        // Then fetch rows from that category
        const response = await axios.get(
          `${API_BASE_URL}/api/categories/${categoryResponse.data.id}/rows`
        );
        if (response.data) {
          console.log("Loaded accessories rows:", response.data);
          console.log("Sample accessory data:", response.data[0]?.data);
          console.log(
            "Available field names:",
            response.data[0] ? Object.keys(response.data[0].data) : []
          );
          setAccessoriesData(response.data);
        }
      } catch (error) {
        console.error("Error fetching accessories:", error);
      }
    };

    fetchAccessories();
  }, []);

  // Fetch bicycle cables from category API (by displaySection = bicycle_cables)
  useEffect(() => {
    const fetchBicycleCables = async () => {
      try {
        // First, get the category that has displaySection = 'bicycle_cables'
        const categoryResponse = await axios.get(
          `${API_BASE_URL}/api/categories/by-section/bicycle_cables`
        );
        if (!categoryResponse.data || !categoryResponse.data.id) {
          console.warn(
            "No category found with displaySection = bicycle_cables"
          );
          return;
        }

        console.log("Found bicycle cables category:", categoryResponse.data);

        // Then fetch rows from that category
        const response = await axios.get(
          `${API_BASE_URL}/api/categories/${categoryResponse.data.id}/rows`
        );
        if (response.data) {
          console.log("Loaded bicycle cables:", response.data);
          setBicycleCablesData(response.data);
        }
      } catch (error) {
        console.error("Error fetching bicycle cables:", error);
      }
    };

    fetchBicycleCables();
  }, []);

  // Fetch cabin doors from category API (by displaySection = cabin_doors)
  useEffect(() => {
    const fetchCabinDoors = async () => {
      try {
        // First, get the category that has displaySection = 'cabin_doors'
        const categoryResponse = await axios.get(
          `${API_BASE_URL}/api/categories/by-section/cabin_doors`
        );
        if (!categoryResponse.data || !categoryResponse.data.id) {
          console.warn("No category found with displaySection = cabin_doors");
          return;
        }

        console.log("Found cabin doors category:", categoryResponse.data);

        // Then fetch rows from that category
        const response = await axios.get(
          `${API_BASE_URL}/api/categories/${categoryResponse.data.id}/rows`
        );
        if (response.data) {
          console.log("Loaded cabin doors:", response.data);
          setCabinDoorsData(response.data);
        }
      } catch (error) {
        console.error("Error fetching cabin doors:", error);
      }
    };

    fetchCabinDoors();
  }, []);

  // Fetch idler pulleys from category API (by name = هرزگرد)
  useEffect(() => {
    const fetchIdlerPulleys = async () => {
      try {
        // First, get the category that has name = 'هرزگرد'
        const categoryResponse = await axios.get(
          `${API_BASE_URL}/api/categories/name/هرزگرد`
        );
        if (!categoryResponse.data || !categoryResponse.data.id) {
          console.warn("No category found with name = هرزگرد");
          return;
        }

        console.log("Found idler pulleys category:", categoryResponse.data);

        // Then fetch rows from that category
        const response = await axios.get(
          `${API_BASE_URL}/api/categories/${categoryResponse.data.id}/rows`
        );
        if (response.data) {
          console.log("Loaded idler pulleys:", response.data);
          setIdlerPulleysData(response.data);
        }
      } catch (error) {
        console.error("Error fetching idler pulleys:", error);
      }
    };

    fetchIdlerPulleys();
  }, []);

  // Fetch cabin steel cover from category API (by name = روکش استیل درب کابین)
  useEffect(() => {
    const fetchCabinSteelCover = async () => {
      try {
        const categoryResponse = await axios.get(
          `${API_BASE_URL}/api/categories/name/روکش استیل درب کابین`
        );
        if (!categoryResponse.data || !categoryResponse.data.id) {
          console.warn("No category found with name = روکش استیل درب کابین");
          return;
        }

        const response = await axios.get(
          `${API_BASE_URL}/api/categories/${categoryResponse.data.id}/rows`
        );
        if (response.data) {
          console.log("Loaded cabin steel cover:", response.data);
          setCabinSteelCoverData(response.data);
        }
      } catch (error) {
        console.error("Error fetching cabin steel cover:", error);
      }
    };

    fetchCabinSteelCover();
  }, []);

  // Fetch floor steel cover from category API (by name = روکش استیل درب طبقه)
  useEffect(() => {
    const fetchFloorSteelCover = async () => {
      try {
        const categoryResponse = await axios.get(
          `${API_BASE_URL}/api/categories/name/روکش استیل درب طبقه`
        );
        if (!categoryResponse.data || !categoryResponse.data.id) {
          console.warn("No category found with name = روکش استیل درب طبقه");
          return;
        }

        const response = await axios.get(
          `${API_BASE_URL}/api/categories/${categoryResponse.data.id}/rows`
        );
        if (response.data) {
          console.log("Loaded floor steel cover:", response.data);
          setFloorSteelCoverData(response.data);
        }
      } catch (error) {
        console.error("Error fetching floor steel cover:", error);
      }
    };

    fetchFloorSteelCover();
  }, []);

  // Helper function to get options by keyword match (since no category field exists)
  const getOptionsByKeyword = useCallback(
    (keyword) => {
      if (accessoriesData.length === 0) return [];

      return accessoriesData
        .filter((row) => {
          const name = (
            row.data["نام"] ||
            row.data["name"] ||
            ""
          ).toLowerCase();
          return name.includes(keyword.toLowerCase());
        })
        .map((row) => {
          const name = row.data["نام"] || row.data["name"] || "";
          const priceValue =
            row.data["قیمت (ریال)"] ||
            row.data["قیمت"] ||
            row.data["price"] ||
            0;
          const parsedPrice =
            typeof priceValue === "string"
              ? parseFloat(priceValue) || 0
              : priceValue;

          return {
            value: name,
            price: parsedPrice,
          };
        })
        .filter((item) => item.value);
    },
    [accessoriesData]
  );

  // Helper function to get options from idler pulleys data
  const getIdlerPulleyOptions = useCallback(() => {
    if (idlerPulleysData.length === 0) return [];

    return idlerPulleysData
      .map((row) => {
        const name =
          getFieldValue(row.data, "نام", "name", "نوع", "type") || "";
        const priceValue =
          getFieldValue(row.data, "قیمت (ریال)", "قیمت", "price") || 0;

        // Remove commas and parse as float
        let parsedPrice = 0;
        if (typeof priceValue === "string") {
          const cleanedPrice = priceValue.replace(/[,،]/g, "");
          parsedPrice = parseFloat(cleanedPrice) || 0;
        } else if (typeof priceValue === "number") {
          parsedPrice = priceValue;
        }

        return {
          value: name,
          price: parsedPrice,
        };
      })
      .filter((item) => item.value);
  }, [idlerPulleysData, getFieldValue]);

  // Helper function to get options from cabin steel cover data
  const getCabinSteelCoverOptions = useCallback(() => {
    if (cabinSteelCoverData.length === 0) return [];

    return cabinSteelCoverData
      .map((row) => {
        const name =
          getFieldValue(row.data, "نام", "name", "نوع", "type") || "";
        const priceValue =
          getFieldValue(row.data, "قیمت (ریال)", "قیمت", "price") || 0;

        // Remove commas and parse as float
        let parsedPrice = 0;
        if (typeof priceValue === "string") {
          const cleanedPrice = priceValue.replace(/[,،]/g, "");
          parsedPrice = parseFloat(cleanedPrice) || 0;
        } else if (typeof priceValue === "number") {
          parsedPrice = priceValue;
        }

        return {
          value: name,
          price: parsedPrice,
        };
      })
      .filter((item) => item.value);
  }, [cabinSteelCoverData, getFieldValue]);

  // Helper function to get options from floor steel cover data
  const getFloorSteelCoverOptions = useCallback(() => {
    if (floorSteelCoverData.length === 0) return [];

    return floorSteelCoverData
      .map((row) => {
        const name =
          getFieldValue(row.data, "نام", "name", "نوع", "type") || "";
        const priceValue =
          getFieldValue(row.data, "قیمت (ریال)", "قیمت", "price") || 0;

        // Remove commas and parse as float
        let parsedPrice = 0;
        if (typeof priceValue === "string") {
          const cleanedPrice = priceValue.replace(/[,،]/g, "");
          parsedPrice = parseFloat(cleanedPrice) || 0;
        } else if (typeof priceValue === "number") {
          parsedPrice = priceValue;
        }

        return {
          value: name,
          price: parsedPrice,
        };
      })
      .filter((item) => item.value);
  }, [floorSteelCoverData, getFieldValue]);

  // Dropdown options with placeholders - dynamically loaded from API
  // با fallback به گزینه‌های پیش‌فرض اگر از API نیامد
  const cabinDoorOptions = useMemo(() => {
    // استفاده از داده‌های اختصاصی درب کابین
    const apiOptions = cabinDoorsData
      .map((row) => {
        const name = row.data["نام"] || row.data["name"] || "";
        const priceValue =
          row.data["قیمت (ریال)"] || row.data["قیمت"] || row.data["price"] || 0;
        const parsedPrice =
          typeof priceValue === "string"
            ? parseFloat(priceValue) || 0
            : priceValue;

        return {
          value: name,
          price: parsedPrice,
        };
      })
      .filter((item) => item.value && item.price > 0); // فقط موارد با نام و قیمت معتبر

    const defaultOptions =
      apiOptions.length > 0
        ? apiOptions
        : [
            { value: "درب کابین اتوماتیک", price: 2500000 },
            { value: "درب کابین نیمه اتوماتیک", price: 2000000 },
            { value: "درب کابین دستی", price: 1500000 },
          ];

    console.log("Cabin door options:", defaultOptions);

    return {
      placeholder: "نوع درب کابین را انتخاب کنید",
      options: defaultOptions,
    };
  }, [cabinDoorsData]);

  const bracketCabinOptions = useMemo(() => {
    const apiOptions = getOptionsByKeyword("براکت کابین");
    const defaultOptions =
      apiOptions.length > 0
        ? apiOptions
        : [
            { value: "براکت کابین T9", price: 850000 },
            { value: "براکت کابین T16", price: 900000 },
          ];
    return {
      placeholder: "نوع براکت کابین را انتخاب کنید",
      options: defaultOptions,
    };
  }, [getOptionsByKeyword]);

  const bracketWeightOptions = useMemo(() => {
    const apiOptions = getOptionsByKeyword("براکت وزنه");
    const defaultOptions =
      apiOptions.length > 0
        ? apiOptions
        : [
            { value: "براکت وزنه T5", price: 400000 },
            { value: "براکت وزنه T9", price: 500000 },
          ];
    return {
      placeholder: "نوع براکت وزنه را انتخاب کنید",
      options: defaultOptions,
    };
  }, [getOptionsByKeyword]);

  const steelCoverOptions = useMemo(() => {
    const apiOptions = getOptionsByKeyword("روکش استیل");
    const defaultOptions =
      apiOptions.length > 0
        ? apiOptions
        : [
            { value: "روکش استیل ساده", price: 1200000 },
            { value: "روکش استیل هش", price: 1500000 },
            { value: "روکش استیل آینه‌ای", price: 1800000 },
          ];
    return {
      placeholder: "نوع روکش استیل را انتخاب کنید",
      options: defaultOptions,
    };
  }, [getOptionsByKeyword]);

  const bicycleGuideOptions = useMemo(() => {
    // استفاده از داده‌های اختصاصی سیم بکسل
    const apiOptions = bicycleCablesData
      .map((row) => {
        const name =
          getFieldValue(row.data, "نام", "name", "نوع", "type") || "";
        const priceValue =
          getFieldValue(row.data, "قیمت (ریال)", "قیمت", "price") || 0;

        // Remove commas and parse as float
        let parsedPrice = 0;
        if (typeof priceValue === "string") {
          const cleanedPrice = priceValue.replace(/[,،]/g, "");
          parsedPrice = parseFloat(cleanedPrice) || 0;
        } else if (typeof priceValue === "number") {
          parsedPrice = priceValue;
        }

        return {
          value: name,
          price: parsedPrice,
        };
      })
      .filter((item) => item.value && item.price > 0); // فقط موارد با نام و قیمت معتبر

    const defaultOptions =
      apiOptions.length > 0
        ? apiOptions
        : [
            {
              value:
                "سیم بکسل گوستا چین درجه 1 (تحت لیسانس آلمان) نمره 10 مغز کنفی",
              price: 650000,
            },
            {
              value:
                "سیم بکسل گوستا چین درجه 1 (تحت لیسانس آلمان) نمره 8 مغز کنفی",
              price: 550000,
            },
            {
              value: "سیم بکسل کیس‌وایر اصل کره نمره 10 مغز کنفی",
              price: 1450000,
            },
          ];

    console.log("Bicycle guide options:", defaultOptions);

    return {
      placeholder: "نوع سیم بکسل را انتخاب کنید",
      options: defaultOptions,
    };
  }, [bicycleCablesData, getFieldValue]);

  const wallFisherOptions = useMemo(() => {
    const apiOptions = getOptionsByKeyword("لقمه");
    const defaultOptions =
      apiOptions.length > 0
        ? apiOptions
        : [
            { value: "لقمه T5", price: 50000 },
            { value: "لقمه T9", price: 75000 },
            { value: "لقمه T16", price: 90000 },
          ];
    return {
      placeholder: "نوع لقمه را انتخاب کنید",
      options: defaultOptions,
    };
  }, [getOptionsByKeyword]);

  const idlerPulleyOptions = useMemo(() => {
    const apiOptions = getIdlerPulleyOptions();
    const defaultOptions =
      apiOptions.length > 0
        ? apiOptions
        : [
            { value: "هرزگرد T5", price: 50000 },
            { value: "هرزگرد T9", price: 75000 },
            { value: "هرزگرد T16", price: 90000 },
          ];
    return {
      placeholder: "نوع هرزگرد را انتخاب کنید",
      options: defaultOptions,
    };
  }, [getIdlerPulleyOptions]);

  const cabinSteelCoverOptions = useMemo(() => {
    const apiOptions = getCabinSteelCoverOptions();
    const defaultOptions =
      apiOptions.length > 0
        ? apiOptions
        : [
            { value: "روکش استیل درب کابین ساده", price: 1200000 },
            { value: "روکش استیل درب کابین هش", price: 1500000 },
            { value: "روکش استیل درب کابین آینه‌ای", price: 1800000 },
          ];
    return {
      placeholder: "نوع روکش استیل درب کابین را انتخاب کنید",
      options: defaultOptions,
    };
  }, [getCabinSteelCoverOptions]);

  const floorSteelCoverOptions = useMemo(() => {
    const apiOptions = getFloorSteelCoverOptions();
    const defaultOptions =
      apiOptions.length > 0
        ? apiOptions
        : [
            { value: "روکش استیل درب طبقه ساده", price: 1000000 },
            { value: "روکش استیل درب طبقه هش", price: 1300000 },
            { value: "روکش استیل درب طبقه آینه‌ای", price: 1600000 },
          ];
    return {
      placeholder: "نوع روکش استیل درب طبقه را انتخاب کنید",
      options: defaultOptions,
    };
  }, [getFloorSteelCoverOptions]);

  const systemNumber4Options = useMemo(
    () => ({
      placeholder: "نوع سیم شماره 4 را انتخاب کنید",
      options: [
        { value: "سیم شماره 4 (درجه 1)", price: 500000 },
        { value: "سیم شماره 4 (درجه 2)", price: 150000 },
      ],
    }),
    []
  );

  const systemNumber75Options = useMemo(
    () => ({
      placeholder: "نوع سیم 75 را انتخاب کنید",
      options: [
        { value: "سیم 75 (درجه 1)", price: 11000000 },
        { value: "سیم 75 (درجه 2)", price: 2900000 },
      ],
    }),
    []
  );

  const telescopicNumber6Options = useMemo(
    () => ({
      placeholder: "نوع سیم تلفنی را انتخاب کنید",
      options: [
        { value: "سیم تلفنی (6 زوج) تمام مسی", price: 450000 },
        { value: "سیم تلفنی (6 زوج) cci", price: 150000 },
      ],
    }),
    []
  );

  const decoratorOptions = useMemo(
    () => ({
      placeholder: "نوع دیکتاتور را انتخاب کنید",
      options: [
        { value: "دیکتاتور سپاهان", price: 6500000 },
        { value: "دیکتاتور جان‌لیفت", price: 13000000 },
      ],
    }),
    []
  );

  const oilFilterOptions = useMemo(
    () => ({
      placeholder: "نوع قفل درب لولایی را انتخاب کنید",
      options: [
        { value: "قفل درب لولایی ایستا", price: 7100000 },
        { value: "قفل درب لولایی تاپ لیفت", price: 5500000 },
        { value: "قفل درب لولایی سپاهان", price: 6000000 },
      ],
    }),
    []
  );

  const oilCableOptions = useMemo(
    () => ({
      placeholder: "نوع تراول کابل اصلی را انتخاب کنید",
      options: [
        { value: "تراول کابل اصلی زرکابل یا سیمکو ایران", price: 3300000 },
        { value: "تراول کابل اصلی دت‌وایلر اورجینال چک", price: 5900000 },
        { value: "تراول کابل اصلی نرگیز ترکیه 24 رشته", price: 3740000 },
        {
          value: "تراول کابل اصلی نرگیز ترکیه 28 رشته سیم بکسل‌دار و شیلددار",
          price: 4950000,
        },
      ],
    }),
    []
  );

  const governorOptions = useMemo(
    () => ({
      placeholder: "نوع گاورنر را انتخاب کنید",
      options: [
        { value: "گاورنر بیهق تک جهته", price: 38000000 },
        {
          value: "گاورنر آسان شایان دو جهته 20 سانت سرعت 1 متر",
          price: 53000000,
        },
        {
          value: "گاورنر آسان شایان دو جهته 20 سانت سرعت 1.6 متر",
          price: 54000000,
        },
        { value: "گاورنر 30 سانت سرعت 1 متر آرمیتاژ", price: 36000000 },
      ],
    }),
    []
  );

  const bufferOptions = useMemo(
    () => ({
      placeholder: "نوع بافر را انتخاب کنید",
      options: [
        { value: "بافر ایستا1300-  6 نفره", price: 5700000 },
        { value: "بافر ایستا1500-  8 نفره", price: 6000000 },
        { value: "بافر ایستا2000-  10 نفره", price: 9500000 },
        { value: "بافر ایستا2400-  13الی18 نفره", price: 25000000 },
        { value: "بافر ایستا3000-  40 نفره", price: 22500000 },
        { value: "بافر ایستا2000- غیرخطی 1.6", price: 42000000 },
        { value: "بافر هیدرولیکی هیدروفرکو", price: 62000000 },
      ],
    }),
    []
  );

  const limitSwitchOptions = useMemo(
    () => ({
      placeholder: "نوع لیمیت سوئیچ را انتخاب کنید",
      options: [
        {
          value: "لیمیت سوئیچ شالتر پروانه‌ای mf (بسته 4 عددی) درجه 1شهاب",
          price: 7200000,
        },
        {
          value: "لیمیت سوئیچ شالتر پروانه‌ای mf (بسته 4 عددی) درجه 2 یاشار",
          price: 4000000,
        },
      ],
    }),
    []
  );

  // Helper function to get price from API or fallback to default
  const getAccessoryPrice = useCallback(
    (itemName, defaultPrice) => {
      if (accessoriesData.length === 0) {
        return defaultPrice;
      }

      // جستجوی دقیق‌تر با توجه به نام‌های مختلف
      const matchedItem = accessoriesData.find((row) => {
        const name = (
          row.data["نام"] ||
          row.data["name"] ||
          row.data["عنوان"] ||
          row.data["title"] ||
          ""
        )
          .trim()
          .toLowerCase();

        const searchName = itemName.trim().toLowerCase();

        // جستجوی دقیق یا شامل شدن
        return (
          name === searchName ||
          name.includes(searchName) ||
          searchName.includes(name)
        );
      });

      if (matchedItem) {
        const priceValue =
          matchedItem.data["قیمت (ریال)"] ||
          matchedItem.data["قیمت"] ||
          matchedItem.data["price"] ||
          defaultPrice;
        const parsedPrice =
          typeof priceValue === "string"
            ? parseFloat(priceValue) || defaultPrice
            : priceValue;
        console.log(
          `✅ Price for "${itemName}": ${parsedPrice.toLocaleString(
            "fa-IR"
          )} ریال (from DB)`
        );
        return parsedPrice;
      }

      console.log(
        `⚠️ Price for "${itemName}": ${defaultPrice.toLocaleString(
          "fa-IR"
        )} ریال (default - not found in DB)`
      );
      return defaultPrice;
    },
    [accessoriesData]
  );

  // قیمت‌های پایه متعلقات (بر اساس نوع ریل)
  const getRailPrice = useCallback((capacity) => {
    // انتخاب نوع ریل بر اساس ظرفیت (مطابق اکسل)
    if (capacity <= 9) {
      return { name: "T5T9", price: 850000 };
    } else if (capacity >= 16) {
      return { name: "T5T16", price: 1200000 };
    } else {
      return { name: "T5T16 کشش سرد تیغه 90 چین", price: 1350000 };
    }
  }, []);

  // قیمت‌های پایه سایر متعلقات (بر اساس فایل اکسل و دیتابیس)
  const basePrices = useMemo(
    () => ({
      // ریل
      railT5T9: getAccessoryPrice("ریل T5T9", 850000),
      railT5T16: getAccessoryPrice("ریل T5T16", 1200000),

      // براکت‌ها (از دیتابیس)
      bracketCabinT9: getAccessoryPrice("براکت کابین T9", 850000),
      bracketCabinT16: getAccessoryPrice("براکت کابین T16", 900000),
      bracketWeightT5: getAccessoryPrice("براکت وزنه T5", 400000),
      bracketWeightT9: getAccessoryPrice("براکت وزنه T9", 500000),

      // فیشر و لقمه (از دیتابیس)
      fisherT9: getAccessoryPrice("فیشر T9", 8000),
      fisherT16: getAccessoryPrice("فیشر T16", 12000),
      locmeT5: getAccessoryPrice("لقمه T5", 50000),
      locmeT9: getAccessoryPrice("لقمه T9", 75000),
      locmeT16: getAccessoryPrice("لقمه T16", 90000),

      // بکسل و قلاب (از دیتابیس)
      bushing: getAccessoryPrice("بکسل", 45000),
      bushingHook: getAccessoryPrice("قلاب سر بکسل", 2200000),
      doorSpring: getAccessoryPrice("فنر عقب بکسل", 8000),

      // درب‌ها
      floorDoor: getAccessoryPrice("درب طبقات", 2000000),
      cabinDoor: getAccessoryPrice("درب کابین", 2500000),

      // روکش استیل
      cabinSteelCover: getAccessoryPrice("روکش استیل درب کابین", 1500000),
      floorSteelCover: getAccessoryPrice("روکش استیل درب طبقه", 1200000),

      // روکش استیل هش
      steelHashCover304: getAccessoryPrice("روکش استیل هش 304", 3000000),

      // پیچ و مهره (از دیتابیس)
      bolt8: getAccessoryPrice("پیچ 8", 50000),
      bolt10: getAccessoryPrice("پیچ 10", 70000),
      bolt12: getAccessoryPrice("پیچ 12", 85000),
      bolt16: getAccessoryPrice("پیچ 16", 300000),

      // کابل
      cableTravelingRatio2to1: getAccessoryPrice("کابل سیار 2:1", 150000),
      cableTravelingRatio1to1: getAccessoryPrice("کابل سیار 1:1", 180000),

      // سایر
      oilTank: getAccessoryPrice("منبع روغن", 50000),
      wallFisher: getAccessoryPrice("فیشر دیوار", 8000),
      bicycleGuide: getAccessoryPrice("سیم بکسل", 120000),
      hook: getAccessoryPrice("قلاب", 25000),
      gribi: getAccessoryPrice("کرپی 8", 80000),
      gribi6: getAccessoryPrice("کرپی 6", 70000),
      gribi16: getAccessoryPrice("کرپی 10", 100000),
      governor: getAccessoryPrice("گاورنر", 8000000),
      bicycleGuideChain: getAccessoryPrice("سیم بکسل زنجیری", 120000),
      counterweight: getAccessoryPrice("وزنه فلزی", 78000),
      oilCable: getAccessoryPrice("کابل روغنی", 80000),
      oilPump: getAccessoryPrice("پمپ روغن", 120000),
      oilFilter: getAccessoryPrice("قفل درب لولایی", 5500000),
      decorator: getAccessoryPrice("دیکتاتور", 6500000),
      roghDan: getAccessoryPrice("روغن دان", 650000),
      systemNumber4: getAccessoryPrice("سیم نمره 4", 500000),
      systemNumber75: getAccessoryPrice("سیم 75", 11000000),
      coupling: getAccessoryPrice("کوپلینگ", 120000),
      telescopicNumber6: getAccessoryPrice("سیم تلفنی", 450000),
      telescopicNumber13: getAccessoryPrice("لوله خرطومی", 7000000),
      limitSwitch: getAccessoryPrice("لیمیت سوئیچ", 7200000),
      duct90: getAccessoryPrice("داکت 90", 1900000),
      ductBox: getAccessoryPrice("استپ قارچی", 850000),
      overload: getAccessoryPrice("OverLoad", 20000000),
      overspeedGovernor: getAccessoryPrice("تابلو برق 3 فاز", 20000000),
      inverterBox: getAccessoryPrice("اینورتر", 2500000),
      floorPlate: getAccessoryPrice("پلاک طبقه", 150000),
      oilSeal: getAccessoryPrice("اویل سیل", 25000),
      oilSealWeco: getAccessoryPrice("فتوسل پرده‌ای weco", 72000000),
      chainBracket: getAccessoryPrice("نوار چسب برق", 250000),
      componentBracket: getAccessoryPrice("براکت قطعات", 80000),
    }),
    [getAccessoryPrice]
  );

  // محاسبه خودکار تعداد بر اساس انتخاب‌های قبلی
  const calculateQuantities = useCallback(() => {
    const quantities = {
      // ریل
      railCold: 0,

      // براکت‌ها
      bracketCabin: 0,
      bracketWeight: 0,

      // فیشر و لقمه
      wallFisher: 0,
      locmeCabin: 0,
      locmeWeight: 0,

      // بکسل و قلاب
      bushing: 0,
      bushingHook: 0,
      doorSpring: 0,

      // درب‌ها
      floorDoor: 0,
      cabinDoor: 0,

      // روکش استیل
      cabinSteelCover: 0,
      floorSteelCover: 0,

      // روکش استیل هش
      steelHashCover304Cabin: 0,
      steelHashCover304Floor: 0,

      // پیچ و مهره
      bolt8: 0,
      bolt10: 0,
      bolt12: 0,
      bolt16: 0,

      // کابل
      cableTravelingRatio2to1: 0,
      cableTravelingRatio1to1: 0,

      // سایر
      oilTank: 0,
      bicycleGuide: 0,
      hook: 0,
      gribi8: 0,
      gribi6: 0,
      gribi16: 0,
      governor: 0,
      bicycleGuideChain: 0,
      counterweight: 0,
      oilCable: 0,
      oilPump: 0,
      oilFilter: 0,
      decorator: 0,
      roghDan: 0,
      systemNumber4: 0,
      systemNumber75: 0,
      coupling: 0,
      telescopicNumber6: 0,
      telescopicNumber13: 0,
      limitSwitch: 0,
      duct90: 0,
      ductBox: 0,
      overload: 0,
      overspeedGovernor: 0,
      inverterBox: 0,
      floorPlate: 0,
      oilSeal: 0,
      oilSealWeco: 0,
      chainBracket: 0,
      componentBracket: 0,
    };

    // محاسبه ریل بر اساس ظرفیت و تعداد توقف (مطابق اکسل)
    const capacity = parseInt(formData.capacity) || 0;
    const stops = parseInt(formData.stops) || parseInt(formData.floors) || 0;
    const floors = parseInt(formData.floors) || 0;

    // تعیین نوع ریل بر اساس ظرفیت
    const railInfo = getRailPrice(capacity);

    // استفاده از pitDepth که در صفحه اول محاسبه شده است
    const pitDepth = parseFloat(formData.pitDepth) || 0;

    if (capacity > 0 && stops > 0 && pitDepth > 0) {
      // فرمول: railQuantity = roundup(((pitDepth/5)*2)) - گرد به عدد صحیح
      quantities.railCold = Math.ceil((pitDepth / 5) * 2);

      // براکت کابین: (railQuantity*3)+4
      quantities.bracketCabin = quantities.railCold * 3 + 4;

      // براکت وزنه: برابر با براکت کابین
      quantities.bracketWeight = quantities.bracketCabin;

      // فیشر دیوار: bracketCabin * 2
      quantities.wallFisher = quantities.bracketCabin * 2;

      // فلکه هرزگرد کابین: bracketWeight * 2
      quantities.locmeCabin = quantities.bracketWeight * 2;

      // if(and(contains(wallFisherName, 'T16'), contains(cabinWheelName, 'T9')), 2*(wallFisherQuantity + ((railQuantity-2)*8)), wallFisherQuantity + ((railQuantity-2)*8))
      quantities.locmeWeight =
        quantities.wallFisher + (quantities.railCold - 2) * 8;

      // بکسل: شرطی - if(counterweightWheelQuantity == (2*(wallFisherQuantity + ((railQuantity-2)*8))), 0, cabinWheelQuantity)
      quantities.bushing = 0; // پیش‌فرض 0

      // قلاب سر بکسل: if(cabinWheelName == 'لقمه T5', (railQuantity-2)*8, 0)
      quantities.bushingHook = 0; // پیش‌فرض 0
    }

    // محاسبه درب‌ها
    if (floors > 0) {
      quantities.floorDoor = floors; // درب طبقات
      quantities.cabinDoor = 1; // درب کابین
      quantities.doorSpring = floors; // فنر عقب بکسل
    }

    // روکش استیل
    if (floors > 0) {
      quantities.cabinSteelCover = 1; // روکش استیل درب کابین
      quantities.floorSteelCover = floors; // روکش استیل درب طبقه
    }

    // روکش استیل هش 304
    quantities.steelHashCover304Cabin = 1;
    quantities.steelHashCover304Floor = 1;

    // پیچ و مهره
    quantities.bolt8 = 1;
    quantities.bolt10 = 1;
    quantities.bolt12 = 1;
    quantities.bolt16 = 1;

    // کابل (بر اساس نسبت موتور)
    if (formData.motorRatio === "2:1") {
      quantities.cableTravelingRatio2to1 = 1;
    } else if (formData.motorRatio === "1:1") {
      quantities.cableTravelingRatio1to1 = 1;
    }

    // سایر آیتم‌ها (مقادیر پیش‌فرض)
    quantities.oilTank = 1;

    // طول سیم بکسل - از API محاسبه می‌شود یا مقدار پیش‌فرض
    const bicycleGuideLength = formData.bicycleGuideLength || 1;
    quantities.bicycleGuide = Math.ceil(bicycleGuideLength); // گرد به عدد بالاتر

    // تعداد قلاب و سیم بکسل از bicycleGuideLength محاسبه می‌شود
    quantities.hook = Math.ceil(parseFloat(formData.bicycleGuideLength) || 1);
    quantities.gribi8 = 1;
    quantities.gribi6 = 1;
    quantities.gribi16 = 1;
    quantities.governor = 1;
    quantities.bicycleGuideChain = 1;
    quantities.counterweight = 1;
    quantities.oilCable = 1;
    quantities.oilPump = 1;
    quantities.oilFilter = 1;
    quantities.decorator = 1;
    quantities.roghDan = 1;
    quantities.systemNumber4 = 1;
    // سیم 75 - از فرمول محاسبه می‌شود یا مقدار پیش‌فرض
    quantities.systemNumber75 = formData.systemNumber75Quantity 
      ? parseInt(formData.systemNumber75Quantity) || 1 
      : 1;
    quantities.coupling = 1;
    quantities.telescopicNumber6 = 1;
    quantities.telescopicNumber13 = 1;
    quantities.limitSwitch = 1;
    quantities.duct90 = 1;
    quantities.ductBox = 1;
    quantities.overload = 1;
    quantities.overspeedGovernor = 1;
    quantities.inverterBox = 1;
    if (floors > 0) {
      quantities.floorPlate = floors;
    }
    quantities.oilSeal = 1;
    quantities.oilSealWeco = 1;
    quantities.chainBracket = 1;
    if (stops > 0) {
      quantities.componentBracket = stops;
    }

    return quantities;
  }, [
    formData.doorType,
    formData.floors,
    formData.heights,
    formData.capacity,
    formData.stops,
    formData.pitDepth,
    formData.floorHeight,
    formData.motorRatio,
    getRailPrice,
  ]);

  useEffect(() => {
    const quantities = calculateQuantities();
    const capacity = parseInt(formData.capacity) || 0;
    const railInfo = getRailPrice(capacity); // eslint-disable-line no-unused-vars

    // Get prices from dropdown selections
    const cabinDoorPrice =
      cabinDoorOptions.options.find((opt) => opt.value === selectedCabinDoor)
        ?.price || basePrices.cabinDoor;
    const bracketCabinPrice =
      bracketCabinOptions.options.find(
        (opt) => opt.value === selectedBracketCabin
      )?.price || basePrices.bracketCabinT16;
    const bracketWeightPrice =
      bracketWeightOptions.options.find(
        (opt) => opt.value === selectedBracketWeight
      )?.price || basePrices.bracketWeightT5;
    const cabinSteelCoverPrice =
      cabinSteelCoverOptions.options.find(
        (opt) => opt.value === selectedCabinSteelCover
      )?.price || basePrices.cabinSteelCover;
    const floorSteelCoverPrice =
      floorSteelCoverOptions.options.find(
        (opt) => opt.value === selectedFloorSteelCover
      )?.price || basePrices.floorSteelCover;
    const bicycleGuidePrice =
      bicycleGuideOptions.options.find(
        (opt) => opt.value === selectedBicycleGuide
      )?.price || basePrices.bicycleGuide;
    const wallFisherPrice =
      wallFisherOptions.options.find((opt) => opt.value === selectedWallFisher)
        ?.price || basePrices.wallFisher;
    const idlerPulleyPrice =
      idlerPulleyOptions.options.find(
        (opt) => opt.value === selectedIdlerPulley
      )?.price || basePrices.locmeT9;

    const systemNumber4Price =
      systemNumber4Options.options.find(
        (opt) => opt.value === selectedSystemNumber4
      )?.price || basePrices.systemNumber4;
    const systemNumber75Price =
      systemNumber75Options.options.find(
        (opt) => opt.value === selectedSystemNumber75
      )?.price || basePrices.systemNumber75;
    const telescopicNumber6Price =
      telescopicNumber6Options.options.find(
        (opt) => opt.value === selectedTelescopicNumber6
      )?.price || basePrices.telescopicNumber6;
    const decoratorPrice =
      decoratorOptions.options.find((opt) => opt.value === selectedDecorator)
        ?.price || basePrices.decorator;
    const oilFilterPrice =
      oilFilterOptions.options.find((opt) => opt.value === selectedOilFilter)
        ?.price || basePrices.oilFilter;
    const oilCablePrice =
      oilCableOptions.options.find((opt) => opt.value === selectedOilCable)
        ?.price || basePrices.oilCable;
    const governorPrice =
      governorOptions.options.find((opt) => opt.value === selectedGovernor)
        ?.price || basePrices.governor;

    const bufferPrice =
      bufferOptions.options.find((opt) => opt.value === selectedBuffer)
        ?.price || 5700000; // Default price

    const limitSwitchPrice =
      limitSwitchOptions.options.find(
        (opt) => opt.value === selectedLimitSwitch
      )?.price || basePrices.limitSwitch;

    const electricalPanelPrice =
      electricalPanelOptions.options.find(
        (opt) => opt.value === selectedElectricalPanel
      )?.price || basePrices.overspeedGovernor;

    const newAccessories = [
      // براکت‌ها (با dropdown)
      {
        id: "bracketCabinT16",
        name: selectedBracketCabin || "براکت کابین",
        unit: "عدد",
        basePrice: bracketCabinPrice,
        quantity: quantities.bracketCabin,
        totalPrice: quantities.bracketCabin * bracketCabinPrice,
        isDropdown: true,
        dropdownOptions: bracketCabinOptions.options,
        placeholder: bracketCabinOptions.placeholder,
        selectedValue: selectedBracketCabin,
      },
      {
        id: "bracketWeightT5",
        name: selectedBracketWeight || "براکت وزنه",
        unit: "عدد",
        basePrice: bracketWeightPrice,
        quantity: quantities.bracketWeight,
        totalPrice: quantities.bracketWeight * bracketWeightPrice,
        isDropdown: true,
        dropdownOptions: bracketWeightOptions.options,
        placeholder: bracketWeightOptions.placeholder,
        selectedValue: selectedBracketWeight,
      },

      // فیشر و لقمه
      {
        id: "locmeCabin",
        name: selectedIdlerPulley || "هرزگرد",
        unit: "عدد",
        basePrice: idlerPulleyPrice,
        quantity: quantities.locmeCabin,
        totalPrice: quantities.locmeCabin * idlerPulleyPrice,
        isDropdown: true,
        dropdownOptions: idlerPulleyOptions.options,
        placeholder: idlerPulleyOptions.placeholder,
        selectedValue: selectedIdlerPulley,
      },

      // قلاب و فنر
      {
        id: "bushingHook",
        name: "قلاب سر بکسل",
        unit: "عدد",
        basePrice: basePrices.bushingHook,
        quantity: quantities.bushingHook,
        totalPrice: quantities.bushingHook * basePrices.bushingHook,
      },
      {
        id: "doorSpring",
        name: "فنر عقب بکسل",
        unit: "عدد",
        basePrice: basePrices.doorSpring,
        quantity: quantities.doorSpring,
        totalPrice: quantities.doorSpring * basePrices.doorSpring,
      },

      // درب‌ها

      {
        id: "cabinDoor",
        name: selectedCabinDoor || "درب کابین",
        unit: "عدد",
        basePrice: cabinDoorPrice,
        quantity: quantities.cabinDoor,
        totalPrice: quantities.cabinDoor * cabinDoorPrice,
        isDropdown: true,
        dropdownOptions: cabinDoorOptions.options,
        placeholder: cabinDoorOptions.placeholder,
        selectedValue: selectedCabinDoor,
      },

      // روکش استیل (با dropdown)
      {
        id: "cabinSteelCover",
        name: selectedCabinSteelCover || "روکش استیل درب کابین",
        unit: "عدد",
        basePrice: cabinSteelCoverPrice,
        quantity: quantities.cabinSteelCover,
        totalPrice: quantities.cabinSteelCover * cabinSteelCoverPrice,
        isDropdown: true,
        dropdownOptions: cabinSteelCoverOptions.options,
        placeholder: cabinSteelCoverOptions.placeholder,
        selectedValue: selectedCabinSteelCover,
      },
      {
        id: "floorSteelCover",
        name: selectedFloorSteelCover || "روکش استیل درب طبقه",
        unit: "عدد",
        basePrice: floorSteelCoverPrice,
        quantity: quantities.floorSteelCover,
        totalPrice: quantities.floorSteelCover * floorSteelCoverPrice,
        isDropdown: true,
        dropdownOptions: floorSteelCoverOptions.options,
        placeholder: floorSteelCoverOptions.placeholder,
        selectedValue: selectedFloorSteelCover,
      },
      // پیچ و مهره
      {
        id: "bolt8",
        name: "پیچ 8",
        unit: "عدد",
        basePrice: basePrices.bolt8,
        quantity: quantities.bolt8,
        totalPrice: quantities.bolt8 * basePrices.bolt8,
      },
      {
        id: "bolt10",
        name: "پیچ 10",
        unit: "عدد",
        basePrice: basePrices.bolt10,
        quantity: quantities.bolt10,
        totalPrice: quantities.bolt10 * basePrices.bolt10,
      },
      {
        id: "bolt12",
        name: "پیچ 12",
        unit: "عدد",
        basePrice: basePrices.bolt12,
        quantity: quantities.bolt12,
        totalPrice: quantities.bolt12 * basePrices.bolt12,
      },
      {
        id: "bolt16",
        name: "پیچ 16",
        unit: "عدد",
        basePrice: basePrices.bolt16,
        quantity: quantities.bolt16,
        totalPrice: quantities.bolt16 * basePrices.bolt16,
      },

      // سایر آیتم‌ها
      {
        id: "oilTank",
        name: "افزایش ارتفاع مبدل کابین هر 10 سانتی‌متر (انوا پیل)",
        unit: "عدد",
        basePrice: basePrices.oilTank,
        quantity: quantities.oilTank,
        totalPrice: quantities.oilTank * basePrices.oilTank,
      },
      {
        id: "wallFisherItem",
        name: selectedWallFisher || "فیشر دیوار",
        unit: "عدد",
        basePrice: wallFisherPrice,
        quantity: quantities.wallFisher,
        totalPrice: quantities.wallFisher * wallFisherPrice,
        isDropdown: true,
        dropdownOptions: wallFisherOptions.options,
        placeholder: wallFisherOptions.placeholder,
        selectedValue: selectedWallFisher,
      },
      {
        id: "hook",
        name: selectedBicycleGuide
          ? `${selectedBicycleGuide}`
          : `سیم بکسل گوستا چین مرحله 1 (تحت لیسانس آلمان)`,
        unit: "متر",
        basePrice: bicycleGuidePrice,
        quantity: parseFloat(formData.bicycleGuideLength) || 1,
        totalPrice:
          (parseFloat(formData.bicycleGuideLength) || 1) * bicycleGuidePrice,
        isDropdown: true,
        dropdownOptions: bicycleGuideOptions.options,
        placeholder: formData.bicycleGuideLength
          ? `نوع سیم بکسل را انتخاب کنید (طول مورد نیاز: ${formData.bicycleGuideLength} متر)`
          : bicycleGuideOptions.placeholder,
        selectedValue: selectedBicycleGuide,
        // اضافه کردن اطلاعات طول محاسبه شده برای استفاده در آینده
        calculatedLength: formData.bicycleGuideLength,
        // نشان دادن که این مقدار محاسبه شده است
        isCalculated: !!formData.bicycleGuideLength,
      },
      {
        id: "buffer",
        name: selectedBuffer || "بافر",
        unit: "عدد",
        basePrice: bufferPrice,
        quantity: 1, // Default quantity
        totalPrice: 1 * bufferPrice,
        isDropdown: true,
        dropdownOptions: bufferOptions.options,
        placeholder: bufferOptions.placeholder,
        selectedValue: selectedBuffer,
      },
      {
        id: "gribi8",
        name: "فلاب سر بکسل (شیار *2)",
        unit: "عدد",
        basePrice: basePrices.gribi,
        quantity: quantities.gribi8,
        totalPrice: quantities.gribi8 * basePrices.gribi,
      },
      {
        id: "gribi6",
        name: "کرپی 6",
        unit: "عدد",
        basePrice: basePrices.gribi6,
        quantity: quantities.gribi6,
        totalPrice: quantities.gribi6 * basePrices.gribi6,
      },
      {
        id: "gribi16",
        name: "کرپی 8",
        unit: "عدد",
        basePrice: basePrices.gribi16,
        quantity: quantities.gribi16,
        totalPrice: quantities.gribi16 * basePrices.gribi16,
      },
      {
        id: "governor",
        name: selectedGovernor || "گاورنر",
        unit: "عدد",
        basePrice: governorPrice,
        quantity: quantities.governor,
        totalPrice: quantities.governor * governorPrice,
        isDropdown: true,
        dropdownOptions: governorOptions.options,
        placeholder: governorOptions.placeholder,
        selectedValue: selectedGovernor,
      },
      {
        id: "counterweight",
        name: "وزنه فلزی",
        unit: "عدد",
        basePrice: basePrices.counterweight,
        quantity: quantities.counterweight,
        totalPrice: quantities.counterweight * basePrices.counterweight,
      },
      {
        id: "oilCable",
        name: selectedOilCable || "تراول کابل اصلی",
        unit: "عدد",
        basePrice: oilCablePrice,
        quantity: quantities.oilCable,
        totalPrice: quantities.oilCable * oilCablePrice,
        isDropdown: true,
        dropdownOptions: oilCableOptions.options,
        placeholder: oilCableOptions.placeholder,
        selectedValue: selectedOilCable,
      },
      {
        id: "oilPump",
        name: "بست تراول",
        unit: "عدد",
        basePrice: basePrices.oilPump,
        quantity: quantities.oilPump,
        totalPrice: quantities.oilPump * basePrices.oilPump,
      },
      {
        id: "oilFilter",
        name: "قفل درب لولایی ایستا",
        unit: "عدد",
        basePrice: oilFilterPrice,
        quantity: quantities.oilFilter,
        totalPrice: quantities.oilFilter * oilFilterPrice,
        isDropdown: true,
        dropdownOptions: oilFilterOptions.options,
        placeholder: oilFilterOptions.placeholder,
        selectedValue: selectedOilFilter,
      },
      {
        id: "decorator",
        name: "دیکتاتور سپاهان",
        unit: "عدد",
        basePrice: decoratorPrice,
        quantity: quantities.decorator,
        totalPrice: quantities.decorator * decoratorPrice,
        isDropdown: true,
        dropdownOptions: decoratorOptions.options,
        placeholder: decoratorOptions.placeholder,
        selectedValue: selectedDecorator,
      },
      {
        id: "limitSwitch",
        name: selectedLimitSwitch || "لیمیت سوئیچ",
        unit: "عدد",
        basePrice: limitSwitchPrice,
        quantity: quantities.limitSwitch,
        totalPrice: quantities.limitSwitch * limitSwitchPrice,
        isDropdown: true,
        dropdownOptions: limitSwitchOptions.options,
        placeholder: limitSwitchOptions.placeholder,
        selectedValue: selectedLimitSwitch,
      },
      {
        id: "roghDan",
        name: "روغن دان",
        unit: "عدد",
        basePrice: basePrices.roghDan,
        quantity: quantities.roghDan,
        totalPrice: quantities.roghDan * basePrices.roghDan,
      },
      {
        id: "systemNumber4",
        name: selectedSystemNumber4 || "سیم شماره 4",
        unit: "عدد",
        basePrice: systemNumber4Price,
        quantity: quantities.systemNumber4,
        totalPrice: quantities.systemNumber4 * systemNumber4Price,
        isDropdown: true,
        dropdownOptions: systemNumber4Options.options,
        placeholder: systemNumber4Options.placeholder,
        selectedValue: selectedSystemNumber4,
      },
      {
        id: "systemNumber75",
        name: selectedSystemNumber75 || "سیم 75",
        unit: "توپ",
        basePrice: systemNumber75Price,
        quantity: quantities.systemNumber75,
        totalPrice: quantities.systemNumber75 * systemNumber75Price,
        isDropdown: true,
        dropdownOptions: systemNumber75Options.options,
        placeholder: formData.systemNumber75Quantity 
          ? `${systemNumber75Options.placeholder} (تعداد محاسبه شده: ${formData.systemNumber75Quantity})`
          : systemNumber75Options.placeholder,
        selectedValue: selectedSystemNumber75,
        isCalculated: !!formData.systemNumber75Quantity, // نشان می‌دهد که این مقدار محاسبه شده است
      },
      {
        id: "coupling",
        name: "کدینگ",
        unit: "عدد",
        basePrice: basePrices.coupling,
        quantity: quantities.coupling,
        totalPrice: quantities.coupling * basePrices.coupling,
      },
      {
        id: "telescopicNumber6",
        name: selectedTelescopicNumber6 || "سیم تلفنی",
        unit: "عدد",
        basePrice: telescopicNumber6Price,
        quantity: quantities.telescopicNumber6,
        totalPrice: quantities.telescopicNumber6 * telescopicNumber6Price,
        isDropdown: true,
        dropdownOptions: telescopicNumber6Options.options,
        placeholder: telescopicNumber6Options.placeholder,
        selectedValue: selectedTelescopicNumber6,
      },
      {
        id: "telescopicNumber13",
        name: "لوله خرطومی نمره 13 فلکسی (معمولی)",
        unit: "عدد",
        basePrice: basePrices.telescopicNumber13,
        quantity: quantities.telescopicNumber13,
        totalPrice:
          quantities.telescopicNumber13 * basePrices.telescopicNumber13,
      },
      {
        id: "duct90",
        name: "داکت 90",
        unit: "عدد",
        basePrice: basePrices.duct90,
        quantity: quantities.duct90,
        totalPrice: quantities.duct90 * basePrices.duct90,
      },
      {
        id: "ductBox",
        name: "استپ قارچی (کلید+ جعبه کلید قارچی)",
        unit: "عدد",
        basePrice: basePrices.ductBox,
        quantity: quantities.ductBox,
        totalPrice: quantities.ductBox * basePrices.ductBox,
      },
      {
        id: "overload",
        name: "OverLoad بیم سل",
        unit: "عدد",
        basePrice: basePrices.overload,
        quantity: quantities.overload,
        totalPrice: quantities.overload * basePrices.overload,
      },
      {
        id: "overspeedGovernor",
        name: selectedElectricalPanel || "تابلو برق 3 فاز درجه 1",
        unit: "عدد",
        basePrice: electricalPanelPrice,
        quantity: quantities.overspeedGovernor,
        totalPrice: quantities.overspeedGovernor * electricalPanelPrice,
        isDropdown: true,
        dropdownOptions: electricalPanelOptions.options,
        placeholder: electricalPanelOptions.placeholder,
        selectedValue: selectedElectricalPanel,
      },
      {
        id: "inverterBox",
        name: "بست کمربندی 20 سانتی‌متری",
        unit: "عدد",
        basePrice: basePrices.inverterBox,
        quantity: quantities.inverterBox,
        totalPrice: quantities.inverterBox * basePrices.inverterBox,
      },
      {
        id: "floorPlate",
        name: "پنل طبقه پنا (فقره، طبقی، پلکسی) سگمنت فرم انوا ایل (موخنتره)",
        unit: "عدد",
        basePrice: basePrices.floorPlate,
        quantity: quantities.floorPlate,
        totalPrice: quantities.floorPlate * basePrices.floorPlate,
      },
      {
        id: "oilSeal",
        name: "فتوسل نقطه‌ای",
        unit: "عدد",
        basePrice: basePrices.oilSeal,
        quantity: quantities.oilSeal,
        totalPrice: quantities.oilSeal * basePrices.oilSeal,
      },
      {
        id: "oilSealWeco",
        name: "فتوسل پرده‌ای weco",
        unit: "عدد",
        basePrice: basePrices.oilSealWeco,
        quantity: quantities.oilSealWeco,
        totalPrice: quantities.oilSealWeco * basePrices.oilSealWeco,
      },
      {
        id: "chainBracket",
        name: "نوار چسب برق درجه 1",
        unit: "عدد",
        basePrice: basePrices.chainBracket,
        quantity: quantities.chainBracket,
        totalPrice: quantities.chainBracket * basePrices.chainBracket,
      },
    ];

    setAccessories(newAccessories);
    updateFormData({ accessories: newAccessories, accessoryType });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    formData.doorType,
    formData.floors,
    formData.heights,
    formData.capacity,
    formData.motorRatio,
    accessoryType,
    basePrices,
    calculateQuantities,
    getRailPrice,
    selectedCabinDoor,
    selectedBracketCabin,
    selectedBracketWeight,
    selectedCabinSteelCover,
    selectedFloorSteelCover,
    selectedBicycleGuide,
    selectedWallFisher,
    selectedIdlerPulley,
    idlerPulleyOptions,
    cabinDoorOptions,
    bracketCabinOptions,
    bracketWeightOptions,
    cabinSteelCoverOptions,
    floorSteelCoverOptions,
    bicycleGuideOptions,
    wallFisherOptions,
    selectedSystemNumber4,
    selectedSystemNumber75,
    selectedTelescopicNumber6,
    selectedDecorator,
    selectedOilFilter,
    selectedOilCable,
    selectedGovernor,
    governorOptions,
    systemNumber4Options,
    systemNumber75Options,
    telescopicNumber6Options,
    decoratorOptions,
    oilFilterOptions,
    oilCableOptions,
    selectedBuffer,
    bufferOptions,
    selectedLimitSwitch,
    limitSwitchOptions,
    selectedElectricalPanel,
    electricalPanelOptions,
  ]);

  const handleQuantityChange = (id, quantity) => {
    const newAccessories = accessories.map((accessory) => {
      if (accessory.id === id) {
        return {
          ...accessory,
          quantity: parseInt(quantity) || 0,
          totalPrice: (parseInt(quantity) || 0) * accessory.basePrice,
        };
      }
      return accessory;
    });
    setAccessories(newAccessories);
    updateFormData({ accessories: newAccessories });
  };

  const handleAccessoryTypeChange = (type) => {
    setAccessoryType(type);
    updateFormData({ accessoryType: type });
  };

  const handleDropdownChange = (id, value) => {
    // Update the appropriate state based on id
    switch (id) {
      case "cabinDoor":
        setSelectedCabinDoor(value);
        updateFormData({ selectedCabinDoor: value });
        break;
      case "bracketCabinT16":
        setSelectedBracketCabin(value);
        updateFormData({ selectedBracketCabin: value });
        break;
      case "bracketWeightT5":
        setSelectedBracketWeight(value);
        updateFormData({ selectedBracketWeight: value });
        break;
      case "cabinSteelCover":
        setSelectedCabinSteelCover(value);
        updateFormData({ selectedCabinSteelCover: value });
        break;
      case "floorSteelCover":
        setSelectedFloorSteelCover(value);
        updateFormData({ selectedFloorSteelCover: value });
        break;
      case "hook":
        setSelectedBicycleGuide(value);
        updateFormData({ selectedBicycleGuide: value });
        break;
      case "wallFisherItem":
        setSelectedWallFisher(value);
        updateFormData({ selectedWallFisher: value });
        break;
      case "locmeCabin":
        setSelectedIdlerPulley(value);
        updateFormData({ selectedIdlerPulley: value });
        break;
      case "systemNumber4":
        setSelectedSystemNumber4(value);
        updateFormData({ selectedSystemNumber4: value });
        break;
      case "systemNumber75":
        setSelectedSystemNumber75(value);
        updateFormData({ selectedSystemNumber75: value });
        break;
      case "telescopicNumber6":
        setSelectedTelescopicNumber6(value);
        updateFormData({ selectedTelescopicNumber6: value });
        break;
      case "decorator":
        setSelectedDecorator(value);
        updateFormData({ selectedDecorator: value });
        break;
      case "oilFilter":
        setSelectedOilFilter(value);
        updateFormData({ selectedOilFilter: value });
        break;
      case "oilCable":
        setSelectedOilCable(value);
        updateFormData({ selectedOilCable: value });
        break;
      case "governor":
        setSelectedGovernor(value);
        updateFormData({ selectedGovernor: value });
        break;
      case "buffer":
        setSelectedBuffer(value);
        updateFormData({ selectedBuffer: value });
        break;
      case "limitSwitch":
        setSelectedLimitSwitch(value);
        updateFormData({ selectedLimitSwitch: value });
        break;
      case "overspeedGovernor":
        setSelectedElectricalPanel(value);
        updateFormData({ selectedElectricalPanel: value });
        break;
      default:
        break;
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("fa-IR").format(price) + " ریال";
  };

  const totalAmount = accessories.reduce(
    (sum, accessory) => sum + accessory.totalPrice,
    0
  );

  return (
    <StepContainer>
      <ProfessionalCard
        title="انتخاب متعلقات"
        icon={<Icon name="gear" size="large" />}
        elevation={2}
        subtitle="آیا آسانسور با متعلقات مورد نیاز است؟"
      >
        <AccessoryTypeContainer>
          <AccessoryTypeOption
            selected={accessoryType === "with"}
            onClick={() => handleAccessoryTypeChange("with")}
          >
            <AccessoryTypeTitle selected={accessoryType === "with"}>
              با متعلقات
            </AccessoryTypeTitle>
          </AccessoryTypeOption>
          <AccessoryTypeOption
            selected={accessoryType === "without"}
            onClick={() => handleAccessoryTypeChange("without")}
          >
            <AccessoryTypeTitle selected={accessoryType === "without"}>
              بی متعلقات
            </AccessoryTypeTitle>
          </AccessoryTypeOption>
        </AccessoryTypeContainer>
      </ProfessionalCard>

      {accessoryType === "with" && (
        <ProfessionalCard
          title="جدول متعلقات"
          icon={<Icon name="ruler" size="large" />}
          elevation={2}
          subtitle="تعداد متعلقات بر اساس انتخاب‌های قبلی شما محاسبه شده است. در صورت نیاز می‌توانید تغییر دهید."
        >
          <AccessoriesTable>
            <TableHeader>
              <tr>
                <TableHeaderCell>شرح کالا</TableHeaderCell>
                <TableHeaderCell>تعداد</TableHeaderCell>
                <TableHeaderCell>قیمت واحد</TableHeaderCell>
                <TableHeaderCell>قیمت کل</TableHeaderCell>
              </tr>
            </TableHeader>
            <TableBody>
              {accessories.map((accessory) => (
                <TableRow key={accessory.id}>
                  <TableCell>
                    {accessory.isDropdown ? (
                      <DropdownSelect
                        value={accessory.selectedValue}
                        onChange={(e) =>
                          handleDropdownChange(accessory.id, e.target.value)
                        }
                      >
                        <option value="">{accessory.placeholder}</option>
                        {accessory.dropdownOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.value}
                          </option>
                        ))}
                      </DropdownSelect>
                    ) : (
                      accessory.name
                    )}
                  </TableCell>
                  <TableCell>
                    <QuantityContainer>
                      <ProfessionalNumberInput
                        value={accessory.quantity}
                        onChange={(value) =>
                          handleQuantityChange(accessory.id, value)
                        }
                        min={0}
                        step={1}
                        size="small"
                        style={{ width: "120px" }}
                      />
                      <div style={{ fontSize: "0.8rem", color: "#6c757d" }}>
                        {accessory.unit}
                      </div>
                    </QuantityContainer>
                  </TableCell>
                  <PriceCell>{formatPrice(accessory.basePrice)}</PriceCell>
                  <PriceCell>{formatPrice(accessory.totalPrice)}</PriceCell>
                </TableRow>
              ))}
              <TotalRow>
                <TotalCell colSpan="3">مجموع کل</TotalCell>
                <TotalCell>{formatPrice(totalAmount)}</TotalCell>
              </TotalRow>
            </TableBody>
          </AccessoriesTable>
        </ProfessionalCard>
      )}
    </StepContainer>
  );
};

export default AccessoriesTableStep;

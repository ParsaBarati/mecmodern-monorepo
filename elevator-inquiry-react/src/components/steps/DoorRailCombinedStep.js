import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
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
  background: ${(props) => (props.$highlight ? "#e8f4fd" : "#f8f9fa")};
  border: 1px solid ${(props) => (props.$highlight ? "#667eea" : "#dee2e6")};
  border-radius: 8px;
  font-size: 1rem;
  font-weight: ${(props) => (props.$highlight ? "600" : "500")};
  color: #495057;
  text-align: right;
  direction: ltr;
`;

const CollapsibleHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  background: ${(props) => (props.$isOpen ? "#f0f4ff" : "#f8f9fa")};
  border: 2px solid ${(props) => (props.$isOpen ? "#667eea" : "#e1e5e9")};
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: ${(props) => (props.$isOpen ? "1rem" : "0")};

  &:hover {
    border-color: #667eea;
    background: #f0f4ff;
  }
`;

const CollapsibleContent = styled.div`
  padding: 1.5rem;
  background: white;
  border: 2px solid #e1e5e9;
  border-top: none;
  border-radius: 0 0 12px 12px;
  margin-top: -1rem;
  margin-bottom: 1rem;
  display: ${(props) => (props.$isOpen ? "block" : "none")};
`;

const DropdownContainer = styled.div`
  position: relative;
  margin-bottom: 1rem;
`;

const DropdownButton = styled.button`
  width: 100%;
  padding: 0.75rem 1rem;
  background: white;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  text-align: right;
  cursor: pointer;
  font-family: 'Yekan Bakh', sans-serif;
  font-size: 0.95rem;
  color: #495057;
  display: flex;
  align-items: center;
  justify-content: space-between;
  transition: all 0.3s ease;

  &:hover {
    border-color: #667eea;
  }
`;

const DropdownMenu = styled.div`
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 2px solid #667eea;
  border-radius: 8px;
  margin-top: 4px;
  max-height: 300px;
  overflow-y: auto;
  z-index: 1000;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  display: ${(props) => (props.$isOpen ? "block" : "none")};
`;

const DropdownItem = styled.div`
  padding: 0.75rem 1rem;
  cursor: pointer;
  transition: background 0.2s ease;
  border-bottom: 1px solid #f0f0f0;

  &:hover {
    background: #f0f4ff;
  }

  &:last-child {
    border-bottom: none;
  }
`;

const AddButton = styled.button`
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-family: 'Yekan Bakh', sans-serif;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 1rem;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  }
`;

const RemoveButton = styled.button`
  padding: 0.5rem 1rem;
  background: #dc3545;
  color: white;
  border: none;
  border-radius: 6px;
  font-family: 'Yekan Bakh', sans-serif;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: #c82333;
    transform: translateY(-1px);
  }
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
  
  // Rail section states
  const [railsData, setRailsData] = useState([]);
  const [railFilterEnabled, setRailFilterEnabled] = useState(false);
  const [railSecondFilterEnabled, setRailSecondFilterEnabled] = useState(false); // Filter for second rail
  const [selectedRails, setSelectedRails] = useState([]); // Array to support multiple rails
  const [railDropdownOpen, setRailDropdownOpen] = useState(false);
  const [railSecondDropdownOpen, setRailSecondDropdownOpen] = useState(false); // Dropdown for second rail
  const [railExpandedIndices, setRailExpandedIndices] = useState(new Set()); // Track which rails are expanded
  const [railQuantityManualFlags, setRailQuantityManualFlags] = useState(new Set()); // Track which rails have manual quantity
  const [filtersManuallyChanged, setFiltersManuallyChanged] = useState(false); // Track if filters were manually changed
  const [filtersSecondManuallyChanged, setFiltersSecondManuallyChanged] = useState(false); // Track if second rail filters were manually changed
  const lastAutoSelectedRailId = useRef(null); // Track last auto-selected rail to prevent infinite loops
  
  // Floor doors section states
  const [selectedFloorDoorSingle, setSelectedFloorDoorSingle] = useState(null); // Single floor door selection (similar to first rail)
  const [floorDoorDropdownOpen, setFloorDoorDropdownOpen] = useState(false);
  const [floorDoorFilterEnabled, setFloorDoorFilterEnabled] = useState(false);
  const [doorSelectedFromFilter, setDoorSelectedFromFilter] = useState(false); // Track if door was selected from filter
  const [hasSteelCover, setHasSteelCover] = useState(false);
  
  // Hinged door dropdown states
  const [selectedHingedDoorSingle, setSelectedHingedDoorSingle] = useState(null); // Single hinged door selection from dropdown
  const [hingedDoorDropdownOpen, setHingedDoorDropdownOpen] = useState(false);
  const [hingedDoorFilterEnabled, setHingedDoorFilterEnabled] = useState(false);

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
          // Debug: Log first door data structure
          if (rowsResponse.data.length > 0) {
            console.log("🔍 Sample door data:", rowsResponse.data[0]);
            if (rowsResponse.data[0].data) {
              console.log("🔍 Sample door data fields:", Object.keys(rowsResponse.data[0].data));
            }
          }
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

  // دریافت داده‌های ریل از API
  useEffect(() => {
    const fetchRails = async () => {
      try {
        // دریافت دسته‌بندی ریل
        const categoryResponse = await axios.get(
          `${API_BASE_URL}/api/categories/by-section/rails`
        );
        if (!categoryResponse.data || !categoryResponse.data.id) {
          console.warn("دسته‌بندی ریل یافت نشد");
          return;
        }

        // دریافت ردیف‌های دسته‌بندی
        const rowsResponse = await axios.get(
          `${API_BASE_URL}/api/categories/${categoryResponse.data.id}/rows`
        );
        if (rowsResponse.data) {
          setRailsData(rowsResponse.data);
          console.log("✅ Rails data loaded:", rowsResponse.data.length, "items");
        }
      } catch (error) {
        console.error("❌ Error fetching rails:", error);
      }
    };
    fetchRails();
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

  // Get default rail model based on capacity
  const getDefaultRailModel = useCallback((capacity) => {
    const cap = parseInt(capacity) || 0;
    if (cap === 6 || cap === 8) return "T5T9";
    if (cap === 10 || cap === 13) return "T5T16";
    if (cap >= 16) return "T9T16";
    return "T5T9"; // Default fallback
  }, []);

  // Get rail description from category row data
  const getRailDescription = useCallback((railRow) => {
    if (!railRow || !railRow.data) return "بدون شرح";
    return getFieldValue(railRow.data, "شرح کالا", "شرح", "description", "نام", "name") || "بدون شرح";
  }, [getFieldValue]);

  // تابع برای دریافت شرح درب طبقات
  const getDoorDescription = useCallback((doorRow) => {
    if (!doorRow || !doorRow.data) return "بدون شرح";
    return getFieldValue(doorRow.data, "شرح کالا", "شرح", "description", "نام", "name") || "بدون شرح";
  }, [getFieldValue]);

  // Filter rails based on model, type, and country
  const filterRails = useCallback((rails, model, type, country) => {
    if (!rails || rails.length === 0) return [];
    return rails.filter((rail) => {
      const railData = rail.data || rail;
      const railModel = getFieldValue(railData, "مدل", "model")?.toString().trim();
      const railType = getFieldValue(railData, "نوع", "type")?.toString().trim();
      const railCountry = getFieldValue(railData, "کشور", "کشورها", "countries", "country")?.toString().trim();
      
      const modelMatch = !model || railModel === model;
      const typeMatch = !type || railType === type;
      const countryMatch = !country || railCountry === country;
      
      return modelMatch && typeMatch && countryMatch;
    });
  }, [getFieldValue]);

  // Track if restore has been attempted to prevent multiple restores
  const railsRestoredRef = useRef(false);
  const doorRestoredRef = useRef(false);
  const hingedDoorRestoredRef = useRef(false);
  const steelCoverRestoredRef = useRef(false);
  const hingedDoorAutoSelectRef = useRef(false); // Track if hinged door was auto-selected from filters

  // Restore selected rails from formData when component mounts or railsData loads
  useEffect(() => {
    if (railsData.length === 0 || railsRestoredRef.current) return;
    
    const restoredRails = [];
    
    // Try to restore first rail from formData
    if (formData.railType && formData.railVariant && formData.railCountry) {
      const matchingRail = railsData.find((rail) => {
        const railData = rail.data || rail;
        const railModel = getFieldValue(railData, "مدل", "model")?.toString().trim();
        const railType = getFieldValue(railData, "نوع", "type")?.toString().trim();
        const railCountry = getFieldValue(railData, "کشور", "کشورها", "countries", "country")?.toString().trim();
        
        return railModel === formData.railType && 
               railType === formData.railVariant && 
               railCountry === formData.railCountry;
      });
      
      if (matchingRail) {
        const description = getRailDescription(matchingRail);
        const pitDepth = parseFloat(formData.pitDepth) || 0;
        const calculatedQuantity = pitDepth > 0 ? Math.ceil(pitDepth / 2.5) : (formData.railQuantity || 0);
        
        const restoredRail = {
          id: matchingRail.id,
          rowData: matchingRail,
          description: description,
          model: formData.railType,
          type: formData.railVariant,
          country: formData.railCountry,
          price: formData.railPrice || parseFloat(
            (getFieldValue(matchingRail.data, "قیمت (ریال)", "قیمت", "price") || "0")
              .toString()
              .replace(/[,،]/g, "")
          ) || 0,
          unit: getFieldValue(matchingRail.data, "واحد", "unit") || "جفت",
          quantity: calculatedQuantity,
        };
        
        restoredRails.push(restoredRail);
        console.log("✅ Restored first rail from formData:", restoredRail);
      }
    }
    
    // Try to restore second rail if exists
    if (formData.railSecondFilterModel && formData.railSecondFilterType && formData.railSecondFilterCountry) {
      const matchingSecondRail = railsData.find((rail) => {
        const railData = rail.data || rail;
        const railModel = getFieldValue(railData, "مدل", "model")?.toString().trim();
        const railType = getFieldValue(railData, "نوع", "type")?.toString().trim();
        const railCountry = getFieldValue(railData, "کشور", "کشورها", "countries", "country")?.toString().trim();
        
        return railModel === formData.railSecondFilterModel && 
               railType === formData.railSecondFilterType && 
               railCountry === formData.railSecondFilterCountry;
      });
      
      if (matchingSecondRail) {
        const description = getRailDescription(matchingSecondRail);
        const pitDepth = parseFloat(formData.pitDepth) || 0;
        const calculatedQuantity = pitDepth > 0 ? Math.ceil(pitDepth / 2.5) : 0;
        
        const restoredSecondRail = {
          id: matchingSecondRail.id,
          rowData: matchingSecondRail,
          description: description,
          model: formData.railSecondFilterModel,
          type: formData.railSecondFilterType,
          country: formData.railSecondFilterCountry,
          price: parseFloat(
            (getFieldValue(matchingSecondRail.data, "قیمت (ریال)", "قیمت", "price") || "0")
              .toString()
              .replace(/[,،]/g, "")
          ) || 0,
          unit: getFieldValue(matchingSecondRail.data, "واحد", "unit") || "جفت",
          quantity: calculatedQuantity,
        };
        
        restoredRails.push(restoredSecondRail);
        console.log("✅ Restored second rail from formData:", restoredSecondRail);
      }
    }
    
    if (restoredRails.length > 0) {
      setSelectedRails(restoredRails);
      railsRestoredRef.current = true;
    }
  }, [railsData.length, formData.railType, formData.railVariant, formData.railCountry, formData.railSecondFilterModel, formData.railSecondFilterType, formData.railSecondFilterCountry, formData.railPrice, formData.railQuantity, formData.pitDepth]);

  // Restore selected floor door from formData when component mounts or floorDoorsData loads
  useEffect(() => {
    if (floorDoorsData.length === 0 || doorRestoredRef.current) return;
    
    if (formData.selectedFloorDoorId) {
      const matchingDoor = floorDoorsData.find((door) => door.id === formData.selectedFloorDoorId);
      
      if (matchingDoor) {
        const doorData = matchingDoor.data || matchingDoor;
        const description = getDoorDescription(matchingDoor);
        const quantity = formData.floorDoorType === "combined" 
          ? (formData.automaticDoorCount || 0)
          : (formData.totalFloorDoors || formData.stops || 0);
        
        const restoredDoor = {
          id: matchingDoor.id,
          rowData: matchingDoor,
          description: description,
          price: formData.automaticDoorPrice || parseFloat(
            (getFieldValue(doorData, "قیمت (ریال)", "قیمت", "price") || "0")
              .toString()
              .replace(/[,،]/g, "")
          ) || 0,
          quantity: quantity,
        };
        
        setSelectedFloorDoorSingle(restoredDoor);
        setSelectedFloorDoor(matchingDoor);
        doorRestoredRef.current = true;
        console.log("✅ Restored floor door from formData:", restoredDoor);
      }
    }
  }, [floorDoorsData.length, formData.selectedFloorDoorId, formData.floorDoorType, formData.automaticDoorCount, formData.totalFloorDoors, formData.stops, formData.automaticDoorPrice]);

  // Restore selected hinged door from formData
  useEffect(() => {
    if (floorDoorsData.length === 0 || hingedDoorRestoredRef.current) return;
    
    if (formData.selectedHingedDoorId) {
      const matchingDoor = floorDoorsData.find((door) => door.id === formData.selectedHingedDoorId);
      
      if (matchingDoor) {
        const doorData = matchingDoor.data || matchingDoor;
        const description = getDoorDescription(matchingDoor);
        const quantity = formData.floorDoorType === "combined" 
          ? (formData.hingedDoorCount || 0)
          : (formData.totalFloorDoors || formData.stops || 0);
        
        const restoredDoor = {
          id: matchingDoor.id,
          rowData: matchingDoor,
          description: description,
          price: formData.hingedDoorPrice || parseFloat(
            (getFieldValue(doorData, "قیمت (ریال)", "قیمت", "price") || "0")
              .toString()
              .replace(/[,،]/g, "")
          ) || 0,
          quantity: quantity,
        };
        
        setSelectedHingedDoorSingle(restoredDoor);
        setSelectedHingedDoor(matchingDoor);
        hingedDoorRestoredRef.current = true;
        console.log("✅ Restored hinged door from formData:", restoredDoor);
      }
    }
  }, [floorDoorsData.length, formData.selectedHingedDoorId, formData.floorDoorType, formData.hingedDoorCount, formData.totalFloorDoors, formData.stops, formData.hingedDoorPrice]);

  // Restore selected floor steel cover from formData
  useEffect(() => {
    if (floorSteelCoverData.length === 0 || steelCoverRestoredRef.current) return;
    
    if (formData.selectedAutomaticDoorSteelCoverId) {
      const matchingCover = floorSteelCoverData.find((cover) => cover.id === formData.selectedAutomaticDoorSteelCoverId);
      
      if (matchingCover) {
        setSelectedFloorSteelCover(matchingCover);
        setHasSteelCover(true);
        steelCoverRestoredRef.current = true;
        console.log("✅ Restored floor steel cover from formData:", matchingCover);
      }
    }
  }, [floorSteelCoverData.length, formData.selectedAutomaticDoorSteelCoverId]);

  // Debug: Log when selectedFloorDoorSingle changes
  useEffect(() => {
    if (selectedFloorDoorSingle) {
      console.log("🔵 selectedFloorDoorSingle updated:", {
        id: selectedFloorDoorSingle.id,
        description: selectedFloorDoorSingle.description,
        quantity: selectedFloorDoorSingle.quantity,
        price: selectedFloorDoorSingle.price,
      });
    }
  }, [selectedFloorDoorSingle]);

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
    floorDoorsData.length,
    formData.automaticDoorSize,
    formData.automaticDoorHeight,
    formData.automaticDoorBrand,
    formData.automaticDoorLeaves,
    formData.automaticDoorDirection,
  ]);

  // فیلتر کردن داده‌های روکش استیل درب طبقه بر اساس سایز، ارتفاع و تعداد لت درب اتوماتیک
  const filteredFloorSteelCovers = useMemo(() => {
    // فقط اگر درب اتوماتیک انتخاب شده باشد و فیلترها پر شده باشند
    if (
      !formData.automaticDoorSize ||
      !formData.automaticDoorHeight ||
      !formData.automaticDoorLeaves ||
      (!selectedFloorDoor && !selectedFloorDoorSingle)
    ) {
      console.log("🔍 filteredFloorSteelCovers: Empty - missing required data", {
        automaticDoorSize: formData.automaticDoorSize,
        automaticDoorHeight: formData.automaticDoorHeight,
        automaticDoorLeaves: formData.automaticDoorLeaves,
        selectedFloorDoor: !!selectedFloorDoor,
        selectedFloorDoorSingle: !!selectedFloorDoorSingle,
      });
      return [];
    }

    const filtered = floorSteelCoverData.filter((cover) => {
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
    
    console.log("🔍 filteredFloorSteelCovers result:", {
      count: filtered.length,
      filters: {
        size: formData.automaticDoorSize,
        height: formData.automaticDoorHeight,
        leaves: formData.automaticDoorLeaves,
      },
      totalCovers: floorSteelCoverData.length,
    });
    
    return filtered;
  }, [
    floorSteelCoverData.length,
    formData.automaticDoorSize,
    formData.automaticDoorHeight,
    formData.automaticDoorLeaves,
    selectedFloorDoor,
    selectedFloorDoorSingle,
  ]);

  // فیلتر کردن داده‌های درب لولایی بر اساس انتخاب‌های کاربر
  const filteredHingedDoors = useMemo(() => {
    if (!formData.hingedDoorSize || !formData.hingedDoorHeight) {
      return [];
    }

    return floorDoorsData.filter((door) => {
      const doorData = door.data || door;
      const size = getFieldValue(doorData, "سایز", "size");
      const height = getFieldValue(doorData, "ارتفاع", "height");
      const brand = getFieldValue(doorData, "برند", "brand");
      const doorType = getFieldValue(doorData, "نوع درب", "نوع", "type");
      const direction = getFieldValue(doorData, "جهت بازشو", "direction");
      const design = getFieldValue(doorData, "طرح درب", "design");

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

      // فیلتر بر اساس برند (اختیاری - اگر خالی باشد یعنی "همه")
      const brandMatch = !formData.hingedDoorBrand || (brand && brand.toString() === formData.hingedDoorBrand);

      // فیلتر بر اساس جهت بازشو (اختیاری - اگر خالی باشد یعنی "همه")
      const directionMatch = !formData.hingedDoorDirection || (direction && direction.toString() === formData.hingedDoorDirection);

      // فیلتر بر اساس طرح درب (اختیاری - اگر خالی باشد یعنی "همه")
      const designMatch = !formData.hingedDoorDesign || (design && design.toString() === formData.hingedDoorDesign);

      return sizeMatch && heightMatch && brandMatch && directionMatch && designMatch;
    });
  }, [
    floorDoorsData.length,
    formData.hingedDoorSize,
    formData.hingedDoorHeight,
    formData.hingedDoorBrand,
    formData.hingedDoorDirection,
    formData.hingedDoorDesign,
  ]);

  // انتخاب خودکار درب لولایی از فیلترها
  useEffect(() => {
    // فقط اگر فیلترها فعال باشند و درب فیلتر شده وجود داشته باشد
    if (!hingedDoorFilterEnabled || filteredHingedDoors.length === 0) {
      return;
    }

    // اگر درب از قبل انتخاب شده باشد، کاری نکن
    if (selectedHingedDoor || selectedHingedDoorSingle) {
      return;
    }

    // اگر قبلاً انتخاب خودکار انجام شده، کاری نکن
    if (hingedDoorAutoSelectRef.current) {
      return;
    }

    // انتخاب اولین درب از فیلتر شده‌ها
    const door = filteredHingedDoors[0];
    if (!door) return;

    const doorData = door.data || door;
    const description = getDoorDescription(door);
    const quantity = formData.floorDoorType === "combined" 
      ? (formData.hingedDoorCount || 0)
      : (formData.totalFloorDoors || formData.stops || 0);
    
    const doorPrice = parseFloat(
      (getFieldValue(doorData, "قیمت (ریال)", "قیمت", "price") || "0")
        .toString()
        .replace(/[,،]/g, "")
    ) || 0;
    
    const newDoor = {
      id: door.id,
      rowData: door,
      description: description,
      price: doorPrice,
      quantity: quantity || 0,
    };
    
    setSelectedHingedDoorSingle(newDoor);
    setSelectedHingedDoor(door);
    hingedDoorAutoSelectRef.current = true;
    
    // Extract door fields from door data
    const doorBrand = getFieldValue(doorData, "برند", "brand") || "";
    const doorDirection = getFieldValue(doorData, "جهت بازشو", "جهت", "direction") || "";
    const doorDesign = getFieldValue(doorData, "طرح درب", "design") || "";
    const doorSize = getFieldValue(doorData, "سایز", "size");
    const doorHeight = getFieldValue(doorData, "ارتفاع", "height");
    
    // Extract size number if size is a string like "800x2100"
    let extractedSize = "";
    if (doorSize) {
      const sizeStr = doorSize.toString();
      const numberMatch = sizeStr.match(/\d+/);
      extractedSize = numberMatch ? numberMatch[0] : sizeStr;
    }
    
    const totalPrice = (quantity || 0) * doorPrice;
    updateFormData({
      hingedDoorPrice: doorPrice,
      selectedHingedDoorId: newDoor.id,
      hingedDoorBrand: doorBrand || formData.hingedDoorBrand || "",
      hingedDoorDirection: doorDirection || formData.hingedDoorDirection || "",
      hingedDoorDesign: doorDesign || formData.hingedDoorDesign || "",
      hingedDoorSize: extractedSize || formData.hingedDoorSize || "",
      hingedDoorHeight: doorHeight || formData.hingedDoorHeight || "",
    });
    
    console.log("✅ درب لولایی به صورت خودکار از فیلتر انتخاب شد:", {
      newDoor: newDoor,
      quantity: quantity,
      price: doorPrice,
      totalPrice: totalPrice,
      filteredCount: filteredHingedDoors.length,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredHingedDoors, hingedDoorFilterEnabled, selectedHingedDoor, selectedHingedDoorSingle]);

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
  }, [selectedFloorDoor, formData.totalFloorDoors, formData.stops]);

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

      // محاسبه تعداد پیش‌فرض
      const defaultQuantity = formData.floorDoorType === "combined" 
        ? (formData.automaticDoorCount || 0)
        : (formData.totalFloorDoors || formData.stops || 0);
      
      const quantity = formData.steelCoverQuantity || defaultQuantity;
      const totalPrice = parsedPrice * quantity;

      // ذخیره اطلاعات روکش استیل در formData
      updateFormData({
        automaticDoorSteelCoverPrice: parsedPrice,
        automaticDoorSteelCoverProductCode: productCode,
        automaticDoorSteelCoverDescription: description,
        automaticDoorSteelCoverUnit: unit,
        selectedAutomaticDoorSteelCoverId: selectedFloorSteelCover.id,
        automaticDoorSteelCoverTotalPrice: totalPrice,
        steelCoverQuantity: quantity,
      });
    } else {
      // اگر روکش استیل انتخاب نشده باشد، اطلاعات را پاک کن
      updateFormData({
        automaticDoorSteelCoverPrice: null,
        automaticDoorSteelCoverProductCode: null,
        automaticDoorSteelCoverDescription: null,
        automaticDoorSteelCoverUnit: null,
        selectedAutomaticDoorSteelCoverId: null,
        automaticDoorSteelCoverTotalPrice: null,
        steelCoverQuantity: null,
      });
    }
  }, [selectedFloorSteelCover, formData.floorDoorType, formData.automaticDoorCount, formData.totalFloorDoors, formData.stops, formData.steelCoverQuantity, updateFormData]);

  // حذف منطق انتخاب خودکار - درب فقط باید از dropdown یا دکمه انتخاب شود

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
  }, [selectedFloorDoor, updateFormData]);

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
  }, [selectedHingedDoor, updateFormData]);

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
  }, [selectedHingedDoor, formData.totalFloorDoors, formData.stops]);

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

  // محاسبه انواع ریل‌های انتخاب شده برای نمایش متعلقات
  const railTypesForAccessories = useMemo(() => {
    const railTypes = new Set();
    selectedRails.forEach((rail) => {
      const model = rail?.model || formData.railType;
      if (model) {
        railTypes.add(model);
      }
    });
    if (railTypes.size === 0 && formData.railType) {
      railTypes.add(formData.railType);
    }
    
    return {
      hasT5T9: railTypes.has("T5T9"),
      hasT5T16: railTypes.has("T5T16"),
      hasT9T16: railTypes.has("T9T16"),
      allTypes: Array.from(railTypes),
    };
  }, [selectedRails, formData.railType]);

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

    // استفاده از selectedRails برای دریافت railQuantity و railType
    // محاسبه مجموع تعداد ریل‌ها برای هر دو ریل
    let totalRailQuantity = 0;
    const railTypes = new Set();
    
    if (selectedRails.length > 0) {
      // جمع تعداد ریل‌های انتخاب شده و جمع‌آوری انواع ریل‌ها
      selectedRails.forEach((rail) => {
        const qty = toNumberOrNull(rail.quantity);
        if (qty !== null) {
          totalRailQuantity += qty;
        }
        const model = rail?.model;
        if (model) {
          railTypes.add(model);
        }
      });
    }
    
    // استفاده از formData به عنوان fallback
    const railQuantity = totalRailQuantity > 0 ? totalRailQuantity : toNumberOrNull(formData.railQuantity);
    if (railTypes.size === 0 && formData.railType) {
      railTypes.add(formData.railType);
    }
    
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
      railTypes.size === 0
    ) {
      return;
    }

    // محاسبه براکت‌ها برای هر نوع ریل
    const updates = {};
    
    railTypes.forEach((railType) => {
      if (railType === "T5T9") {
        if (!isBracketManual.t9 && Number(formData.bracket_t9 || 0) < baseCabinBracket) {
          updates.bracket_t9 = baseCabinBracket;
        }
        if (!isBracketManual.t5 && Number(formData.bracket_t5 || 0) < baseCounterweightBracket) {
          updates.bracket_t5 = baseCounterweightBracket;
        }
      } else if (railType === "T5T16") {
        if (!isBracketManual.t16 && Number(formData.bracket_t16 || 0) < baseCabinBracket) {
          updates.bracket_t16 = baseCabinBracket;
        }
        if (!isBracketManual.t5 && Number(formData.bracket_t5 || 0) < baseCounterweightBracket) {
          updates.bracket_t5 = baseCounterweightBracket;
        }
      } else if (railType === "T9T16") {
        if (!isBracketManual.t16 && Number(formData.bracket_t16 || 0) < baseCabinBracket) {
          updates.bracket_t16 = baseCabinBracket;
        }
        if (!isBracketManual.t9 && Number(formData.bracket_t9 || 0) < baseCounterweightBracket) {
          updates.bracket_t9 = baseCounterweightBracket;
        }
      }
    });
    
    // اعمال به‌روزرسانی‌ها
    if (Object.keys(updates).length > 0) {
      // برای براکت‌های مشترک، از بیشترین مقدار استفاده می‌کنیم
      const currentBracketT9 = Number(formData.bracket_t9 || 0);
      const currentBracketT16 = Number(formData.bracket_t16 || 0);
      const currentBracketT5 = Number(formData.bracket_t5 || 0);
      
      if (updates.bracket_t9 !== undefined && !isBracketManual.t9) {
        updates.bracket_t9 = Math.max(currentBracketT9, updates.bracket_t9);
      }
      if (updates.bracket_t16 !== undefined && !isBracketManual.t16) {
        updates.bracket_t16 = Math.max(currentBracketT16, updates.bracket_t16);
      }
      if (updates.bracket_t5 !== undefined && !isBracketManual.t5) {
        updates.bracket_t5 = Math.max(currentBracketT5, updates.bracket_t5);
      }
      
      updateFormData(updates);
    }

    console.log("محاسبه براکت‌ها:", {
      railQuantity,
      railTypes: Array.from(railTypes),
      baseCabinBracket,
      baseCounterweightBracket,
      isBracketManual,
      source: autoCabinBracket !== null ? "formula" : "fallback",
      selectedRailsCount: selectedRails.length,
    });
  }, [
    selectedRails,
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
    // استخراج انواع ریل‌های انتخاب شده
    const railTypes = new Set();
    selectedRails.forEach((rail) => {
      const model = rail?.model;
      if (model) {
        railTypes.add(model);
      }
    });
    if (railTypes.size === 0 && formData.railType) {
      railTypes.add(formData.railType);
    }
    
    if (railTypes.size === 0) {
      return;
    }
    
    const updates = {};
    
    // بر اساس انواع ریل، لقمه‌ها را محاسبه می‌کنیم
    railTypes.forEach((railType) => {
      if (railType === "T5T9") {
        // لقمه T9 (سومین) = براکت T9 × 2
        const bracket_t9 = parseInt(formData.bracket_t9) || 0;
        if (bracket_t9 > 0 && !isLocmeManual.t9) {
          const locmeT9Quantity = bracket_t9 * 2;
          if (!updates.loghme_t9 || updates.loghme_t9 < locmeT9Quantity) {
            updates.loghme_t9 = locmeT9Quantity;
          }
        }

        // لقمه T5 (چهارمین) = براکت T5 × 2
        const bracket_t5 = parseInt(formData.bracket_t5) || 0;
        if (bracket_t5 > 0 && !isLocmeManual.t5) {
          const locmeT5Quantity = bracket_t5 * 2;
          if (!updates.loghme_t5 || updates.loghme_t5 < locmeT5Quantity) {
            updates.loghme_t5 = locmeT5Quantity;
          }
        }
      } else if (railType === "T5T16") {
        // لقمه T16 (سومین) = براکت T16 × 2
        const bracket_t16 = parseInt(formData.bracket_t16) || 0;
        if (bracket_t16 > 0 && !isLocmeManual.t16) {
          const locmeT16Quantity = bracket_t16 * 2;
          if (!updates.loghme_t16 || updates.loghme_t16 < locmeT16Quantity) {
            updates.loghme_t16 = locmeT16Quantity;
          }
        }

        // لقمه T5 (چهارمین) = براکت T5 × 2
        const bracket_t5 = parseInt(formData.bracket_t5) || 0;
        if (bracket_t5 > 0 && !isLocmeManual.t5) {
          const locmeT5Quantity = bracket_t5 * 2;
          if (!updates.loghme_t5 || updates.loghme_t5 < locmeT5Quantity) {
            updates.loghme_t5 = locmeT5Quantity;
          }
        }
      } else if (railType === "T9T16") {
        // لقمه T16 (سومین) = براکت T16 × 2
        const bracket_t16 = parseInt(formData.bracket_t16) || 0;
        if (bracket_t16 > 0 && !isLocmeManual.t16) {
          const locmeT16Quantity = bracket_t16 * 2;
          if (!updates.loghme_t16 || updates.loghme_t16 < locmeT16Quantity) {
            updates.loghme_t16 = locmeT16Quantity;
          }
        }

        // لقمه T9 (چهارمین) = براکت T9 × 2
        const bracket_t9 = parseInt(formData.bracket_t9) || 0;
        if (bracket_t9 > 0 && !isLocmeManual.t9) {
          const locmeT9Quantity = bracket_t9 * 2;
          if (!updates.loghme_t9 || updates.loghme_t9 < locmeT9Quantity) {
            updates.loghme_t9 = locmeT9Quantity;
          }
        }
      }
    });
    
    // اعمال به‌روزرسانی‌ها
    if (Object.keys(updates).length > 0) {
      updateFormData(updates);
    }

    console.log("محاسبه لقمه‌ها:", {
      railTypes: Array.from(railTypes),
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
    selectedRails,
    formData.bracket_t9,
    formData.bracket_t5,
    formData.bracket_t16,
    formData.railType,
    updateFormData,
    isLocmeManual,
    formData.loghme_t9,
    formData.loghme_t5,
    formData.loghme_t16,
  ]);

  // محاسبه خودکار پشت بند براکت‌ها بر اساس تعداد ریل و نوع ریل
  // فرمول: تعداد پشت بند = تعداد ریل
  useEffect(() => {
    // محاسبه مجموع تعداد ریل‌ها برای هر دو ریل
    let totalRailQuantity = 0;
    const railTypes = new Set();
    
    if (selectedRails.length > 0) {
      // جمع تعداد ریل‌های انتخاب شده و جمع‌آوری انواع ریل‌ها
      selectedRails.forEach((rail) => {
        const qty = parseInt(rail.quantity) || 0;
        totalRailQuantity += qty;
        const model = rail?.model;
        if (model) {
          railTypes.add(model);
        }
      });
    }
    
    // استفاده از formData به عنوان fallback
    const railQuantity = totalRailQuantity > 0 ? totalRailQuantity : parseInt(formData.railQuantity) || 0;
    if (railTypes.size === 0 && formData.railType) {
      railTypes.add(formData.railType);
    }
    
    if (railQuantity <= 0 || railTypes.size === 0) {
      return;
    }

    const updates = {};
    
    // بر اساس انواع ریل، پشت بند مناسب را محاسبه می‌کنیم
    railTypes.forEach((railType) => {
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
    });
    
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
        railTypes: Array.from(railTypes),
        railQuantity,
        updates
      });
      updateFormData(updates);
    }
  }, [
    selectedRails,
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
    const toNumberOrNull = (value) => {
      if (value === null || value === undefined || value === "") {
        return null;
      }
      const num = Number(value);
      return Number.isNaN(num) ? null : num;
    };

    // استفاده از selectedRails برای دریافت railQuantity و railType
    // محاسبه مجموع تعداد ریل‌ها برای هر دو ریل
    let totalRailQuantity = 0;
    const railTypes = new Set();
    
    if (selectedRails.length > 0) {
      selectedRails.forEach((rail) => {
        const qty = parseInt(rail.quantity) || 0;
        totalRailQuantity += qty;
        const model = rail?.model;
        if (model) {
          railTypes.add(model);
        }
      });
    }
    
    // استفاده از formData به عنوان fallback
    const railQuantity = totalRailQuantity > 0 ? totalRailQuantity : parseInt(formData.railQuantity) || 0;
    if (railTypes.size === 0 && formData.railType) {
      railTypes.add(formData.railType);
    }
    
    if (railQuantity <= 0 || railTypes.size === 0) {
      return;
    }

    const updates = {};
    
    // اولویت به مقادیر API
    const autoBolt8 = toNumberOrNull(formData.autoBoltSize8Quantity);
    const autoBolt10 = toNumberOrNull(formData.autoBoltSize10Quantity);
    const autoBolt12 = toNumberOrNull(formData.autoBoltSize12Quantity);
    
    // محاسبه پیچ‌ها برای هر ریل و جمع آنها
    let totalScrew8 = 0;
    let totalScrew10 = 0;
    let totalScrew12 = 0;
    
    selectedRails.forEach((rail) => {
      const railQty = parseInt(rail.quantity) || 0;
      const railType = rail?.model || formData.railType;
      
      if (railQty <= 0 || !railType) {
        return;
      }
      
      if (railType === 'T5T9' || railType === 'T5T16') {
        // پیچ نمره ۸: استفاده از API یا فرمول
        const screw8 = autoBolt8 !== null && autoBolt8 > 0 
          ? Math.ceil(autoBolt8)
          : Math.ceil(Math.max(0, 16 * ((railQty / 2) - 1)));
        totalScrew8 += screw8;
        
        // پیچ نمره ۱۰: استفاده از API یا فرمول
        const screw10 = autoBolt10 !== null && autoBolt10 > 0
          ? Math.ceil(autoBolt10)
          : Math.ceil(2 * (4 + (railQty * 3)));
        totalScrew10 += screw10;
        
        // پیچ نمره ۱۲: استفاده از API یا فرمول
        const screw12 = autoBolt12 !== null && autoBolt12 > 0
          ? Math.ceil(autoBolt12)
          : Math.ceil(Math.max(0, 2 * (16 * ((railQty / 2) - 1))));
        totalScrew12 += screw12;
      } else if (railType === 'T9T16') {
        // پیچ نمره ۸: صفر (جمع نمی‌شود)
        // پیچ نمره ۱۰: صفر (جمع نمی‌شود)
        
        // پیچ نمره ۱۲: استفاده از API یا فرمول
        const screw12 = autoBolt12 !== null && autoBolt12 > 0
          ? Math.ceil(autoBolt12)
          : Math.ceil(Math.max(0, 
              (2 * (4 + (3 * railQty))) + (32 * ((railQty / 2) - 1))
            ));
        totalScrew12 += screw12;
      }
    });
    
    // اگر ریل انتخاب نشده باشد، از formData استفاده می‌کنیم
    if (selectedRails.length === 0 && formData.railType) {
      const railType = formData.railType;
      if (railType === 'T5T9' || railType === 'T5T16') {
        totalScrew8 = autoBolt8 !== null && autoBolt8 > 0 
          ? Math.ceil(autoBolt8)
          : Math.ceil(Math.max(0, 16 * ((railQuantity / 2) - 1)));
        totalScrew10 = autoBolt10 !== null && autoBolt10 > 0
          ? Math.ceil(autoBolt10)
          : Math.ceil(2 * (4 + (railQuantity * 3)));
        totalScrew12 = autoBolt12 !== null && autoBolt12 > 0
          ? Math.ceil(autoBolt12)
          : Math.ceil(Math.max(0, 2 * (16 * ((railQuantity / 2) - 1))));
      } else if (railType === 'T9T16') {
        totalScrew8 = 0;
        totalScrew10 = 0;
        totalScrew12 = autoBolt12 !== null && autoBolt12 > 0
          ? Math.ceil(autoBolt12)
          : Math.ceil(Math.max(0, 
              (2 * (4 + (3 * railQuantity))) + (32 * ((railQuantity / 2) - 1))
            ));
      }
    }
    
    // اعمال مقادیر محاسبه شده
    if (formData.screw_8 !== totalScrew8) {
      updates.screw_8 = totalScrew8;
    }
    if (formData.screw_10 !== totalScrew10) {
      updates.screw_10 = totalScrew10;
    }
    if (formData.screw_12 !== totalScrew12) {
      updates.screw_12 = totalScrew12;
    }
    
    if (Object.keys(updates).length > 0) {
      console.log("محاسبه پیچ‌ها:", {
        railTypes: Array.from(railTypes),
        selectedRailsCount: selectedRails.length,
        railQuantity,
        updates,
        source: {
          bolt8: autoBolt8 !== null ? "API" : "formula",
          bolt10: autoBolt10 !== null ? "API" : "formula",
          bolt12: autoBolt12 !== null ? "API" : "formula",
        }
      });
      updateFormData(updates);
    }
  }, [
    selectedRails,
    formData.railQuantity,
    formData.railType,
    formData.autoBoltSize8Quantity,
    formData.autoBoltSize10Quantity,
    formData.autoBoltSize12Quantity,
    formData.screw_8,
    formData.screw_10,
    formData.screw_12,
    updateFormData
  ]);

  // Set default rail model based on capacity
  useEffect(() => {
    if (formData.capacity && !formData.railFilterModel) {
      const defaultModel = getDefaultRailModel(formData.capacity);
      updateFormData({ railFilterModel: defaultModel });
      console.log(`✅ Set default rail model: ${defaultModel} for capacity: ${formData.capacity}`);
    }
  }, [formData.capacity, formData.railFilterModel, getDefaultRailModel, updateFormData]);

  // Get available models from railsData
  const availableModels = useMemo(() => {
    return Array.from(
      new Set(
        railsData
          .map((rail) => {
            const railData = rail.data || rail;
            return getFieldValue(railData, "مدل", "model")?.toString().trim();
          })
          .filter(Boolean)
      )
    ).sort();
  }, [railsData, getFieldValue]);

  // Get available types based on selected model
  const availableTypes = useMemo(() => {
    if (!formData.railFilterModel) {
      // If no model selected, return all types
      return Array.from(
        new Set(
          railsData
            .map((r) => getFieldValue(r.data, "نوع", "type"))
            .filter(Boolean)
        )
      );
    }
    // Filter types that exist for the selected model
    return Array.from(
      new Set(
        railsData
          .filter((rail) => {
            const railData = rail.data || rail;
            const railModel = getFieldValue(railData, "مدل", "model")?.toString().trim();
            return railModel === formData.railFilterModel;
          })
          .map((r) => getFieldValue(r.data, "نوع", "type"))
          .filter(Boolean)
      )
    );
  }, [railsData, formData.railFilterModel, getFieldValue]);

  // Get available countries based on selected model and type
  const availableCountries = useMemo(() => {
    if (!formData.railFilterModel) {
      // If no model selected, return all countries
      return Array.from(
        new Set(
          railsData
            .flatMap((r) => {
              const country = getFieldValue(r.data, "کشور", "کشورها", "countries", "country");
              return country ? [country] : [];
            })
            .filter(Boolean)
        )
      );
    }
    // Filter countries that exist for the selected model and type
    return Array.from(
      new Set(
        railsData
          .filter((rail) => {
            const railData = rail.data || rail;
            const railModel = getFieldValue(railData, "مدل", "model")?.toString().trim();
            const railType = getFieldValue(railData, "نوع", "type")?.toString().trim();
            const modelMatch = railModel === formData.railFilterModel;
            const typeMatch = !formData.railFilterType || railType === formData.railFilterType;
            return modelMatch && typeMatch;
          })
          .flatMap((r) => {
            const country = getFieldValue(r.data, "کشور", "کشورها", "countries", "country");
            return country ? [country] : [];
          })
          .filter(Boolean)
      )
    );
  }, [railsData, formData.railFilterModel, formData.railFilterType, getFieldValue]);

  // Reset type and country if they don't match the selected model
  useEffect(() => {
    if (!formData.railFilterModel) {
      // If model is cleared, clear type and country
      if (formData.railFilterType || formData.railFilterCountry) {
        updateFormData({ railFilterType: "", railFilterCountry: "" });
      }
      return;
    }

    const updates = {};
    
    // Check if selected type exists for the selected model
    const currentAvailableTypes = formData.railFilterModel
      ? Array.from(
          new Set(
            railsData
              .filter((rail) => {
                const railData = rail.data || rail;
                const railModel = getFieldValue(railData, "مدل", "model")?.toString().trim();
                return railModel === formData.railFilterModel;
              })
              .map((r) => getFieldValue(r.data, "نوع", "type"))
              .filter(Boolean)
          )
        )
      : [];
    
    if (formData.railFilterType && !currentAvailableTypes.includes(formData.railFilterType)) {
      updates.railFilterType = "";
      console.log(`⚠️ Type "${formData.railFilterType}" does not exist for model "${formData.railFilterModel}", clearing type.`);
    }
    
    // Check if selected country exists for the selected model and type
    const currentAvailableCountries = formData.railFilterModel
      ? Array.from(
          new Set(
            railsData
              .filter((rail) => {
                const railData = rail.data || rail;
                const railModel = getFieldValue(railData, "مدل", "model")?.toString().trim();
                const railType = getFieldValue(railData, "نوع", "type")?.toString().trim();
                const modelMatch = railModel === formData.railFilterModel;
                const typeMatch = !formData.railFilterType || railType === formData.railFilterType;
                return modelMatch && typeMatch;
              })
              .flatMap((r) => {
                const country = getFieldValue(r.data, "کشور", "کشورها", "countries", "country");
                return country ? [country] : [];
              })
              .filter(Boolean)
          )
        )
      : [];
    
    if (formData.railFilterCountry && !currentAvailableCountries.includes(formData.railFilterCountry)) {
      updates.railFilterCountry = "";
      console.log(`⚠️ Country "${formData.railFilterCountry}" does not exist for model "${formData.railFilterModel}" and type "${formData.railFilterType || 'all'}", clearing country.`);
    }

    if (Object.keys(updates).length > 0) {
      updateFormData(updates);
    }
  }, [formData.railFilterModel, formData.railFilterType, formData.railFilterCountry, railsData, getFieldValue, updateFormData]);

  // Filter rails based on filter settings
  const filteredRails = useMemo(() => {
    if (!railFilterEnabled) return railsData;
    return filterRails(
      railsData,
      formData.railFilterModel,
      formData.railFilterType,
      formData.railFilterCountry
    );
  }, [railsData, railFilterEnabled, formData.railFilterModel, formData.railFilterType, formData.railFilterCountry, filterRails]);

  // Filter rails for second rail based on filter settings
  const filteredRailsSecond = useMemo(() => {
    if (!railSecondFilterEnabled) return railsData;
    return filterRails(
      railsData,
      formData.railSecondFilterModel || "",
      formData.railSecondFilterType || "",
      formData.railSecondFilterCountry || ""
    );
  }, [railsData, railSecondFilterEnabled, formData.railSecondFilterModel, formData.railSecondFilterType, formData.railSecondFilterCountry, filterRails]);

  // Get available types for second rail based on selected model
  const availableTypesSecond = useMemo(() => {
    if (!formData.railSecondFilterModel) {
      // If no model selected, return all types
      return Array.from(
        new Set(
          railsData
            .map((r) => getFieldValue(r.data, "نوع", "type"))
            .filter(Boolean)
        )
      );
    }
    // Filter types that exist for the selected model
    return Array.from(
      new Set(
        railsData
          .filter((rail) => {
            const railData = rail.data || rail;
            const railModel = getFieldValue(railData, "مدل", "model")?.toString().trim();
            return railModel === formData.railSecondFilterModel;
          })
          .map((r) => getFieldValue(r.data, "نوع", "type"))
          .filter(Boolean)
      )
    );
  }, [railsData, formData.railSecondFilterModel, getFieldValue]);

  // Get available countries for second rail based on selected model and type
  const availableCountriesSecond = useMemo(() => {
    if (!formData.railSecondFilterModel) {
      // If no model selected, return all countries
      return Array.from(
        new Set(
          railsData
            .flatMap((r) => {
              const country = getFieldValue(r.data, "کشور", "کشورها", "countries", "country");
              return country ? [country] : [];
            })
            .filter(Boolean)
        )
      );
    }
    // Filter countries that exist for the selected model and type
    return Array.from(
      new Set(
        railsData
          .filter((rail) => {
            const railData = rail.data || rail;
            const railModel = getFieldValue(railData, "مدل", "model")?.toString().trim();
            const railType = getFieldValue(railData, "نوع", "type")?.toString().trim();
            const modelMatch = railModel === formData.railSecondFilterModel;
            const typeMatch = !formData.railSecondFilterType || railType === formData.railSecondFilterType;
            return modelMatch && typeMatch;
          })
          .flatMap((r) => {
            const country = getFieldValue(r.data, "کشور", "کشورها", "countries", "country");
            return country ? [country] : [];
          })
          .filter(Boolean)
      )
    );
  }, [railsData, formData.railSecondFilterModel, formData.railSecondFilterType, getFieldValue]);

  // حذف ریل‌های تکراری بر اساس ID
  useEffect(() => {
    if (selectedRails.length <= 1) return;
    
    const uniqueRails = [];
    const seenIds = new Set();
    
    selectedRails.forEach((rail) => {
      const railId = rail.id;
      if (railId && !seenIds.has(railId)) {
        seenIds.add(railId);
        uniqueRails.push(rail);
      } else if (!railId) {
        // اگر ID نداشته باشد، بر اساس description بررسی کن
        const description = rail.description || "";
        if (!uniqueRails.some((r) => r.description === description)) {
          uniqueRails.push(rail);
        }
      }
    });
    
    if (uniqueRails.length !== selectedRails.length) {
      console.log("⚠️ حذف ریل‌های تکراری:", {
        before: selectedRails.length,
        after: uniqueRails.length,
      });
      setSelectedRails(uniqueRails);
    }
  }, [selectedRails]);

  // به‌روزرسانی فیلترها بر اساس ریل انتخاب شده (فقط اگر فیلترها به صورت دستی تغییر نکرده باشند)
  useEffect(() => {
    if (selectedRails.length > 0 && railFilterEnabled && !filtersManuallyChanged) {
      const firstRail = selectedRails[0];
      const updates = {};
      
      // به‌روزرسانی فیلترها فقط اگر با ریل انتخاب شده متفاوت باشند
      if (formData.railFilterModel !== firstRail.model) {
        updates.railFilterModel = firstRail.model;
      }
      if (formData.railFilterType !== firstRail.type) {
        updates.railFilterType = firstRail.type;
      }
      if (formData.railFilterCountry !== firstRail.country) {
        updates.railFilterCountry = firstRail.country;
      }
      
      if (Object.keys(updates).length > 0) {
        console.log("🔄 به‌روزرسانی فیلترها بر اساس ریل انتخاب شده:", updates);
        updateFormData(updates);
      }
    }
    // فقط زمانی اجرا می‌شود که selectedRails یا railFilterEnabled یا filtersManuallyChanged تغییر کند
    // فیلترها را از dependencies حذف کردیم تا با تغییر دستی فیلترها، این effect دوباره اجرا نشود
  }, [selectedRails, railFilterEnabled, filtersManuallyChanged, updateFormData]);

  // به‌روزرسانی فیلترهای ریل دوم بر اساس ریل دوم انتخاب شده (فقط اگر فیلترها به صورت دستی تغییر نکرده باشند)
  useEffect(() => {
    if (selectedRails.length > 1 && railSecondFilterEnabled && !filtersSecondManuallyChanged) {
      const secondRail = selectedRails[1];
      const updates = {};
      
      // به‌روزرسانی فیلترهای ریل دوم فقط اگر با ریل انتخاب شده متفاوت باشند
      if (formData.railSecondFilterModel !== secondRail.model) {
        updates.railSecondFilterModel = secondRail.model;
      }
      if (formData.railSecondFilterType !== secondRail.type) {
        updates.railSecondFilterType = secondRail.type;
      }
      if (formData.railSecondFilterCountry !== secondRail.country) {
        updates.railSecondFilterCountry = secondRail.country;
      }
      
      if (Object.keys(updates).length > 0) {
        console.log("🔄 به‌روزرسانی فیلترهای ریل دوم بر اساس ریل انتخاب شده:", updates);
        updateFormData(updates);
      }
    }
  }, [selectedRails, railSecondFilterEnabled, filtersSecondManuallyChanged, updateFormData]);

  // Reset type and country for second rail if they don't match the selected model
  useEffect(() => {
    if (!formData.railSecondFilterModel) {
      // If model is cleared, clear type and country
      if (formData.railSecondFilterType || formData.railSecondFilterCountry) {
        updateFormData({ railSecondFilterType: "", railSecondFilterCountry: "" });
      }
      return;
    }

    const updates = {};
    
    // Check if selected type exists for the selected model
    const currentAvailableTypes = formData.railSecondFilterModel
      ? Array.from(
          new Set(
            railsData
              .filter((rail) => {
                const railData = rail.data || rail;
                const railModel = getFieldValue(railData, "مدل", "model")?.toString().trim();
                return railModel === formData.railSecondFilterModel;
              })
              .map((r) => getFieldValue(r.data, "نوع", "type"))
              .filter(Boolean)
          )
        )
      : [];
    
    if (formData.railSecondFilterType && !currentAvailableTypes.includes(formData.railSecondFilterType)) {
      updates.railSecondFilterType = "";
      console.log(`⚠️ Type "${formData.railSecondFilterType}" does not exist for model "${formData.railSecondFilterModel}", clearing type.`);
    }
    
    // Check if selected country exists for the selected model and type
    const currentAvailableCountries = formData.railSecondFilterModel
      ? Array.from(
          new Set(
            railsData
              .filter((rail) => {
                const railData = rail.data || rail;
                const railModel = getFieldValue(railData, "مدل", "model")?.toString().trim();
                const railType = getFieldValue(railData, "نوع", "type")?.toString().trim();
                const modelMatch = railModel === formData.railSecondFilterModel;
                const typeMatch = !formData.railSecondFilterType || railType === formData.railSecondFilterType;
                return modelMatch && typeMatch;
              })
              .flatMap((r) => {
                const country = getFieldValue(r.data, "کشور", "کشورها", "countries", "country");
                return country ? [country] : [];
              })
              .filter(Boolean)
          )
        )
      : [];
    
    if (formData.railSecondFilterCountry && !currentAvailableCountries.includes(formData.railSecondFilterCountry)) {
      updates.railSecondFilterCountry = "";
      console.log(`⚠️ Country "${formData.railSecondFilterCountry}" does not exist for model "${formData.railSecondFilterModel}" and type "${formData.railSecondFilterType || 'all'}", clearing country.`);
    }

    if (Object.keys(updates).length > 0) {
      updateFormData(updates);
    }
  }, [formData.railSecondFilterModel, formData.railSecondFilterType, formData.railSecondFilterCountry, railsData, getFieldValue, updateFormData]);

  // انتخاب خودکار ریل وقتی فیلترها تغییر می‌کند و فقط یک ریل باقی می‌ماند
  useEffect(() => {
    // فقط اگر فیلتر فعال باشد و یک ریل فیلتر شده باشد
    if (!railFilterEnabled || filteredRails.length !== 1) {
      lastAutoSelectedRailId.current = null; // Reset when filter is disabled or multiple rails
      return;
    }
    
    const rail = filteredRails[0];
    if (!rail || !rail.id) return;
    
    // بررسی اینکه آیا این ریل قبلاً به‌صورت خودکار انتخاب شده است
    if (lastAutoSelectedRailId.current === rail.id) return;
    
    // بررسی اینکه آیا ریل انتخاب شده با ریل فیلتر شده یکسان است (بر اساس ID)
    const isSameRail = selectedRails.length === 1 && selectedRails[0].id === rail.id;
    
    // اگر ریل یکسان است، نیازی به به‌روزرسانی نیست
    if (isSameRail) {
      lastAutoSelectedRailId.current = rail.id;
      return;
    }
    
    // انتخاب خودکار ریل
    const description = getRailDescription(rail);
    const pitDepth = parseFloat(formData.pitDepth) || 0;
    const calculatedQuantity = pitDepth > 0 ? Math.ceil(pitDepth / 2.5) : 0;
    
    const newRail = {
      id: rail.id,
      rowData: rail,
      description: description,
      model: getFieldValue(rail.data, "مدل", "model") || "",
      type: getFieldValue(rail.data, "نوع", "type") || "",
      country: getFieldValue(rail.data, "کشور", "کشورها", "countries", "country") || "",
      price: parseFloat(
        (getFieldValue(rail.data, "قیمت (ریال)", "قیمت", "price") || "0")
          .toString()
          .replace(/[,،]/g, "")
      ) || 0,
      unit: getFieldValue(rail.data, "واحد", "unit") || "جفت",
      quantity: calculatedQuantity,
    };
    
    // ذخیره ID ریل انتخاب شده برای جلوگیری از حلقه بی‌نهایت
    lastAutoSelectedRailId.current = rail.id;
    
    // جایگزین کردن ریل انتخاب شده
    setSelectedRails([newRail]);
    setFiltersManuallyChanged(false);
    // Reset manual flags
    setRailQuantityManualFlags(new Set());
    setIsRailQuantityManual(false);
    
    // به‌روزرسانی formData
    const totalPrice = (calculatedQuantity || newRail.quantity || 0) * (newRail.price || 0);
    updateFormData({ 
      railType: newRail.model,
      railVariant: newRail.type,
      railCountry: newRail.country,
      railFilterModel: newRail.model,
      railFilterType: newRail.type,
      railFilterCountry: newRail.country,
      railPrice: newRail.price || 0,
      railQuantity: calculatedQuantity || newRail.quantity || 0,
      railTotalPrice: totalPrice,
    });
    
    console.log("✅ ریل به‌صورت خودکار انتخاب شد:", {
      rail: newRail,
      filteredCount: filteredRails.length,
    });
  }, [filteredRails, railFilterEnabled, selectedRails, formData.pitDepth, getFieldValue, getRailDescription, updateFormData]);

  // محاسبه تعداد ریل برای ریل‌های انتخاب شده بر اساس pitDepth
  useEffect(() => {
    if (selectedRails.length === 0) return;

    const pitDepth = parseFloat(formData.pitDepth) || 0;
    if (pitDepth <= 0) return;

    // فرمول: ROUNDUP(pitDepth / 2.5)
    const calculatedQuantity = Math.ceil(pitDepth / 2.5);
    
    // بررسی اینکه آیا نیاز به به‌روزرسانی است
    const updatedRails = selectedRails.map((rail, index) => {
      // اگر کاربر دستی تغییر نداده باشد، مقدار محاسبه شده را اعمال کن
      if (!railQuantityManualFlags.has(index)) {
        // اگر quantity صفر یا null است یا با مقدار محاسبه شده متفاوت است
        if (rail.quantity === 0 || rail.quantity === null || rail.quantity === undefined ||
            Math.abs(rail.quantity - calculatedQuantity) > 0.1) {
          return { ...rail, quantity: calculatedQuantity };
        }
      }
      return rail;
    });
    
    // بررسی اینکه آیا تغییری رخ داده است
    const hasChanged = updatedRails.some((rail, index) => {
      const originalRail = selectedRails[index];
      return rail.quantity !== originalRail.quantity;
    });

    if (hasChanged) {
      setSelectedRails(updatedRails);
      
      // به‌روزرسانی formData برای ریل اول
      if (updatedRails.length > 0 && updatedRails[0].quantity > 0) {
        const totalPrice = updatedRails[0].quantity * (updatedRails[0].price || 0);
        updateFormData({ 
          railQuantity: updatedRails[0].quantity,
          railTotalPrice: totalPrice,
        });
      }
      
      // به‌روزرسانی formData برای ریل دوم
      if (updatedRails.length > 1 && updatedRails[1].quantity > 0) {
        const totalPrice = updatedRails[1].quantity * (updatedRails[1].price || 0);
        updateFormData({ 
          railSecondQuantity: updatedRails[1].quantity,
          railSecondTotalPrice: totalPrice,
        });
      }
      
      console.log('✅ محاسبه تعداد ریل بر اساس pitDepth:', {
        pitDepth,
        calculatedQuantity,
        updatedRails: updatedRails.map((r, i) => ({ 
          id: r.id, 
          quantity: r.quantity,
          manual: railQuantityManualFlags.has(i)
        }))
      });
    }
  }, [formData.pitDepth, selectedRails.length, railQuantityManualFlags, updateFormData]);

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
                  value: String(formData.cabinDoorsCount || ""),
                  label: formData.cabinDoorsCount
                    ? String(formData.cabinDoorsCount)
                    : "انتخاب نشده",
                },
              ]}
              value={String(formData.cabinDoorsCount || "")}
              disabled
            />
          </ProfessionalFormGroup>

          <ProfessionalFormGroup label="تعداد درب طبقات">
            <ProfessionalSelect
              options={[
                {
                  value: String(formData.floorDoorsCount || ""),
                  label: formData.floorDoorsCount
                    ? String(formData.floorDoorsCount)
                    : "انتخاب نشده",
                },
              ]}
              value={String(formData.floorDoorsCount || "")}
              disabled
            />
          </ProfessionalFormGroup>
        </div>

      </ProfessionalCard>

      {/* مشخصات ریل */}
      <ProfessionalCard
        title="ریل"
        icon={<Icon name="settings" size="large" />}
        elevation={2}
        style={{ marginTop: "2rem" }}
      >
        {/* چک باکس فیلتر */}
        <div style={{ marginBottom: "1rem", display: "flex", alignItems: "center", gap: "8px" }}>
          <input
            type="checkbox"
            checked={railFilterEnabled}
            onChange={(e) => setRailFilterEnabled(e.target.checked)}
            style={{
              width: "20px",
              height: "20px",
              cursor: "pointer",
              accentColor: "#667eea",
            }}
          />
          <span style={{ fontSize: "0.95rem", fontWeight: 500 }}>فیلتر</span>
        </div>

        {/* فیلدهای فیلتر */}
        {railFilterEnabled && (
          <div
            style={{
              display: "grid",
              gap: "1rem",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              marginBottom: "1rem",
              position: "relative",
              zIndex: 10,
              overflow: "visible",
            }}
          >
            {/* مدل */}
            <ProfessionalFormGroup label="مدل">
              <ProfessionalSelect
                options={[
                  { value: "", label: "همه" },
                  ...availableModels.map((model) => ({ value: model, label: model })),
                ]}
                value={formData.railFilterModel || ""}
                onChange={(value) => {
                  console.log("🔵 مدل تغییر کرد:", value);
                  setFiltersManuallyChanged(true); // Mark filters as manually changed
                  const updates = { railFilterModel: value };
                  
                  // If model is changed, check if type and country are still valid
                  if (value) {
                    // Get valid types for the new model
                    const validTypes = Array.from(
                      new Set(
                        railsData
                          .filter((rail) => {
                            const railData = rail.data || rail;
                            const railModel = getFieldValue(railData, "مدل", "model")?.toString().trim();
                            return railModel === value;
                          })
                          .map((r) => getFieldValue(r.data, "نوع", "type"))
                          .filter(Boolean)
                      )
                    );
                    
                    // Clear type if it doesn't exist for the new model
                    if (formData.railFilterType && !validTypes.includes(formData.railFilterType)) {
                      updates.railFilterType = "";
                    }
                    
                    // Get valid countries for the new model and type (if type is still valid)
                    const currentType = updates.railFilterType !== undefined ? updates.railFilterType : formData.railFilterType;
                    const validCountries = Array.from(
                      new Set(
                        railsData
                          .filter((rail) => {
                            const railData = rail.data || rail;
                            const railModel = getFieldValue(railData, "مدل", "model")?.toString().trim();
                            const railType = getFieldValue(railData, "نوع", "type")?.toString().trim();
                            const modelMatch = railModel === value;
                            const typeMatch = !currentType || railType === currentType;
                            return modelMatch && typeMatch;
                          })
                          .flatMap((r) => {
                            const country = getFieldValue(r.data, "کشور", "کشورها", "countries", "country");
                            return country ? [country] : [];
                          })
                          .filter(Boolean)
                      )
                    );
                    
                    // Clear country if it doesn't exist for the new model and type
                    if (formData.railFilterCountry && !validCountries.includes(formData.railFilterCountry)) {
                      updates.railFilterCountry = "";
                    }
                  } else {
                    // If model is cleared, clear type and country
                    updates.railFilterType = "";
                    updates.railFilterCountry = "";
                    // Set default based on capacity if not set
                    if (formData.capacity) {
                      const defaultModel = getDefaultRailModel(formData.capacity);
                      updates.railFilterModel = defaultModel;
                    }
                  }
                  
                  updateFormData(updates);
                }}
              />
            </ProfessionalFormGroup>

            {/* نوع */}
            <ProfessionalFormGroup label="نوع">
              <ProfessionalSelect
                options={[
                  { value: "", label: "همه" },
                  ...availableTypes.map((type) => ({ value: type, label: type })),
                ]}
                value={formData.railFilterType || ""}
                onChange={(value) => {
                  console.log("🔵 نوع تغییر کرد:", value);
                  setFiltersManuallyChanged(true); // Mark filters as manually changed
                  const updates = { railFilterType: value };
                  
                  // If type is changed, check if country is still valid
                  if (value) {
                    // Get valid countries for the current model and new type
                    const currentModel = formData.railFilterModel;
                    const validCountries = Array.from(
                      new Set(
                        railsData
                          .filter((rail) => {
                            const railData = rail.data || rail;
                            const railModel = getFieldValue(railData, "مدل", "model")?.toString().trim();
                            const railType = getFieldValue(railData, "نوع", "type")?.toString().trim();
                            const modelMatch = !currentModel || railModel === currentModel;
                            const typeMatch = railType === value;
                            return modelMatch && typeMatch;
                          })
                          .flatMap((r) => {
                            const country = getFieldValue(r.data, "کشور", "کشورها", "countries", "country");
                            return country ? [country] : [];
                          })
                          .filter(Boolean)
                      )
                    );
                    
                    // Clear country if it doesn't exist for the new type
                    if (formData.railFilterCountry && !validCountries.includes(formData.railFilterCountry)) {
                      updates.railFilterCountry = "";
                    }
                  } else {
                    // If type is cleared, clear country
                    updates.railFilterCountry = "";
                  }
                  
                  updateFormData(updates);
                }}
              />
            </ProfessionalFormGroup>

            {/* کشور */}
            <ProfessionalFormGroup label="کشور">
              <ProfessionalSelect
                options={[
                  { value: "", label: "همه" },
                  ...availableCountries.map((country) => ({ value: country, label: country })),
                ]}
                value={formData.railFilterCountry || ""}
                onChange={(value) => {
                  console.log("🔵 کشور تغییر کرد:", value);
                  setFiltersManuallyChanged(true); // Mark filters as manually changed
                  updateFormData({ railFilterCountry: value });
                }}
              />
            </ProfessionalFormGroup>
          </div>
        )}

        {/* منوی کرکره‌ای انتخاب ریل */}
        <DropdownContainer>
          <DropdownButton onClick={() => setRailDropdownOpen(!railDropdownOpen)}>
            <span>
              {selectedRails.length > 0
                ? selectedRails.length === 1 
                  ? selectedRails[0].description
                  : selectedRails.length === 2
                  ? `ریل اول: ${selectedRails[0].description} | ریل دوم: ${selectedRails[1]?.description || 'انتخاب نشده'}`
                  : `${selectedRails.length} ریل انتخاب شده`
                : "انتخاب ریل از لیست..."}
            </span>
            <Icon name={railDropdownOpen ? "chevronUp" : "chevronDown"} size="small" />
          </DropdownButton>
          <DropdownMenu $isOpen={railDropdownOpen}>
            {(railFilterEnabled ? filteredRails : railsData).map((rail) => {
              const description = getRailDescription(rail);
              return (
                <DropdownItem
                  key={rail.id}
                  onClick={() => {
                    // محاسبه تعداد ریل بر اساس pitDepth
                    const pitDepth = parseFloat(formData.pitDepth) || 0;
                    const calculatedQuantity = pitDepth > 0 ? Math.ceil(pitDepth / 2.5) : 0;
                    
                    const newRail = {
                      id: rail.id,
                      rowData: rail,
                      description: description,
                      model: getFieldValue(rail.data, "مدل", "model") || "",
                      type: getFieldValue(rail.data, "نوع", "type") || "",
                      country: getFieldValue(rail.data, "کشور", "کشورها", "countries", "country") || "",
                      price: parseFloat(
                        (getFieldValue(rail.data, "قیمت (ریال)", "قیمت", "price") || "0")
                          .toString()
                          .replace(/[,،]/g, "")
                      ) || 0,
                      unit: getFieldValue(rail.data, "واحد", "unit") || "جفت",
                      quantity: calculatedQuantity,
                    };
                    
                    // منطق انتخاب ریل اول:
                    // - اگر هیچ ریل انتخاب نشده: ریل اول اضافه می‌شود
                    // - اگر یک یا دو ریل انتخاب شده: ریل اول جایگزین می‌شود
                    if (selectedRails.length === 0) {
                      // اضافه کردن ریل اول
                      setSelectedRails([newRail]);
                      setFiltersManuallyChanged(false); // Reset flag when rail is selected from dropdown
                      // Reset manual flags for accessories to allow recalculation
                      setIsBracketManual({ t9: false, t5: false, t16: false });
                      setIsLocmeManual({ t9: false, t5: false, t16: false });
                      // به‌روزرسانی railType و فیلترها برای متعلقات
                      const totalPrice = (calculatedQuantity || newRail.quantity || 0) * (newRail.price || 0);
                      updateFormData({ 
                        railType: newRail.model,
                        railVariant: newRail.type,
                        railCountry: newRail.country,
                        railFilterModel: newRail.model,
                        railFilterType: newRail.type,
                        railFilterCountry: newRail.country,
                        railPrice: newRail.price || 0,
                        railQuantity: calculatedQuantity || newRail.quantity || 0,
                        railTotalPrice: totalPrice,
                      });
                    } else {
                      // جایگزین کردن ریل اول
                      const secondRail = selectedRails.length > 1 ? selectedRails[1] : null;
                      setSelectedRails(secondRail ? [newRail, secondRail] : [newRail]);
                      setFiltersManuallyChanged(false); // Reset flag when rail is selected from dropdown
                      // Reset manual flags for first rail
                      const newFlags = new Set(railQuantityManualFlags);
                      newFlags.delete(0); // Remove first rail flag
                      setRailQuantityManualFlags(newFlags);
                      // Reset manual flags for accessories to allow recalculation
                      setIsBracketManual({ t9: false, t5: false, t16: false });
                      setIsLocmeManual({ t9: false, t5: false, t16: false });
                      // به‌روزرسانی railType و فیلترها برای متعلقات
                      const totalPrice = (calculatedQuantity || newRail.quantity || 0) * (newRail.price || 0);
                      updateFormData({ 
                        railType: newRail.model,
                        railVariant: newRail.type,
                        railCountry: newRail.country,
                        railFilterModel: newRail.model,
                        railFilterType: newRail.type,
                        railFilterCountry: newRail.country,
                        railPrice: newRail.price || 0,
                        railQuantity: calculatedQuantity || newRail.quantity || 0,
                        railTotalPrice: totalPrice,
                      });
                    }
                    
                    // به‌روزرسانی formData برای ریل اول (اگر ریل اول اضافه شد)
                    if (selectedRails.length === 0 && calculatedQuantity > 0) {
                      const totalPrice = calculatedQuantity * (newRail.price || 0);
                      updateFormData({ 
                        railQuantity: calculatedQuantity,
                        railPrice: newRail.price || 0,
                        railTotalPrice: totalPrice,
                      });
                    }
                    setRailDropdownOpen(false);
                  }}
                >
                  {description}
                </DropdownItem>
              );
            })}
          </DropdownMenu>
        </DropdownContainer>

        {/* دکمه انتخاب ریل از فیلتر - فقط زمانی نمایش داده می‌شود که هیچ ریل انتخاب نشده باشد */}
        {railFilterEnabled && filteredRails.length > 0 && selectedRails.length === 0 && (
          <div style={{ marginTop: "1rem", marginBottom: "1rem" }}>
            <AddButton
              onClick={() => {
                // انتخاب اولین ریل از فیلتر شده‌ها
                const rail = filteredRails[0];
                if (!rail) return;

                const description = getRailDescription(rail);
                // محاسبه تعداد ریل بر اساس pitDepth
                const pitDepth = parseFloat(formData.pitDepth) || 0;
                const calculatedQuantity = pitDepth > 0 ? Math.ceil(pitDepth / 2.5) : 0;
                
                const newRail = {
                  id: rail.id,
                  rowData: rail,
                  description: description,
                  model: getFieldValue(rail.data, "مدل", "model") || "",
                  type: getFieldValue(rail.data, "نوع", "type") || "",
                  country: getFieldValue(rail.data, "کشور", "کشورها", "countries", "country") || "",
                  price: parseFloat(
                    (getFieldValue(rail.data, "قیمت (ریال)", "قیمت", "price") || "0")
                      .toString()
                      .replace(/[,،]/g, "")
                  ) || 0,
                  unit: getFieldValue(rail.data, "واحد", "unit") || "جفت",
                  quantity: calculatedQuantity,
                };
                
                // منطق انتخاب ریل اول از فیلتر:
                    // - اگر هیچ ریل انتخاب نشده: ریل اول اضافه می‌شود
                    // - اگر یک یا دو ریل انتخاب شده: ریل اول جایگزین می‌شود
                    if (selectedRails.length === 0) {
                      // اضافه کردن ریل اول
                      setSelectedRails([newRail]);
                      setFiltersManuallyChanged(false); // Reset flag when rail is selected from filter button
                      // Reset manual flags for accessories to allow recalculation
                      setIsBracketManual({ t9: false, t5: false, t16: false });
                      setIsLocmeManual({ t9: false, t5: false, t16: false });
                      // به‌روزرسانی railType و فیلترها برای متعلقات
                      const totalPrice = (calculatedQuantity || newRail.quantity || 0) * (newRail.price || 0);
                      updateFormData({ 
                        railType: newRail.model,
                        railVariant: newRail.type,
                        railCountry: newRail.country,
                        railFilterModel: newRail.model,
                        railFilterType: newRail.type,
                        railFilterCountry: newRail.country,
                        railPrice: newRail.price || 0,
                        railQuantity: calculatedQuantity || newRail.quantity || 0,
                        railTotalPrice: totalPrice,
                      });
                    } else {
                      // جایگزین کردن ریل اول
                      const secondRail = selectedRails.length > 1 ? selectedRails[1] : null;
                      setSelectedRails(secondRail ? [newRail, secondRail] : [newRail]);
                      setFiltersManuallyChanged(false); // Reset flag when rail is selected from filter button
                      // Reset manual flags for first rail
                      const newFlags = new Set(railQuantityManualFlags);
                      newFlags.delete(0); // Remove first rail flag
                      setRailQuantityManualFlags(newFlags);
                      // Reset manual flags for accessories to allow recalculation
                      setIsBracketManual({ t9: false, t5: false, t16: false });
                      setIsLocmeManual({ t9: false, t5: false, t16: false });
                      // به‌روزرسانی railType و فیلترها برای متعلقات
                      const totalPrice = (calculatedQuantity || newRail.quantity || 0) * (newRail.price || 0);
                      updateFormData({ 
                        railType: newRail.model,
                        railVariant: newRail.type,
                        railCountry: newRail.country,
                        railFilterModel: newRail.model,
                        railFilterType: newRail.type,
                        railFilterCountry: newRail.country,
                        railPrice: newRail.price || 0,
                        railQuantity: calculatedQuantity || newRail.quantity || 0,
                        railTotalPrice: totalPrice,
                      });
                    }
                
                console.log("✅ ریل از فیلتر انتخاب شد:", {
                  rail: newRail,
                  filteredCount: filteredRails.length,
                  filters: {
                    model: newRail.model,
                    type: newRail.type,
                    country: newRail.country,
                  },
                });
              }}
              style={{
                width: "100%",
                justifyContent: "center",
                background: filteredRails.length === 1 
                  ? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                  : "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
              }}
            >
              <Icon name="check" size="small" />
              {filteredRails.length === 1 
                ? `انتخاب ریل: ${getRailDescription(filteredRails[0])}`
                : `انتخاب اولین ریل (${filteredRails.length} ریل یافت شد)`}
            </AddButton>
          </div>
        )}

        {/* نمایش ریل‌های انتخاب شده */}
        {selectedRails.map((rail, index) => {
          return (
            <div key={`rail-${index}-${rail.id || rail.description || index}`} style={{ marginBottom: "2rem" }}>
              {/* هدر ریل با پس‌زمینه گرادیان */}
              <div
                style={{
                  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  padding: "1rem 1.5rem",
                  borderRadius: "12px",
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  boxShadow: "0 2px 8px rgba(102, 126, 234, 0.2)",
                  marginBottom: "1rem",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flex: 1 }}>
                  <Icon name="check" size="small" style={{ color: "white" }} />
                  <span style={{ fontWeight: 600, fontSize: "1rem" }}>
                    {rail.description || `ریل ${index + 1}`}
                  </span>
                </div>
                {selectedRails.length > 1 && (
                  <RemoveButton
                    onClick={(e) => {
                      e.stopPropagation();
                      const newRails = selectedRails.filter((_, i) => i !== index);
                      setSelectedRails(newRails);
                      
                      // Clear formData for removed rail
                      if (index === 0) {
                        // If first rail is removed, clear first rail data
                        updateFormData({
                          railType: "",
                          railVariant: "",
                          railCountry: "",
                          railFilterModel: "",
                          railFilterType: "",
                          railFilterCountry: "",
                          railPrice: 0,
                          railQuantity: 0,
                          railTotalPrice: 0,
                        });
                        // If there was a second rail, move it to first
                        if (newRails.length > 0 && newRails[0]) {
                          const movedRail = newRails[0];
                          const totalPrice = (movedRail.quantity || 0) * (movedRail.price || 0);
                          updateFormData({
                            railType: movedRail.model,
                            railVariant: movedRail.type,
                            railCountry: movedRail.country,
                            railFilterModel: movedRail.model,
                            railFilterType: movedRail.type,
                            railFilterCountry: movedRail.country,
                            railPrice: movedRail.price || 0,
                            railQuantity: movedRail.quantity || 0,
                            railTotalPrice: totalPrice,
                            // Clear second rail data
                            railSecondFilterModel: "",
                            railSecondFilterType: "",
                            railSecondFilterCountry: "",
                            railSecondPrice: 0,
                            railSecondQuantity: 0,
                            railSecondTotalPrice: 0,
                          });
                        }
                      } else if (index === 1) {
                        // If second rail is removed, clear second rail data
                        updateFormData({
                          railSecondFilterModel: "",
                          railSecondFilterType: "",
                          railSecondFilterCountry: "",
                          railSecondPrice: 0,
                          railSecondQuantity: 0,
                          railSecondTotalPrice: 0,
                        });
                      }
                      
                      const newSet = new Set(railExpandedIndices);
                      newSet.delete(index);
                      // Adjust indices for remaining items
                      const adjustedSet = new Set();
                      railExpandedIndices.forEach((idx) => {
                        if (idx < index) adjustedSet.add(idx);
                        else if (idx > index) adjustedSet.add(idx - 1);
                      });
                      setRailExpandedIndices(adjustedSet);
                      
                      // Adjust manual flags
                      const adjustedFlags = new Set();
                      railQuantityManualFlags.forEach((idx) => {
                        if (idx < index) adjustedFlags.add(idx);
                        else if (idx > index) adjustedFlags.add(idx - 1);
                      });
                      setRailQuantityManualFlags(adjustedFlags);
                      // Reset manual flags for accessories to allow recalculation after rail removal
                      setIsBracketManual({ t9: false, t5: false, t16: false });
                      setIsLocmeManual({ t9: false, t5: false, t16: false });
                    }}
                    style={{
                      background: "rgba(255, 255, 255, 0.2)",
                      color: "white",
                      border: "1px solid rgba(255, 255, 255, 0.3)",
                    }}
                  >
                    حذف
                  </RemoveButton>
                )}
              </div>
              
              {/* فیلدهای تعداد و قیمت کل */}
              <div
                style={{
                  display: "grid",
                  gap: "1.5rem",
                  gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                  padding: "1.5rem",
                  background: "white",
                  borderRadius: "12px",
                  border: "1px solid #e1e8ed",
                  boxShadow: "0 2px 12px rgba(0, 0, 0, 0.04)",
                }}
              >
                <ProfessionalFormGroup label="تعداد">
                  <ProfessionalNumberInput
                    value={rail.quantity || ""}
                    onChange={(value) => {
                      const updatedRails = [...selectedRails];
                      updatedRails[index].quantity = parseFloat(value) || 0;
                      setSelectedRails(updatedRails);
                      // Update formData for first rail
                      if (index === 0) {
                        const totalPrice = updatedRails[0].quantity * (updatedRails[0].price || 0);
                        updateFormData({ 
                          railQuantity: updatedRails[0].quantity,
                          railTotalPrice: totalPrice,
                        });
                      }
                      // Update formData for second rail
                      if (index === 1 && updatedRails[1]) {
                        const totalPrice = updatedRails[1].quantity * (updatedRails[1].price || 0);
                        updateFormData({ 
                          railSecondQuantity: updatedRails[1].quantity,
                          railSecondTotalPrice: totalPrice,
                        });
                      }
                      // Mark this rail as manual
                      const newFlags = new Set(railQuantityManualFlags);
                      newFlags.add(index);
                      setRailQuantityManualFlags(newFlags);
                      setIsRailQuantityManual(true);
                    }}
                    min={0}
                    placeholder="تعداد"
                  />
                </ProfessionalFormGroup>

                <ProfessionalFormGroup label="قیمت کل (ریال)">
                  <PriceDisplay $highlight>
                    {formatPrice((rail.quantity || 0) * (rail.price || 0))}
                  </PriceDisplay>
                </ProfessionalFormGroup>
              </div>
            </div>
          );
        })}

        {/* دکمه افزودن ریل دوم */}
        {selectedRails.length < 2 && (
          <AddButton
            onClick={() => {
              setRailSecondFilterEnabled(true); // فعال کردن فیلترهای ریل دوم
              setRailSecondDropdownOpen(true); // باز کردن dropdown ریل دوم
            }}
          >
            <Icon name="plus" size="small" />
            افزودن ریل دوم
          </AddButton>
        )}

        {/* فیلترهای ریل دوم */}
        {selectedRails.length === 1 && (
          <div style={{ marginTop: "1.5rem" }}>
            {/* چک باکس فیلتر ریل دوم */}
            <div style={{ marginBottom: "1rem", display: "flex", alignItems: "center", gap: "8px" }}>
              <input
                type="checkbox"
                checked={railSecondFilterEnabled}
                onChange={(e) => setRailSecondFilterEnabled(e.target.checked)}
                style={{
                  width: "20px",
                  height: "20px",
                  cursor: "pointer",
                  accentColor: "#667eea",
                }}
              />
              <span style={{ fontSize: "0.95rem", fontWeight: 500 }}>فیلتر ریل دوم</span>
            </div>

            {/* فیلدهای فیلتر ریل دوم */}
            {railSecondFilterEnabled && (
              <div
                style={{
                  display: "grid",
                  gap: "1rem",
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  marginBottom: "1rem",
                  position: "relative",
                  zIndex: 10,
                  overflow: "visible",
                }}
              >
                {/* مدل ریل دوم */}
                <ProfessionalFormGroup label="مدل">
                  <ProfessionalSelect
                    options={[
                      { value: "", label: "همه" },
                      ...availableModels.map((model) => ({ value: model, label: model })),
                    ]}
                    value={formData.railSecondFilterModel || ""}
                    onChange={(value) => {
                      console.log("🔵 مدل ریل دوم تغییر کرد:", value);
                      setFiltersSecondManuallyChanged(true);
                      const updates = { railSecondFilterModel: value };
                      
                      // If model is changed, check if type and country are still valid
                      if (value) {
                        // Get valid types for the new model
                        const validTypes = Array.from(
                          new Set(
                            railsData
                              .filter((rail) => {
                                const railData = rail.data || rail;
                                const railModel = getFieldValue(railData, "مدل", "model")?.toString().trim();
                                return railModel === value;
                              })
                              .map((r) => getFieldValue(r.data, "نوع", "type"))
                              .filter(Boolean)
                          )
                        );
                        
                        // Clear type if it doesn't exist for the new model
                        if (formData.railSecondFilterType && !validTypes.includes(formData.railSecondFilterType)) {
                          updates.railSecondFilterType = "";
                        }
                        
                        // Get valid countries for the new model and type (if type is still valid)
                        const currentType = updates.railSecondFilterType !== undefined ? updates.railSecondFilterType : formData.railSecondFilterType;
                        const validCountries = Array.from(
                          new Set(
                            railsData
                              .filter((rail) => {
                                const railData = rail.data || rail;
                                const railModel = getFieldValue(railData, "مدل", "model")?.toString().trim();
                                const railType = getFieldValue(railData, "نوع", "type")?.toString().trim();
                                const modelMatch = railModel === value;
                                const typeMatch = !currentType || railType === currentType;
                                return modelMatch && typeMatch;
                              })
                              .flatMap((r) => {
                                const country = getFieldValue(r.data, "کشور", "کشورها", "countries", "country");
                                return country ? [country] : [];
                              })
                              .filter(Boolean)
                          )
                        );
                        
                        // Clear country if it doesn't exist for the new model and type
                        if (formData.railSecondFilterCountry && !validCountries.includes(formData.railSecondFilterCountry)) {
                          updates.railSecondFilterCountry = "";
                        }
                      } else {
                        // If model is cleared, clear type and country
                        updates.railSecondFilterType = "";
                        updates.railSecondFilterCountry = "";
                      }
                      
                      updateFormData(updates);
                    }}
                  />
                </ProfessionalFormGroup>

                {/* نوع ریل دوم */}
                <ProfessionalFormGroup label="نوع">
                  <ProfessionalSelect
                    options={[
                      { value: "", label: "همه" },
                      ...availableTypesSecond.map((type) => ({ value: type, label: type })),
                    ]}
                    value={formData.railSecondFilterType || ""}
                    onChange={(value) => {
                      console.log("🔵 نوع ریل دوم تغییر کرد:", value);
                      setFiltersSecondManuallyChanged(true);
                      const updates = { railSecondFilterType: value };
                      
                      // Clear country if it doesn't match the new type
                      if (value && formData.railSecondFilterCountry && formData.railSecondFilterModel) {
                        // Check if country exists for the new type
                        const validCountries = Array.from(
                          new Set(
                            railsData
                              .filter((rail) => {
                                const railData = rail.data || rail;
                                const railModel = getFieldValue(railData, "مدل", "model")?.toString().trim();
                                const railType = getFieldValue(railData, "نوع", "type")?.toString().trim();
                                return railModel === formData.railSecondFilterModel && railType === value;
                              })
                              .flatMap((r) => {
                                const country = getFieldValue(r.data, "کشور", "کشورها", "countries", "country");
                                return country ? [country] : [];
                              })
                              .filter(Boolean)
                          )
                        );
                        if (!validCountries.includes(formData.railSecondFilterCountry)) {
                          updates.railSecondFilterCountry = "";
                        }
                      } else if (!value) {
                        // If type is cleared, clear country too
                        updates.railSecondFilterCountry = "";
                      }
                      
                      updateFormData(updates);
                    }}
                  />
                </ProfessionalFormGroup>

                {/* کشور ریل دوم */}
                <ProfessionalFormGroup label="کشور">
                  <ProfessionalSelect
                    options={[
                      { value: "", label: "همه" },
                      ...availableCountriesSecond.map((country) => ({ value: country, label: country })),
                    ]}
                    value={formData.railSecondFilterCountry || ""}
                    onChange={(value) => {
                      console.log("🔵 کشور ریل دوم تغییر کرد:", value);
                      setFiltersSecondManuallyChanged(true);
                      updateFormData({ railSecondFilterCountry: value });
                    }}
                  />
                </ProfessionalFormGroup>
              </div>
            )}

            {/* منوی کرکره‌ای انتخاب ریل دوم */}
            <DropdownContainer style={{ marginTop: "1rem" }}>
              <DropdownButton onClick={() => setRailSecondDropdownOpen(!railSecondDropdownOpen)}>
                <span>انتخاب ریل دوم از لیست...</span>
                <Icon name={railSecondDropdownOpen ? "chevronUp" : "chevronDown"} size="small" />
              </DropdownButton>
              <DropdownMenu $isOpen={railSecondDropdownOpen}>
                {(railSecondFilterEnabled ? filteredRailsSecond : railsData).map((rail) => {
                const description = getRailDescription(rail);
                return (
                  <DropdownItem
                    key={rail.id}
                    onClick={() => {
                      // محاسبه تعداد ریل بر اساس pitDepth
                      const pitDepth = parseFloat(formData.pitDepth) || 0;
                      const calculatedQuantity = pitDepth > 0 ? Math.ceil(pitDepth / 2.5) : 0;
                      
                      const newRail = {
                        id: rail.id,
                        rowData: rail,
                        description: description,
                        model: getFieldValue(rail.data, "مدل", "model") || "",
                        type: getFieldValue(rail.data, "نوع", "type") || "",
                        country: getFieldValue(rail.data, "کشور", "کشورها", "countries", "country") || "",
                        price: parseFloat(
                          (getFieldValue(rail.data, "قیمت (ریال)", "قیمت", "price") || "0")
                            .toString()
                            .replace(/[,،]/g, "")
                        ) || 0,
                        unit: getFieldValue(rail.data, "واحد", "unit") || "جفت",
                        quantity: calculatedQuantity,
                      };
                      
                      // استفاده از functional update برای اطمینان از استفاده از آخرین state
                      setSelectedRails((prevRails) => {
                        // بررسی اینکه آیا ریل انتخاب شده همان ریل اول است
                        if (prevRails.length === 0) {
                          return [newRail];
                        }
                        
                        const isSameAsFirst = prevRails[0].id === newRail.id;
                        
                        if (isSameAsFirst) {
                          // اگر همان ریل اول است، فقط dropdown را ببند
                          setRailSecondDropdownOpen(false);
                          return prevRails;
                        }
                        
                        // اضافه کردن ریل دوم
                        const updatedRails = [prevRails[0], newRail];
                        console.log("✅ ریل دوم اضافه شد:", {
                          firstRail: prevRails[0],
                          secondRail: newRail,
                          allRails: updatedRails,
                        });
                        return updatedRails;
                      });
                      
                      setRailSecondDropdownOpen(false);
                      setFiltersSecondManuallyChanged(false); // Reset flag when rail is selected
                      // Don't mark as manual - let the useEffect calculate quantity automatically
                      // Reset manual flags for second rail - remove index 1 if exists
                      const newFlags = new Set(railQuantityManualFlags);
                      newFlags.delete(1); // Don't mark as manual, let it be calculated
                      setRailQuantityManualFlags(newFlags);
                      // Reset manual flags for accessories to allow recalculation
                      setIsBracketManual({ t9: false, t5: false, t16: false });
                      setIsLocmeManual({ t9: false, t5: false, t16: false });
                      
                      // به‌روزرسانی فیلترهای ریل دوم بر اساس ریل انتخاب شده
                      const secondRailTotalPrice = (calculatedQuantity || newRail.quantity || 0) * (newRail.price || 0);
                      updateFormData({ 
                        railSecondFilterModel: newRail.model,
                        railSecondFilterType: newRail.type,
                        railSecondFilterCountry: newRail.country,
                        railSecondPrice: newRail.price || 0,
                        railSecondQuantity: calculatedQuantity || newRail.quantity || 0,
                        railSecondTotalPrice: secondRailTotalPrice,
                        railSecondUnit: newRail.unit || "جفت",
                      });
                    }}
                  >
                    {description}
                  </DropdownItem>
                );
              })}
            </DropdownMenu>
          </DropdownContainer>
          </div>
        )}
      </ProfessionalCard>

      {/* متعلقات */}
      {selectedRails.length > 0 && (
      <ProfessionalCard
        title="متعلقات"
        icon={<Icon name="settings" size="large" />}
        elevation={2}
        style={{ marginTop: "2rem" }}
      >
        {/* تعیین انواع ریل‌های انتخاب شده */}
        <>
          {/* T5T9 */}
          {railTypesForAccessories.hasT5T9 && (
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
                <PriceDisplay $highlight>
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
                <PriceDisplay $highlight>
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
                <PriceDisplay $highlight>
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
                <PriceDisplay $highlight>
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
                <PriceDisplay $highlight>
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
                <PriceDisplay $highlight>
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
                <PriceDisplay $highlight>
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
                <PriceDisplay $highlight>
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
                <PriceDisplay $highlight>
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
          {railTypesForAccessories.hasT5T16 && (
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
                <PriceDisplay $highlight>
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
                <PriceDisplay $highlight>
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
                <PriceDisplay $highlight>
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
                <PriceDisplay $highlight>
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
                <PriceDisplay $highlight>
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
                <PriceDisplay $highlight>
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
                <PriceDisplay $highlight>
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
                <PriceDisplay $highlight>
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
                <PriceDisplay $highlight>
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
          {railTypesForAccessories.hasT9T16 && (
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
                <PriceDisplay $highlight>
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
                <PriceDisplay $highlight>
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
                <PriceDisplay $highlight>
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
                <PriceDisplay $highlight>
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
                <PriceDisplay $highlight>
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
                <PriceDisplay $highlight>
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
                <PriceDisplay $highlight>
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
        </>
      </ProfessionalCard>
      )}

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

            {/* چک باکس فیلتر */}
            <div style={{ marginBottom: "1rem", display: "flex", alignItems: "center", gap: "8px" }}>
              <input
                type="checkbox"
                checked={floorDoorFilterEnabled}
                onChange={(e) => setFloorDoorFilterEnabled(e.target.checked)}
                style={{
                  width: "20px",
                  height: "20px",
                  cursor: "pointer",
                  accentColor: "#667eea",
                }}
              />
              <span style={{ fontSize: "0.95rem", fontWeight: 500 }}>فیلتر درب</span>
            </div>

            {/* فیلترها */}
            {floorDoorFilterEnabled && (
              <>
                <SectionTitle>فیلتر</SectionTitle>
            <div
              style={{
                display: "grid",
                gap: "1rem",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                marginTop: "1rem",
                marginBottom: "1rem",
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
                    setSelectedFloorDoorSingle(null);
                    setSelectedFloorSteelCover(null);
                    setDoorSelectedFromFilter(false); // Reset flag when filter is cleared
                  }}
                />
              </ProfessionalFormGroup>

              <ProfessionalFormGroup label="ارتفاع *">
                <ProfessionalSelect
                  options={[
                    { value: "", label: "انتخاب کنید..." },
                    ...(() => {
                      if (!formData.automaticDoorSize) return [];
                      return Array.from(
                        new Set(
                          floorDoorsData
                            .filter((door) => {
                              const doorData = door.data || door;
                              const doorType = getFieldValue(doorData, "نوع درب", "نوع", "type");
                              const size = getFieldValue(doorData, "سایز", "size");
                              if (size) {
                                const sizeStr = size.toString();
                                const numberMatch = sizeStr.match(/\d+/);
                                const extractedSize = numberMatch ? numberMatch[0] : sizeStr;
                                return doorType && (doorType.toString() === "تلسکوپی" || doorType.toString() === "سانترال") && extractedSize === formData.automaticDoorSize;
                              }
                              return false;
                            })
                            .map((door) => {
                              const doorData = door.data || door;
                              return getFieldValue(doorData, "ارتفاع", "height");
                            })
                            .filter(Boolean)
                        )
                      )
                        .sort((a, b) => {
                          const numA = parseInt(a);
                          const numB = parseInt(b);
                          if (!isNaN(numA) && !isNaN(numB)) {
                            return numA - numB;
                          }
                          return String(a).localeCompare(String(b));
                        })
                        .map((height) => ({
                          value: height.toString(),
                          label: height.toString(),
                        }));
                    })(),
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
                    setSelectedFloorDoorSingle(null);
                    setSelectedFloorSteelCover(null);
                    setDoorSelectedFromFilter(false); // Reset flag when filter is cleared
                  }}
                  disabled={!formData.automaticDoorSize}
                />
              </ProfessionalFormGroup>

              <ProfessionalFormGroup label="برند">
                <ProfessionalSelect
                  options={[
                    { value: "", label: "همه" },
                    ...(() => {
                      if (!formData.automaticDoorSize || !formData.automaticDoorHeight) return [];
                      return Array.from(
                        new Set(
                          floorDoorsData
                            .filter((door) => {
                              const doorData = door.data || door;
                              const doorType = getFieldValue(doorData, "نوع درب", "نوع", "type");
                              const size = getFieldValue(doorData, "سایز", "size");
                              const height = getFieldValue(doorData, "ارتفاع", "height");
                              if (size) {
                                const sizeStr = size.toString();
                                const numberMatch = sizeStr.match(/\d+/);
                                const extractedSize = numberMatch ? numberMatch[0] : sizeStr;
                                return doorType && (doorType.toString() === "تلسکوپی" || doorType.toString() === "سانترال") && extractedSize === formData.automaticDoorSize && height && height.toString() === formData.automaticDoorHeight;
                              }
                              return false;
                            })
                            .map((door) => {
                              const doorData = door.data || door;
                              return getFieldValue(doorData, "برند", "brand");
                            })
                            .filter(Boolean)
                        )
                      )
                        .map((brand) => ({
                          value: brand.toString(),
                          label: brand.toString(),
                        }));
                    })(),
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
                    setSelectedFloorDoorSingle(null);
                    setSelectedFloorSteelCover(null);
                    setDoorSelectedFromFilter(false); // Reset flag when filter is cleared
                  }}
                  disabled={!formData.automaticDoorSize || !formData.automaticDoorHeight}
                />
              </ProfessionalFormGroup>

              <ProfessionalFormGroup label="تعداد لت">
                <ProfessionalSelect
                  options={[
                    { value: "", label: "همه" },
                    ...(() => {
                      if (!formData.automaticDoorSize || !formData.automaticDoorHeight) return [];
                      return Array.from(
                        new Set(
                          floorDoorsData
                            .filter((door) => {
                              const doorData = door.data || door;
                              const doorType = getFieldValue(doorData, "نوع درب", "نوع", "type");
                              const size = getFieldValue(doorData, "سایز", "size");
                              const height = getFieldValue(doorData, "ارتفاع", "height");
                              if (size) {
                                const sizeStr = size.toString();
                                const numberMatch = sizeStr.match(/\d+/);
                                const extractedSize = numberMatch ? numberMatch[0] : sizeStr;
                                const sizeMatch = extractedSize === formData.automaticDoorSize;
                                const heightMatch = height && height.toString() === formData.automaticDoorHeight;
                                return doorType && (doorType.toString() === "تلسکوپی" || doorType.toString() === "سانترال") && sizeMatch && heightMatch;
                              }
                              return false;
                            })
                            .map((door) => {
                              const doorData = door.data || door;
                              const leaves = getFieldValue(doorData, "تعداد لت درب", "تعداد لت", "تعداد", "leaves", "count");
                              // Only return non-empty values (exclude "-" or empty)
                              return leaves && leaves.toString().trim() !== "-" && leaves.toString().trim() !== "" ? leaves : null;
                            })
                            .filter(Boolean)
                        )
                      )
                        .map((leaves) => ({
                          value: leaves.toString(),
                          label: leaves.toString(),
                        }));
                    })(),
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
                    setSelectedFloorDoorSingle(null);
                    setSelectedFloorSteelCover(null);
                    setDoorSelectedFromFilter(false); // Reset flag when filter is cleared
                  }}
                  disabled={!formData.automaticDoorSize || !formData.automaticDoorHeight}
                />
              </ProfessionalFormGroup>

              <ProfessionalFormGroup label="جهت بازشو">
                <ProfessionalSelect
                  options={[
                    { value: "", label: "همه" },
                    ...(() => {
                      if (!formData.automaticDoorSize || !formData.automaticDoorHeight) return [];
                      return Array.from(
                        new Set(
                          floorDoorsData
                            .filter((door) => {
                              const doorData = door.data || door;
                              const doorType = getFieldValue(doorData, "نوع درب", "نوع", "type");
                              const size = getFieldValue(doorData, "سایز", "size");
                              const height = getFieldValue(doorData, "ارتفاع", "height");
                              if (size) {
                                const sizeStr = size.toString();
                                const numberMatch = sizeStr.match(/\d+/);
                                const extractedSize = numberMatch ? numberMatch[0] : sizeStr;
                                const sizeMatch = extractedSize === formData.automaticDoorSize;
                                const heightMatch = height && height.toString() === formData.automaticDoorHeight;
                                return doorType && (doorType.toString() === "تلسکوپی" || doorType.toString() === "سانترال") && sizeMatch && heightMatch;
                              }
                              return false;
                            })
                            .map((door) => {
                              const doorData = door.data || door;
                              const direction = getFieldValue(doorData, "جهت بازشو", "جهت", "direction");
                              // Return direction value (including "-" for central doors)
                              return direction && direction.toString().trim() !== "" ? direction : null;
                            })
                            .filter(Boolean)
                        )
                      )
                        .map((direction) => ({
                          value: direction,
                          label: direction,
                        }));
                    })(),
                  ]}
                  value={formData.automaticDoorDirection || ""}
                  onChange={(value) => {
                    updateFormData({ 
                      automaticDoorDirection: value,
                      selectedFloorDoorId: null,
                      selectedAutomaticDoorSteelCoverId: null,
                    });
                    setSelectedFloorDoor(null);
                    setSelectedFloorDoorSingle(null);
                    setSelectedFloorSteelCover(null);
                    setDoorSelectedFromFilter(false); // Reset flag when filter is cleared
                  }}
                  disabled={!formData.automaticDoorSize || !formData.automaticDoorHeight}
                />
              </ProfessionalFormGroup>
            </div>
            </>
            )}

            {/* منوی کرکره‌ای انتخاب درب */}
            <DropdownContainer style={{ marginTop: "1rem", marginBottom: "1rem" }}>
              <DropdownButton onClick={() => setFloorDoorDropdownOpen(!floorDoorDropdownOpen)}>
                <span>
                  {selectedFloorDoorSingle
                    ? selectedFloorDoorSingle.description
                    : "انتخاب درب از لیست..."}
                </span>
                <Icon name={floorDoorDropdownOpen ? "chevronUp" : "chevronDown"} size="small" />
              </DropdownButton>
              <DropdownMenu $isOpen={floorDoorDropdownOpen}>
                {floorDoorsData
                  .filter((door) => {
                    const doorData = door.data || door;
                    const doorType = getFieldValue(doorData, "نوع درب", "نوع", "type");
                    return doorType && (doorType.toString() === "تلسکوپی" || doorType.toString() === "سانترال");
                  })
                  .map((door) => {
                    const description = getDoorDescription(door);
                    return (
                      <DropdownItem
                        key={door.id}
                        onClick={() => {
                          const doorData = door.data || door;
                          const quantity = formData.floorDoorType === "combined" 
                            ? (formData.automaticDoorCount || 0)
                            : (formData.totalFloorDoors || formData.stops || 0);
                          
                          const newDoor = {
                            id: door.id,
                            rowData: door,
                            description: description,
                            price: parseFloat(
                              (getFieldValue(doorData, "قیمت (ریال)", "قیمت", "price") || "0")
                                .toString()
                                .replace(/[,،]/g, "")
                            ) || 0,
                            quantity: quantity,
                          };
                          
                          setSelectedFloorDoorSingle(newDoor);
                          setSelectedFloorDoor(newDoor.rowData);
                          setDoorSelectedFromFilter(false); // Door selected from dropdown, not from filter
                          
                          // Extract door fields from door data
                          const doorBrand = getFieldValue(doorData, "برند", "brand") || "";
                          const doorLeaves = getFieldValue(doorData, "تعداد لت درب", "تعداد لت", "تعداد", "leaves", "count") || "";
                          const doorDirection = getFieldValue(doorData, "جهت بازشو", "جهت", "direction") || "";
                          const doorSize = getFieldValue(doorData, "سایز", "size");
                          const doorHeight = getFieldValue(doorData, "ارتفاع", "height");
                          
                          // Extract size number if size is a string like "800x2100"
                          let extractedSize = "";
                          if (doorSize) {
                            const sizeStr = doorSize.toString();
                            const numberMatch = sizeStr.match(/\d+/);
                            extractedSize = numberMatch ? numberMatch[0] : sizeStr;
                          }
                          
                          // Update formData with door information (don't clear filters)
                          const totalPrice = quantity * (newDoor.price || 0);
                          updateFormData({
                            automaticDoorPrice: newDoor.price || 0,
                            automaticDoorTotalPrice: totalPrice,
                            selectedFloorDoorId: newDoor.id,
                            automaticDoorBrand: doorBrand || formData.automaticDoorBrand || "",
                            automaticDoorLeaves: doorLeaves || formData.automaticDoorLeaves || "",
                            automaticDoorDirection: doorDirection || formData.automaticDoorDirection || "",
                            automaticDoorSize: extractedSize || formData.automaticDoorSize || "",
                            automaticDoorHeight: doorHeight || formData.automaticDoorHeight || "",
                          });
                          
                          console.log("✅ درب از دراپ‌داون انتخاب شد:", {
                            newDoor: newDoor,
                            quantity: quantity,
                            price: newDoor.price,
                            totalPrice: totalPrice,
                          });
                          
                          setFloorDoorDropdownOpen(false);
                        }}
                      >
                        {description}
                      </DropdownItem>
                    );
                  })}
              </DropdownMenu>
            </DropdownContainer>

            {/* دکمه انتخاب درب از فیلتر */}
            {floorDoorFilterEnabled && filteredAutomaticDoors.length > 0 && !selectedFloorDoorSingle && (
              <div style={{ marginTop: "1rem", marginBottom: "1rem" }}>
                <AddButton
                  onClick={() => {
                    // انتخاب اولین درب از فیلتر شده‌ها
                    const door = filteredAutomaticDoors[0];
                    if (!door) return;

                    const doorData = door.data || door;
                    const description = getDoorDescription(door);
                    const quantity = formData.floorDoorType === "combined" 
                      ? (formData.automaticDoorCount || 0)
                      : (formData.totalFloorDoors || formData.stops || 0);
                    
                    const doorPrice = parseFloat(
                      (getFieldValue(doorData, "قیمت (ریال)", "قیمت", "price") || "0")
                        .toString()
                        .replace(/[,،]/g, "")
                    ) || 0;
                    
                    // Set the door state first (same order as dropdown selection)
                    // Ensure we create a new object reference to trigger React re-render
                    const doorToSet = {
                      id: door.id,
                      rowData: door,
                      description: description,
                      price: doorPrice,
                      quantity: quantity || 0,
                    };
                    
                    setSelectedFloorDoorSingle(doorToSet);
                    setSelectedFloorDoor(door);
                    setDoorSelectedFromFilter(true); // Mark that door was selected from filter
                    
                    // Extract door fields from door data
                    const doorBrand = getFieldValue(doorData, "برند", "brand") || "";
                    const doorLeaves = getFieldValue(doorData, "تعداد لت درب", "تعداد لت", "تعداد", "leaves", "count") || "";
                    const doorDirection = getFieldValue(doorData, "جهت بازشو", "جهت", "direction") || "";
                    const doorSize = getFieldValue(doorData, "سایز", "size");
                    const doorHeight = getFieldValue(doorData, "ارتفاع", "height");
                    
                    // Extract size number if size is a string like "800x2100"
                    let extractedSize = "";
                    if (doorSize) {
                      const sizeStr = doorSize.toString();
                      const numberMatch = sizeStr.match(/\d+/);
                      extractedSize = numberMatch ? numberMatch[0] : sizeStr;
                    }
                    
                    // Then update formData
                    const totalPrice = (quantity || 0) * doorPrice;
                    updateFormData({
                      automaticDoorPrice: doorPrice,
                      automaticDoorTotalPrice: totalPrice,
                      selectedFloorDoorId: doorToSet.id,
                      automaticDoorBrand: doorBrand || formData.automaticDoorBrand || "",
                      automaticDoorLeaves: doorLeaves || formData.automaticDoorLeaves || "",
                      automaticDoorDirection: doorDirection || formData.automaticDoorDirection || "",
                      automaticDoorSize: extractedSize || formData.automaticDoorSize || "",
                      automaticDoorHeight: doorHeight || formData.automaticDoorHeight || "",
                    });
                    
                    console.log("✅ درب از فیلتر انتخاب شد:", {
                      doorToSet: doorToSet,
                      quantity: quantity,
                      price: doorPrice,
                      totalPrice: totalPrice,
                      filteredCount: filteredAutomaticDoors.length,
                      formDataFloorDoorType: formData.floorDoorType,
                      automaticDoorCount: formData.automaticDoorCount,
                      totalFloorDoors: formData.totalFloorDoors,
                      stops: formData.stops,
                    });
                  }}
                  style={{
                    width: "100%",
                    justifyContent: "center",
                    background: filteredAutomaticDoors.length === 1 
                      ? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                      : "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
                  }}
                >
                  <Icon name="check" size="small" />
                  {filteredAutomaticDoors.length === 1 
                    ? `انتخاب درب: ${getDoorDescription(filteredAutomaticDoors[0])}`
                    : `انتخاب درب (${filteredAutomaticDoors.length} درب یافت شد)`}
                </AddButton>
              </div>
            )}

            {/* نمایش درب انتخاب شده */}
            {selectedFloorDoorSingle && (
              <div style={{ marginTop: "1.5rem", marginBottom: "1.5rem" }}>
                {/* هدر درب با پس‌زمینه گرادیان */}
                <div
                  style={{
                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    padding: "1rem 1.5rem",
                    borderRadius: "12px",
                    color: "white",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    boxShadow: "0 2px 8px rgba(102, 126, 234, 0.2)",
                    marginBottom: "1rem",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flex: 1 }}>
                    <Icon name="check" size="small" style={{ color: "white" }} />
                    <span style={{ fontWeight: 600, fontSize: "1rem" }}>
                      {selectedFloorDoorSingle.description || `درب`}
                    </span>
                  </div>
                </div>
                
                {/* فیلدهای تعداد و قیمت کل */}
                <div
                  style={{
                    display: "grid",
                    gap: "1.5rem",
                    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                    padding: "1.5rem",
                    background: "white",
                    borderRadius: "12px",
                    border: "1px solid #e1e8ed",
                    boxShadow: "0 2px 12px rgba(0, 0, 0, 0.04)",
                  }}
                >
                  <ProfessionalFormGroup label="تعداد">
                    <ProfessionalNumberInput
                      value={selectedFloorDoorSingle.quantity || formData.totalFloorDoors || formData.stops || ""}
                      onChange={(value) => {
                        const updatedDoor = {
                          ...selectedFloorDoorSingle,
                          quantity: parseFloat(value) || 0,
                        };
                        setSelectedFloorDoorSingle(updatedDoor);
                        
                        // Update formData
                        const totalPrice = (parseFloat(value) || 0) * (selectedFloorDoorSingle.price || 0);
                        updateFormData({
                          automaticDoorTotalPrice: totalPrice,
                        });
                      }}
                      min={0}
                      placeholder="تعداد"
                    />
                  </ProfessionalFormGroup>

                  <ProfessionalFormGroup label="قیمت کل (ریال)">
                    <PriceDisplay $highlight>
                      {formatPrice((selectedFloorDoorSingle.quantity || 0) * (selectedFloorDoorSingle.price || 0))}
                    </PriceDisplay>
                  </ProfessionalFormGroup>
                </div>
              </div>
            )}

            {/* انتخاب روکش استیل درب طبقه - فقط برای درب اتوماتیک یا ترکیبی */}
            {(formData.floorDoorType === "automatic" || formData.floorDoorType === "combined") && 
             (selectedFloorDoor || selectedFloorDoorSingle) && (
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
                
                {/* چک باکس روکش استیل */}
                <div style={{ marginBottom: "1rem", display: "flex", alignItems: "center", gap: "8px" }}>
                  <input
                    type="checkbox"
                    checked={hasSteelCover}
                    onChange={(e) => {
                      setHasSteelCover(e.target.checked);
                      // اگر چک‌باکس غیرفعال شد، روکش انتخاب شده را پاک کن
                      if (!e.target.checked) {
                        setSelectedFloorSteelCover(null);
                      }
                    }}
                    style={{
                      width: "20px",
                      height: "20px",
                      cursor: "pointer",
                      accentColor: "#667eea",
                    }}
                  />
                  <span style={{ fontSize: "0.95rem", fontWeight: 500 }}>روکش استیل درب طبقه</span>
                </div>

                {/* نمایش منوی دراپ‌داون فقط اگر چک‌باکس انتخاب شده باشد */}
                {hasSteelCover && (
                  <>
                    <ProfessionalFormGroup label="انتخاب روکش استیل" style={{ marginTop: "1.5rem" }}>
                      <ProfessionalSelect
                        options={[
                          { value: "", label: "انتخاب کنید..." },
                          ...floorSteelCoverData.map((cover) => {
                            const coverData = cover.data || cover;
                            const description = getFieldValue(coverData, "شرح کالا", "description", "نام", "name");
                            
                            // استفاده از شرح کالا به عنوان label
                            const label = description || `روکش ${cover.id}`;
                            
                            return {
                              value: String(cover.id),
                              label: label,
                            };
                          }),
                        ]}
                      value={selectedFloorSteelCover ? String(selectedFloorSteelCover.id) : ""}
                      onChange={(value) => {
                        if (value) {
                          const cover = floorSteelCoverData.find((c) => String(c.id) === value);
                          if (cover) {
                            setSelectedFloorSteelCover(cover);
                          }
                        } else {
                          setSelectedFloorSteelCover(null);
                        }
                      }}
                    />
                  </ProfessionalFormGroup>

                        {/* نمایش اطلاعات روکش استیل انتخاب شده - فقط تعداد و قیمت کل */}
                        {selectedFloorSteelCover && (
                          <div
                            style={{
                              display: "grid",
                              gap: "1.5rem",
                              gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                              padding: "1.5rem",
                              background: "white",
                              borderRadius: "12px",
                              border: "1px solid #e1e8ed",
                              boxShadow: "0 2px 12px rgba(0, 0, 0, 0.04)",
                              marginTop: "1.5rem",
                            }}
                          >
                            {(() => {
                              const coverData = selectedFloorSteelCover.data || selectedFloorSteelCover;
                              const price = getFieldValue(coverData, "قیمت (ریال)", "قیمت", "price");
                              
                              let parsedPrice = 0;
                              if (typeof price === "string") {
                                const cleanedPrice = price.replace(/[,،]/g, "");
                                parsedPrice = parseFloat(cleanedPrice) || 0;
                              } else if (typeof price === "number") {
                                parsedPrice = price;
                              }

                              // استفاده از state برای quantity (اگر وجود داشته باشد) یا محاسبه از formData
                              const defaultQuantity = formData.floorDoorType === "combined" 
                                ? (formData.automaticDoorCount || 0)
                                : (formData.totalFloorDoors || formData.stops || 0);
                              
                              // استفاده از formData برای ذخیره quantity روکش استیل
                              const steelCoverQuantity = formData.steelCoverQuantity !== undefined && formData.steelCoverQuantity !== null
                                ? formData.steelCoverQuantity
                                : defaultQuantity;
                              const totalPrice = parsedPrice * (steelCoverQuantity || 0);
                              
                              console.log("🔍 Steel Cover Quantity Debug:", {
                                steelCoverQuantity: steelCoverQuantity,
                                defaultQuantity: defaultQuantity,
                                formDataSteelCoverQuantity: formData.steelCoverQuantity,
                                parsedPrice: parsedPrice,
                                totalPrice: totalPrice,
                              });

                              return (
                                <>
                                  <ProfessionalFormGroup label="تعداد">
                                    <ProfessionalNumberInput
                                      value={steelCoverQuantity || defaultQuantity || ""}
                                      onChange={(value) => {
                                        console.log("🔍 Steel Cover Quantity Changed:", value);
                                        const newQuantity = parseFloat(value) || 0;
                                        const newTotalPrice = parsedPrice * newQuantity;
                                        updateFormData({
                                          steelCoverQuantity: newQuantity,
                                          automaticDoorSteelCoverTotalPrice: newTotalPrice,
                                        });
                                      }}
                                      min={0}
                                      placeholder="تعداد"
                                    />
                                  </ProfessionalFormGroup>

                                  <ProfessionalFormGroup label="قیمت کل (ریال)">
                                    <PriceDisplay $highlight>
                                      {formatPrice(totalPrice)}
                                    </PriceDisplay>
                                  </ProfessionalFormGroup>
                                </>
                              );
                            })()}
                          </div>
                        )}
                  </>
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

            {/* چک باکس فیلتر */}
            <div style={{ marginBottom: "1rem", display: "flex", alignItems: "center", gap: "8px" }}>
              <input
                type="checkbox"
                checked={hingedDoorFilterEnabled}
                onChange={(e) => setHingedDoorFilterEnabled(e.target.checked)}
                style={{
                  width: "20px",
                  height: "20px",
                  cursor: "pointer",
                  accentColor: "#667eea",
                }}
              />
              <span style={{ fontSize: "0.95rem", fontWeight: 500 }}>فیلتر درب</span>
            </div>

            {/* منوی کرکره‌ای انتخاب درب لولایی */}
            <DropdownContainer style={{ marginTop: "1rem", marginBottom: "1rem" }}>
              <DropdownButton onClick={() => setHingedDoorDropdownOpen(!hingedDoorDropdownOpen)}>
                <span>
                  {selectedHingedDoorSingle
                    ? selectedHingedDoorSingle.description
                    : "انتخاب درب لولایی از لیست..."}
                </span>
                <Icon name={hingedDoorDropdownOpen ? "chevronUp" : "chevronDown"} size="small" />
              </DropdownButton>
              <DropdownMenu $isOpen={hingedDoorDropdownOpen}>
                {floorDoorsData
                  .filter((door) => {
                    const doorData = door.data || door;
                    const doorType = getFieldValue(doorData, "نوع درب", "نوع", "type");
                    return doorType && doorType.toString() === "لولایی";
                  })
                  .map((door) => {
                    const description = getDoorDescription(door);
                    return (
                      <DropdownItem
                        key={door.id}
                        onClick={() => {
                          const doorData = door.data || door;
                          const quantity = formData.floorDoorType === "combined" 
                            ? (formData.hingedDoorCount || 0)
                            : (formData.totalFloorDoors || formData.stops || 0);
                          
                          const newDoor = {
                            id: door.id,
                            rowData: door,
                            description: description,
                            price: parseFloat(
                              (getFieldValue(doorData, "قیمت (ریال)", "قیمت", "price") || "0")
                                .toString()
                                .replace(/[,،]/g, "")
                            ) || 0,
                            quantity: quantity,
                          };
                          
                          setSelectedHingedDoorSingle(newDoor);
                          setSelectedHingedDoor(newDoor.rowData);
                          
                          // Extract door fields from door data
                          const doorBrand = getFieldValue(doorData, "برند", "brand") || "";
                          const doorDirection = getFieldValue(doorData, "جهت بازشو", "جهت", "direction") || "";
                          const doorDesign = getFieldValue(doorData, "طرح درب", "design") || "";
                          const doorSize = getFieldValue(doorData, "سایز", "size");
                          const doorHeight = getFieldValue(doorData, "ارتفاع", "height");
                          
                          // Extract size number if size is a string like "800x2100"
                          let extractedSize = "";
                          if (doorSize) {
                            const sizeStr = doorSize.toString();
                            const numberMatch = sizeStr.match(/\d+/);
                            extractedSize = numberMatch ? numberMatch[0] : sizeStr;
                          }
                          
                          // Update formData with door information
                          const totalPrice = quantity * (newDoor.price || 0);
                          updateFormData({
                            hingedDoorPrice: newDoor.price || 0,
                            selectedHingedDoorId: newDoor.id,
                            hingedDoorBrand: doorBrand || formData.hingedDoorBrand || "",
                            hingedDoorDirection: doorDirection || formData.hingedDoorDirection || "",
                            hingedDoorDesign: doorDesign || formData.hingedDoorDesign || "",
                            hingedDoorSize: extractedSize || formData.hingedDoorSize || "",
                            hingedDoorHeight: doorHeight || formData.hingedDoorHeight || "",
                          });
                          
                          console.log("✅ درب لولایی از دراپ‌داون انتخاب شد:", {
                            newDoor: newDoor,
                            quantity: quantity,
                            price: newDoor.price,
                            totalPrice: totalPrice,
                          });
                          
                          setHingedDoorDropdownOpen(false);
                        }}
                      >
                        {description}
                      </DropdownItem>
                    );
                  })}
              </DropdownMenu>
            </DropdownContainer>

            {/* نمایش درب لولایی انتخاب شده از dropdown */}
            {selectedHingedDoorSingle && (
              <div style={{ marginTop: "1.5rem", marginBottom: "1.5rem" }}>
                {/* هدر درب با پس‌زمینه گرادیان */}
                <div
                  style={{
                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    padding: "1rem 1.5rem",
                    borderRadius: "12px",
                    color: "white",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    boxShadow: "0 2px 8px rgba(102, 126, 234, 0.2)",
                    marginBottom: "1rem",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flex: 1 }}>
                    <Icon name="check" size="small" style={{ color: "white" }} />
                    <span style={{ fontWeight: 600, fontSize: "1rem" }}>
                      {selectedHingedDoorSingle.description || `درب لولایی`}
                    </span>
                  </div>
                </div>
                
                {/* فیلدهای تعداد و قیمت کل */}
                <div
                  style={{
                    display: "grid",
                    gap: "1.5rem",
                    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                    padding: "1.5rem",
                    background: "white",
                    borderRadius: "12px",
                    border: "1px solid #e1e8ed",
                    boxShadow: "0 2px 12px rgba(0, 0, 0, 0.04)",
                  }}
                >
                  <ProfessionalFormGroup label="تعداد">
                    <ProfessionalNumberInput
                      value={selectedHingedDoorSingle.quantity || formData.totalFloorDoors || formData.stops || ""}
                      onChange={(value) => {
                        const updatedDoor = {
                          ...selectedHingedDoorSingle,
                          quantity: parseFloat(value) || 0,
                        };
                        setSelectedHingedDoorSingle(updatedDoor);
                        
                        // Update formData if needed
                        const totalPrice = (parseFloat(value) || 0) * (selectedHingedDoorSingle.price || 0);
                        // Note: hinged door total price is calculated separately in useEffect
                      }}
                      min={0}
                      placeholder="تعداد"
                    />
                  </ProfessionalFormGroup>

                  <ProfessionalFormGroup label="قیمت کل (ریال)">
                    <PriceDisplay $highlight>
                      {formatPrice((selectedHingedDoorSingle.quantity || 0) * (selectedHingedDoorSingle.price || 0))}
                    </PriceDisplay>
                  </ProfessionalFormGroup>
                </div>
              </div>
            )}

            {/* فیلترها */}
            {hingedDoorFilterEnabled && (
              <>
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
                      hingedDoorDesign: "",
                      selectedHingedDoorId: null,
                    });
                    setSelectedHingedDoor(null);
                    setSelectedHingedDoorSingle(null);
                    hingedDoorAutoSelectRef.current = false; // Reset auto-select flag when filter changes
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
                      hingedDoorDesign: "",
                      selectedHingedDoorId: null,
                    });
                    setSelectedHingedDoor(null);
                    setSelectedHingedDoorSingle(null);
                    hingedDoorAutoSelectRef.current = false; // Reset auto-select flag when filter changes
                  }}
                  disabled={!formData.hingedDoorSize}
                />
              </ProfessionalFormGroup>

              <ProfessionalFormGroup label="برند">
                <ProfessionalSelect
                  options={[
                    { value: "", label: "همه" },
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
                      hingedDoorDesign: "",
                      selectedHingedDoorId: null,
                    });
                    setSelectedHingedDoor(null);
                    setSelectedHingedDoorSingle(null);
                    hingedDoorAutoSelectRef.current = false; // Reset auto-select flag when filter changes
                  }}
                  disabled={!formData.hingedDoorSize || !formData.hingedDoorHeight}
                />
              </ProfessionalFormGroup>

              <ProfessionalFormGroup label="جهت بازشو">
                <ProfessionalSelect
                  options={[
                    { value: "", label: "همه" },
                    ...(() => {
                      if (!formData.hingedDoorSize || !formData.hingedDoorHeight) return [];
                      return Array.from(
                        new Set(
                          floorDoorsData
                            .filter((door) => {
                              const doorData = door.data || door;
                              const doorType = getFieldValue(doorData, "نوع درب", "نوع", "type");
                              const size = getFieldValue(doorData, "سایز", "size");
                              const height = getFieldValue(doorData, "ارتفاع", "height");
                              if (!doorType || doorType.toString() !== "لولایی") {
                                return false;
                              }
                              if (size) {
                                const sizeStr = size.toString();
                                const numberMatch = sizeStr.match(/\d+/);
                                const extractedSize = numberMatch ? numberMatch[0] : sizeStr;
                                const sizeMatch = extractedSize === formData.hingedDoorSize || sizeStr.includes(formData.hingedDoorSize);
                                const heightMatch = height && height.toString() === formData.hingedDoorHeight;
                                return sizeMatch && heightMatch;
                              }
                              return false;
                            })
                            .map((door) => {
                              const doorData = door.data || door;
                              const direction = getFieldValue(doorData, "جهت بازشو", "جهت", "direction");
                              return direction && direction.toString().trim() !== "" ? direction : null;
                            })
                            .filter(Boolean)
                        )
                      )
                        .map((direction) => ({
                          value: direction,
                          label: direction,
                        }));
                    })(),
                  ]}
                  value={formData.hingedDoorDirection || ""}
                  onChange={(value) => {
                    updateFormData({ 
                      hingedDoorDirection: value,
                      hingedDoorDesign: "",
                      selectedHingedDoorId: null,
                    });
                    setSelectedHingedDoor(null);
                    setSelectedHingedDoorSingle(null);
                    hingedDoorAutoSelectRef.current = false; // Reset auto-select flag when filter changes
                  }}
                  disabled={!formData.hingedDoorSize || !formData.hingedDoorHeight}
                />
              </ProfessionalFormGroup>

              <ProfessionalFormGroup label="طرح درب">
                <ProfessionalSelect
                  options={[
                    { value: "", label: "همه" },
                    ...(() => {
                      if (!formData.hingedDoorSize || !formData.hingedDoorHeight) return [];
                      return Array.from(
                        new Set(
                          floorDoorsData
                            .filter((door) => {
                              const doorData = door.data || door;
                              const doorType = getFieldValue(doorData, "نوع درب", "نوع", "type");
                              const size = getFieldValue(doorData, "سایز", "size");
                              const height = getFieldValue(doorData, "ارتفاع", "height");
                              if (!doorType || doorType.toString() !== "لولایی") {
                                return false;
                              }
                              if (size) {
                                const sizeStr = size.toString();
                                const numberMatch = sizeStr.match(/\d+/);
                                const extractedSize = numberMatch ? numberMatch[0] : sizeStr;
                                const sizeMatch = extractedSize === formData.hingedDoorSize || sizeStr.includes(formData.hingedDoorSize);
                                const heightMatch = height && height.toString() === formData.hingedDoorHeight;
                                return sizeMatch && heightMatch;
                              }
                              return false;
                            })
                            .map((door) => {
                              const doorData = door.data || door;
                              const design = getFieldValue(doorData, "طرح درب", "design");
                              return design && design.toString().trim() !== "" ? design : null;
                            })
                            .filter(Boolean)
                        )
                      )
                        .map((design) => ({
                          value: design,
                          label: design,
                        }));
                    })(),
                  ]}
                  value={formData.hingedDoorDesign || ""}
                  onChange={(value) => {
                    updateFormData({ 
                      hingedDoorDesign: value,
                      selectedHingedDoorId: null,
                    });
                    setSelectedHingedDoor(null);
                    setSelectedHingedDoorSingle(null);
                    hingedDoorAutoSelectRef.current = false; // Reset auto-select flag when filter changes
                  }}
                  disabled={!formData.hingedDoorSize || !formData.hingedDoorHeight}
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
                        const doorData = door.data || door;
                        const description = getDoorDescription(door);
                        const quantity = formData.floorDoorType === "combined" 
                          ? (formData.hingedDoorCount || 0)
                          : (formData.totalFloorDoors || formData.stops || 0);
                        
                        const newDoor = {
                          id: door.id,
                          rowData: door,
                          description: description,
                          price: parseFloat(
                            (getFieldValue(doorData, "قیمت (ریال)", "قیمت", "price") || "0")
                              .toString()
                              .replace(/[,،]/g, "")
                          ) || 0,
                          quantity: quantity,
                        };
                        
                        // Extract door fields from door data
                        const doorBrand = getFieldValue(doorData, "برند", "brand") || "";
                        const doorDirection = getFieldValue(doorData, "جهت بازشو", "جهت", "direction") || "";
                        const doorDesign = getFieldValue(doorData, "طرح درب", "design") || "";
                        const doorSize = getFieldValue(doorData, "سایز", "size");
                        const doorHeight = getFieldValue(doorData, "ارتفاع", "height");
                        
                        // Extract size number if size is a string like "800x2100"
                        let extractedSize = "";
                        if (doorSize) {
                          const sizeStr = doorSize.toString();
                          const numberMatch = sizeStr.match(/\d+/);
                          extractedSize = numberMatch ? numberMatch[0] : sizeStr;
                        }
                        
                        setSelectedHingedDoorSingle(newDoor);
                        setSelectedHingedDoor(door);
                        updateFormData({ 
                          selectedHingedDoorId: parseInt(value),
                          hingedDoorBrand: doorBrand || formData.hingedDoorBrand || "",
                          hingedDoorDirection: doorDirection || formData.hingedDoorDirection || "",
                          hingedDoorDesign: doorDesign || formData.hingedDoorDesign || "",
                          hingedDoorSize: extractedSize || formData.hingedDoorSize || "",
                          hingedDoorHeight: doorHeight || formData.hingedDoorHeight || "",
                        });
                      }
                    } else {
                      setSelectedHingedDoor(null);
                      setSelectedHingedDoorSingle(null);
                      updateFormData({ selectedHingedDoorId: null });
                    }
                  }}
                />
              </ProfessionalFormGroup>
            )}
            </>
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
                          <PriceDisplay $highlight>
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

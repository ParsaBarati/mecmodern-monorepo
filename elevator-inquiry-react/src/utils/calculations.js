// Elevator calculation formulas based on Engineer Movvahedian's specifications

export const calculateCableLengths = (formData) => {
  const { heights, stops } = formData;
  
  // Calculate total height
  const totalHeight = heights.reduce((sum, h) => sum + (parseFloat(h.height) || 0), 0);
  const avgHeightPerFloor = totalHeight / (stops || 1);
  
  // Travel cable calculation
  const travelCableM = 10 + (avgHeightPerFloor * stops);
  
  // Wire 4 calculation
  const wire4M = 50;
  
  // Telephone wire calculation
  const telephoneWireM = 10 + (avgHeightPerFloor * stops);
  
  // Call wire 6 calculation
  const callWire6M = (2 * 2) + avgHeightPerFloor + stops;
  
  // Wire 75 loops calculation (based on door type)
  let wire75Loops = 0;
  if (formData.doorType === 'auto') {
    wire75Loops = 2 * stops; // 2 loops per stop for automatic doors
  } else if (formData.doorType === 'semi') {
    wire75Loops = stops; // 1 loop per stop for semi-automatic doors
  }
  
  // Cable 10/8/11 calculation (based on sheave and system)
  let cable10_8_11M = 0;
  if (formData.selectedSheave) {
    const sheave = formData.selectedSheave;
    const grooveCount = parseInt(sheave.groove_count) || 0;
    const systemRatio = formData.ratio || '1:1';
    
    if (systemRatio === '1:1') {
      cable10_8_11M = grooveCount * 2; // 2 cables per groove for 1:1
    } else if (systemRatio === '2:1') {
      cable10_8_11M = grooveCount * 1; // 1 cable per groove for 2:1
    }
  }
  
  // Duct calculation
  const ductM = (2 * 10) + (avgHeightPerFloor * stops);
  
  // Rope length calculation (based on system type)
  let ropeLength = 0;
  if (formData.systemType === 'traction') {
    ropeLength = totalHeight + 20; // Height + 20m for traction
  } else if (formData.systemType === 'hydraulic') {
    ropeLength = totalHeight + 10; // Height + 10m for hydraulic
  }
  
  return {
    travelCableM,
    wire4M,
    telephoneWireM,
    callWire6M,
    wire75Loops,
    cable10_8_11M,
    ductM,
    ropeLength,
    totalHeight,
    avgHeightPerFloor
  };
};

export const calculateElevatorWeight = (formData) => {
  const capacity = formData.capacity || 6; // Default 6 person capacity
  const peopleWeight = capacity * 75; // 75kg per person
  
  // Estimate cabin weight based on capacity
  let cabinWeight = 0;
  if (capacity <= 4) {
    cabinWeight = 200; // 200kg for small cabin
  } else if (capacity <= 6) {
    cabinWeight = 300; // 300kg for medium cabin
  } else if (capacity <= 8) {
    cabinWeight = 400; // 400kg for large cabin
  } else {
    cabinWeight = 500; // 500kg for extra large cabin
  }
  
  const totalWeight = peopleWeight + cabinWeight;
  const counterWeight = totalWeight * 1.02; // 2% safety factor for counterweight
  
  return {
    capacity,
    peopleWeight,
    cabinWeight,
    totalWeight,
    counterWeight
  };
};

export const calculateAccessoryCost = (accessories, prices) => {
  let totalCost = 0;
  
  accessories.forEach(accessory => {
    const price = prices[accessory.type] || 0;
    const quantity = accessory.quantity || 1;
    totalCost += price * quantity;
  });
  
  return totalCost;
};

export const formatPrice = (price, currency = 'IRT') => {
  if (!price) return '0';
  
  const numPrice = parseFloat(price);
  if (isNaN(numPrice)) return '0';
  
  if (currency === 'IRT') {
    return new Intl.NumberFormat('fa-IR').format(numPrice) + ' ریال';
  }
  
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(numPrice);
};

export const validateFormData = (formData) => {
  const errors = [];
  
  // Required fields validation
  if (!formData.buildingName) {
    errors.push('نام ساختمان الزامی است');
  }
  
  if (!formData.contactName) {
    errors.push('نام تماس گیرنده الزامی است');
  }
  
  if (!formData.contactPhone) {
    errors.push('شماره تماس الزامی است');
  }
  
  if (!formData.floors || formData.floors < 1) {
    errors.push('تعداد طبقات باید بیشتر از 0 باشد');
  }
  
  if (!formData.stops || formData.stops < 1) {
    errors.push('تعداد توقف‌ها باید بیشتر از 0 باشد');
  }
  
  if (!formData.heights || formData.heights.length === 0) {
    errors.push('ارتفاع طبقات باید تعریف شود');
  }
  
  // Validate heights
  if (formData.heights) {
    const invalidHeights = formData.heights.filter(h => !h.height || parseFloat(h.height) <= 0);
    if (invalidHeights.length > 0) {
      errors.push('ارتفاع تمام طبقات باید بیشتر از 0 باشد');
    }
  }
  
  return errors;
};

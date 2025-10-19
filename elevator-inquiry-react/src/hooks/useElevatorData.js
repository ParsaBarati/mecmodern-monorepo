import { useState, useEffect } from 'react';
import axios from 'axios';

// Use environment variable or default to local backend
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5522';

// Sample data for development
const SAMPLE_CATALOG = {
  motors: [
    {
      id: 'M1',
      brand: 'KONE',
      model: 'Monospace',
      system: 'geared',
      country: 'فنلاند',
      ratio_allowed: '',
      speed_min: '0.5',
      speed_max: '1.6',
      rated_load_min: '300',
      rated_load_max: '1000',
      total_rise_min: '10',
      total_rise_max: '50',
      sheave_dia_min_mm: '480',
      sheave_dia_max_mm: '800',
      rope_count_min: '2',
      rope_count_max: '6',
      drive_compat: '3vf_enc|3vf_noenc|ac2',
      power_kw: '7.5',
      price: '120000000',
      currency: 'IRT',
      stock: '5',
      notes: 'Standard geared motor'
    },
    {
      id: 'M2',
      brand: 'OTIS',
      model: 'Gen2',
      system: 'gearless',
      country: 'آمریکا',
      ratio_allowed: '1:1|2:1',
      speed_min: '1.0',
      speed_max: '2.0',
      rated_load_min: '450',
      rated_load_max: '1600',
      total_rise_min: '15',
      total_rise_max: '70',
      sheave_dia_min_mm: '500',
      sheave_dia_max_mm: '1000',
      rope_count_min: '4',
      rope_count_max: '10',
      drive_compat: '3vf_enc',
      power_kw: '12',
      price: '210000000',
      currency: 'IRT',
      stock: '3',
      notes: 'High torque gearless'
    },
    {
      id: 'M3',
      brand: 'Schindler',
      model: '5500',
      system: 'geared',
      country: 'سوئیس',
      ratio_allowed: '',
      speed_min: '0.63',
      speed_max: '1.0',
      rated_load_min: '400',
      rated_load_max: '1000',
      total_rise_min: '12',
      total_rise_max: '45',
      sheave_dia_min_mm: '500',
      sheave_dia_max_mm: '750',
      rope_count_min: '3',
      rope_count_max: '6',
      drive_compat: '3vf_enc|ac2',
      power_kw: '9',
      price: '145000000',
      currency: 'IRT',
      stock: '4',
      notes: 'Reliable geared system'
    },
    {
      id: 'M4',
      brand: 'ThyssenKrupp',
      model: 'Synergy',
      system: 'gearless',
      country: 'آلمان',
      ratio_allowed: '1:1|2:1',
      speed_min: '1.0',
      speed_max: '2.5',
      rated_load_min: '500',
      rated_load_max: '2000',
      total_rise_min: '20',
      total_rise_max: '100',
      sheave_dia_min_mm: '600',
      sheave_dia_max_mm: '1200',
      rope_count_min: '4',
      rope_count_max: '12',
      drive_compat: '3vf_enc',
      power_kw: '15',
      price: '250000000',
      currency: 'IRT',
      stock: '2',
      notes: 'High-performance gearless'
    }
  ],
  sheaves: [
    {
      id: 'S1',
      model: 'SH-600',
      diameter_mm: '600',
      groove_count: '6',
      groove_width_mm: '12',
      price: '5000000',
      currency: 'IRT',
      stock: '10'
    },
    {
      id: 'S2',
      model: 'SH-800',
      diameter_mm: '800',
      groove_count: '8',
      groove_width_mm: '14',
      price: '8000000',
      currency: 'IRT',
      stock: '8'
    }
  ],
  ropes: [
    {
      id: 'R1',
      brand: 'Bridon',
      rope_dia_mm: '12',
      price_per_meter: '50000',
      currency: 'IRT',
      stock: '1000'
    },
    {
      id: 'R2',
      brand: 'Casar',
      rope_dia_mm: '14',
      price_per_meter: '60000',
      currency: 'IRT',
      stock: '800'
    }
  ],
  liners: [
    {
      id: 'L1',
      model: 'LIN-12',
      material: 'Polyurethane',
      price: '100000',
      currency: 'IRT',
      stock: '50'
    }
  ],
  switches: [
    {
      id: 'SW1',
      model: 'LS-100',
      type: 'Limit Switch',
      price: '200000',
      currency: 'IRT',
      stock: '20'
    }
  ],
  drives: [
    {
      id: 'D1',
      model: '3VF-15',
      drive_type: '3VF with Encoder',
      power_kw: '15',
      price: '15000000',
      currency: 'IRT',
      stock: '5'
    }
  ]
};

export const useElevatorData = () => {
  const [catalog, setCatalog] = useState(SAMPLE_CATALOG);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadCatalog();
  }, []);

  const loadCatalog = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Try to load from backend API first
      const response = await axios.get(`${API_BASE_URL}/api/catalog`);
      console.log('✅ Loaded catalog from backend API:', response.data);
      setCatalog(response.data.data);
    } catch (err) {
      console.warn('Could not load from backend API, trying WordPress API:', err.message);
      try {
        // Try WordPress API as fallback
        const response = await axios.get('/wp-json/eiw/v1/catalog');
        console.log('✅ Loaded catalog from WordPress API:', response.data);
        setCatalog(response.data);
      } catch (wpErr) {
        console.warn('Could not load from WordPress API, using sample data:', wpErr.message);
        // Use sample data as final fallback
        setCatalog(SAMPLE_CATALOG);
      }
    } finally {
      setLoading(false);
    }
  };

  const submitInquiry = async (inquiryData) => {
    try {
      // Try to submit to backend API first
      const response = await axios.post(`${API_BASE_URL}/api/inquiry`, inquiryData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log('✅ Inquiry submitted to backend API:', response.data);
      return response.data;
    } catch (err) {
      console.warn('Could not submit to backend API, trying WordPress API:', err.message);
      try {
        // Try WordPress API as fallback
        const response = await axios.post('/wp-json/eiw/v1/inquiry', inquiryData, {
          headers: {
            'Content-Type': 'application/json'
          }
        });
        console.log('✅ Inquiry submitted to WordPress API:', response.data);
        return response.data;
      } catch (wpErr) {
        console.warn('Could not submit to WordPress API, simulating success:', wpErr.message);
        // Simulate successful submission
        return {
          success: true,
          inquiry_id: 'DEMO-' + Date.now(),
          message: 'استعلام شما با موفقیت ثبت شد (نسخه دمو)'
        };
      }
    }
  };

  return {
    catalog,
    loading,
    error,
    loadCatalog,
    submitInquiry
  };
};

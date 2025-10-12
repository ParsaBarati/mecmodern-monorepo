export interface User {
  id: number;
  username: string;
  email: string;
  role: 'admin' | 'user';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Motor {
  id: number;
  brand: string;
  model: string;
  system: 'geared' | 'gearless';
  ratioAllowed?: string;
  speedMin: number;
  speedMax: number;
  ratedLoadMin: number;
  ratedLoadMax: number;
  totalRiseMin: number;
  totalRiseMax: number;
  sheaveDiaMinMm: number;
  sheaveDiaMaxMm: number;
  ropeCountMin: number;
  ropeCountMax: number;
  driveCompat?: string;
  powerKw: number;
  price: number;
  currency: string;
  stock: number;
  notes?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Inquiry {
  id: number;
  inquiryId: string;
  userId?: number;
  buildingName: string;
  contactName: string;
  contactPhone: string;
  contactEmail?: string;
  invoiceTypes: string[];
  formData: any;
  totalCost?: number;
  status: 'pending' | 'reviewed' | 'quoted' | 'approved' | 'rejected';
  notes?: string;
  reviewedBy?: number;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
  User?: User;
}

export interface DashboardStats {
  totalInquiries: number;
  pendingInquiries: number;
  totalUsers: number;
  totalMotors: number;
  recentInquiries: Inquiry[];
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  user: User;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface User {
  id: number;
  username?: string;
  email?: string;
  password?: string;
  role?: 'admin' | 'user';
  fullName?: string;
  mobile?: string;
  otpCode?: string | null;
  otpExpiry?: Date | null;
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
  inquiryNumber?: string;
  userId?: number;
  buildingName?: string;
  contactName?: string;
  contactPhone?: string;
  contactEmail?: string;
  invoiceTypes?: string[];
  formData: any;
  totalPrice?: number;
  status: 'pending' | 'approved' | 'rejected' | 'completed' | 'in_progress';
  adminNote?: string;
  notes?: string;
  reviewedBy?: number;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: number;
    fullName?: string;
    mobile: string;
  };
}

export interface DashboardStats {
  totalInquiries: number;
  pendingInquiries: number;
  totalUsers: number;
  totalMotors: number;
  recentInquiries: Inquiry[];
  monthlyInquiries: Array<{
    name: string;
    inquiries: number;
  }>;
}

export interface LoginRequest {
  email?: string;
  username?: string;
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

import { Inquiry } from './inquiry.entity';
export declare class User {
    id: number;
    username: string;
    email: string;
    password: string;
    role: string;
    fullName: string;
    mobile: string;
    otpCode: string | null;
    otpExpiry: Date | null;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    inquiries: Inquiry[];
}

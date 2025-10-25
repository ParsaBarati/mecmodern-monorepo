import { User } from './user.entity';
export declare class Inquiry {
    id: number;
    inquiryNumber: string;
    userId: number;
    user: User;
    formData: any;
    invoiceTypes: string;
    totalPrice: number;
    status: string;
    adminNote: string;
    assignedToAdmin: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

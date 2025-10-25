import { Repository } from 'typeorm';
import { Inquiry } from '../entities/inquiry.entity';
import { User } from '../entities/user.entity';
export declare class AdminService {
    private inquiryRepository;
    private userRepository;
    constructor(inquiryRepository: Repository<Inquiry>, userRepository: Repository<User>);
    createInquiry(inquiryData: Partial<Inquiry>): Promise<Inquiry>;
    findAllInquiries(): Promise<Inquiry[]>;
    findInquiryById(id: number): Promise<Inquiry | null>;
    updateInquiry(id: number, inquiryData: Partial<Inquiry>): Promise<Inquiry | null>;
    deleteInquiry(id: number): Promise<void>;
    findAllUsers(): Promise<User[]>;
    findUserById(id: number): Promise<User | null>;
    createUser(userData: Partial<User>): Promise<User>;
    updateUser(id: number, userData: Partial<User>): Promise<User | null>;
    toggleUserStatus(id: number): Promise<User | null>;
    getDashboardStats(): Promise<{
        success: boolean;
        data: {
            totalInquiries: number;
            pendingInquiries: number;
            totalUsers: number;
            recentInquiries: Inquiry[];
            monthlyInquiries: {
                name: string;
                inquiries: number;
            }[];
        };
    }>;
    getMonthlyInquiries(): Promise<Array<{
        name: string;
        inquiries: number;
    }>>;
}

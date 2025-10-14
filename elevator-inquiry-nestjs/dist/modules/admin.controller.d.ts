import { AdminService } from './admin.service';
import { Motor } from '../entities/motor.entity';
import { Sheave } from '../entities/sheave.entity';
import { Rope } from '../entities/rope.entity';
import { Liner } from '../entities/liner.entity';
import { Switch } from '../entities/switch.entity';
import { Drive } from '../entities/drive.entity';
import { Inquiry } from '../entities/inquiry.entity';
export declare class AdminController {
    private adminService;
    constructor(adminService: AdminService);
    getDashboardStats(): Promise<{
        success: boolean;
        data: {
            totalInquiries: number;
            pendingInquiries: number;
            totalUsers: number;
            totalMotors: number;
            recentInquiries: Inquiry[];
        };
    }>;
    getAllMotors(): Promise<Motor[]>;
    createMotor(motorData: Partial<Motor>): Promise<Motor>;
    getMotor(id: number): Promise<Motor | null>;
    updateMotor(id: number, motorData: Partial<Motor>): Promise<Motor | null>;
    deleteMotor(id: number): Promise<{
        message: string;
    }>;
    getAllSheaves(): Promise<Sheave[]>;
    createSheave(sheaveData: Partial<Sheave>): Promise<Sheave>;
    getSheave(id: number): Promise<Sheave | null>;
    updateSheave(id: number, sheaveData: Partial<Sheave>): Promise<Sheave | null>;
    deleteSheave(id: number): Promise<{
        message: string;
    }>;
    getAllRopes(): Promise<Rope[]>;
    createRope(ropeData: Partial<Rope>): Promise<Rope>;
    getRope(id: number): Promise<Rope | null>;
    updateRope(id: number, ropeData: Partial<Rope>): Promise<Rope | null>;
    deleteRope(id: number): Promise<{
        message: string;
    }>;
    getAllInquiries(): Promise<{
        success: boolean;
        data: {
            inquiries: Inquiry[];
            pagination: {};
        };
    }>;
    getInquiry(id: number): Promise<Inquiry | null>;
    updateInquiry(id: number, inquiryData: Partial<Inquiry>): Promise<Inquiry | null>;
    deleteInquiry(id: number): Promise<{
        message: string;
    }>;
    getAllLiners(): Promise<Liner[]>;
    createLiner(linerData: Partial<Liner>): Promise<Liner>;
    getLiner(id: number): Promise<Liner | null>;
    updateLiner(id: number, linerData: Partial<Liner>): Promise<Liner | null>;
    deleteLiner(id: number): Promise<{
        message: string;
    }>;
    getAllSwitches(): Promise<Switch[]>;
    createSwitch(switchData: Partial<Switch>): Promise<Switch>;
    getSwitch(id: number): Promise<Switch | null>;
    updateSwitch(id: number, switchData: Partial<Switch>): Promise<Switch | null>;
    deleteSwitch(id: number): Promise<{
        message: string;
    }>;
    getAllDrives(): Promise<Drive[]>;
    createDrive(driveData: Partial<Drive>): Promise<Drive>;
    getDrive(id: number): Promise<Drive | null>;
    updateDrive(id: number, driveData: Partial<Drive>): Promise<Drive | null>;
    deleteDrive(id: number): Promise<{
        message: string;
    }>;
}

import { PublicService } from './public.service';
export declare class PublicController {
    private publicService;
    constructor(publicService: PublicService);
    getHealth(): {
        status: string;
        message: string;
        timestamp: string;
        version: string;
    };
    getCatalog(): Promise<{
        success: boolean;
        data: {
            motors: import("../entities/motor.entity").Motor[];
            sheaves: import("../entities/sheave.entity").Sheave[];
            ropes: import("../entities/rope.entity").Rope[];
            liners: import("../entities/liner.entity").Liner[];
            switches: import("../entities/switch.entity").Switch[];
            drives: import("../entities/drive.entity").Drive[];
        };
        timestamp: string;
    }>;
    submitInquiry(inquiryData: any): Promise<{
        success: boolean;
        inquiry_id: number;
        message: string;
        timestamp: string;
        error?: undefined;
    } | {
        success: boolean;
        error: string;
        message: any;
        inquiry_id?: undefined;
        timestamp?: undefined;
    }>;
}

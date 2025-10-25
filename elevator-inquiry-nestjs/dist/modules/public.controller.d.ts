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
            motors: any[];
            sheaves: never[];
            ropes: never[];
            liners: never[];
            switches: never[];
            drives: never[];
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

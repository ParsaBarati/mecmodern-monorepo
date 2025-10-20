export declare class Category {
    id: number;
    name: string;
    description: string;
    isActive: boolean;
    columns: {
        name: string;
        type: string;
    }[];
    displaySection: string;
    createdAt: Date;
    updatedAt: Date;
}

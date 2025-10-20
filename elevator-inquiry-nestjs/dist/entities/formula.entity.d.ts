export declare class Formula {
    id: number;
    name: string;
    formula: string;
    description: string;
    targetSection: string;
    targetField: string;
    variableMappings: Record<string, {
        source: 'userInput' | 'category' | 'calculated';
        sourceId?: number;
        sourceField?: string;
        description?: string;
    }>;
    calculationType: string;
    isActive: boolean;
    priority: number;
    createdAt: Date;
    updatedAt: Date;
}

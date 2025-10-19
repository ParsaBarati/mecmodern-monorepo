declare class HeightDto {
    floor: number;
    height: number;
}
export declare class CalculatePartsDto {
    capacity: number;
    floors: number;
    stops?: number;
    pitDepth?: number;
    buildingType: string;
    speed?: number;
    mechanicalCategory?: string;
    heights?: HeightDto[];
}
export {};

import { IsNumber, IsString, IsArray, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class HeightDto {
  @IsNumber()
  floor: number;

  @IsNumber()
  height: number;
}

export class CalculatePartsDto {
  @IsNumber()
  capacity: number; // kg (e.g., 320, 450, 630, 800, 1000, 1150)

  @IsNumber()
  floors: number; // number of floors

  @IsNumber()
  @IsOptional()
  stops?: number; // number of stops (usually equals floors)

  @IsNumber()
  @IsOptional()
  pitDepth?: number; // pit depth in meters (optional - will be calculated if not provided)

  @IsString()
  buildingType: string; // 'مسکونی' | 'اداری' | 'تجاری'

  @IsNumber()
  @IsOptional()
  speed?: number; // m/s (e.g., 0.63, 1.0, 1.6, 2.5)

  @IsString()
  @IsOptional()
  mechanicalCategory?: string; // 'gearbox' | 'gearless'

  @IsString()
  @IsOptional()
  doorType?: string; // 'auto' | 'semi'

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => HeightDto)
  @IsOptional()
  heights?: HeightDto[]; // individual floor heights

  @IsString()
  @IsOptional()
  hasEngineRoom?: string; // 'yes' | 'no' - whether building has engine room

  @IsString()
  @IsOptional()
  railType?: string; // Selected rail type (e.g., T5T9, T5T16, T9T16)
}


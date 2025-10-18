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

  @IsString()
  buildingType: string; // 'مسکونی' | 'اداری' | 'تجاری'

  @IsNumber()
  @IsOptional()
  speed?: number; // m/s (e.g., 0.63, 1.0, 1.6, 2.5)

  @IsString()
  @IsOptional()
  mechanicalCategory?: string; // 'gearbox' | 'gearless'

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => HeightDto)
  @IsOptional()
  heights?: HeightDto[]; // individual floor heights
}


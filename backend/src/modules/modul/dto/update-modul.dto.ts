// src/modules/modul/dto/update-modul.dto.ts
import { IsString, IsOptional } from 'class-validator';

export class UpdateModulDto {
  @IsString()
  @IsOptional()
  nama?: string;

  @IsString()
  @IsOptional()
  learningOutcome?: string;
}

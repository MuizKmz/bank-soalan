// src/modules/topik/dto/create-topik.dto.ts
import { IsString, IsNotEmpty, IsInt, Min, Max, IsOptional, IsNumber, IsEnum } from 'class-validator';

enum JenisSoalan {
  OBJEKTIF = 'OBJEKTIF',
  SUBJEKTIF = 'SUBJEKTIF',
  ESEI = 'ESEI',
}

export class CreateTopikDto {
  @IsString()
  @IsOptional()
  kod?: string;

  @IsString()
  @IsNotEmpty()
  nama: string;

  @IsString()
  @IsNotEmpty()
  modulId: string;

  @IsEnum(JenisSoalan)
  @IsNotEmpty()
  jenisSoalan: JenisSoalan; // Question type: OBJEKTIF, SUBJEKTIF, or ESEI

  @IsInt()
  @Min(1)
  bilSoalan: number; // Number of questions for this topic

  @IsNumber()
  @Min(0)
  @Max(100)
  pemberat: number; // Auto-calculated weightage

  @IsString()
  @IsOptional()
  deskripsi?: string;
}

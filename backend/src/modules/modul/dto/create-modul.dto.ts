// src/modules/modul/dto/create-modul.dto.ts
import { IsString, IsNotEmpty } from 'class-validator';

export class CreateModulDto {
  @IsString()
  @IsNotEmpty()
  kod: string;

  @IsString()
  @IsNotEmpty()
  nama: string;

  @IsString()
  @IsNotEmpty()
  learningOutcome: string;

  @IsString()
  @IsNotEmpty()
  kursusId: string;

  @IsString()
  @IsNotEmpty()
  pensijilianId: string;

  @IsString()
  @IsNotEmpty()
  kreditId: string;
}

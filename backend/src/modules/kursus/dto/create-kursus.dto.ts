// src/modules/kursus/dto/create-kursus.dto.ts
import { IsString, IsNotEmpty } from 'class-validator';

export class CreateKursusDto {
  @IsString()
  @IsNotEmpty()
  kod: string;

  @IsString()
  @IsNotEmpty()
  nama: string;

  @IsString()
  @IsNotEmpty()
  nossId: string;
}

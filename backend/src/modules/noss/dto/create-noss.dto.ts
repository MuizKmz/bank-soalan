// src/modules/noss/dto/create-noss.dto.ts
import { IsString, IsNotEmpty } from 'class-validator';

export class CreateNossDto {
  @IsString()
  @IsNotEmpty()
  kod: string;

  @IsString()
  @IsNotEmpty()
  nama: string;
}

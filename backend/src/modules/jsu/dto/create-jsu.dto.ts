// src/modules/jsu/dto/create-jsu.dto.ts
import { IsString, IsNotEmpty, IsEnum, IsObject } from 'class-validator';

enum JsuType {
  STANDARD = 'STANDARD',
  INDIVIDU = 'INDIVIDU',
}

export class CreateJsuDto {
  @IsString()
  @IsNotEmpty()
  nama: string;

  @IsString()
  @IsNotEmpty()
  modulId: string;

  @IsEnum(JsuType)
  @IsNotEmpty()
  tipe: string;

  @IsObject()
  metadata: Record<string, any>;
}

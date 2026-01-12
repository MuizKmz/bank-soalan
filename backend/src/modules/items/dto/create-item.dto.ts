// src/modules/items/dto/create-item.dto.ts
import { IsString, IsNotEmpty, IsUUID, IsEnum, IsOptional } from 'class-validator';
import { ItemType, DifficultyLevel, SkillCategory } from '@prisma/client';

export class CreateItemDto {
  @IsUUID()
  @IsNotEmpty()
  modulId: string;

  @IsUUID()
  @IsOptional()
  topikId?: string;

  @IsString()
  @IsNotEmpty()
  pertanyaan: string;

  @IsEnum(ItemType)
  @IsNotEmpty()
  jenis: ItemType;

  @IsEnum(DifficultyLevel)
  @IsNotEmpty()
  tingkatKesulitan: DifficultyLevel;

  @IsEnum(SkillCategory)
  @IsNotEmpty()
  skillCategory: SkillCategory;

  @IsString()
  @IsOptional()
  jawaban?: string;

  @IsString()
  @IsOptional()
  pilihanJawaban?: string;
}

// src/modules/roles/dto/update-role.dto.ts
import { IsString, IsOptional, IsArray } from 'class-validator';

export class UpdateRoleDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  permissions?: {
    module: string;
    action: string;
  }[];
}

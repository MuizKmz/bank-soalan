// src/modules/roles/dto/assign-permission.dto.ts
import { IsEnum } from 'class-validator';
import { PermissionModule, PermissionAction } from '@prisma/client';

export class AssignPermissionDto {
  @IsEnum(PermissionModule)
  module: PermissionModule;

  @IsEnum(PermissionAction)
  action: PermissionAction;
}

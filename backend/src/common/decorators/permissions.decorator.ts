// src/common/decorators/permissions.decorator.ts
import { SetMetadata } from '@nestjs/common';
import { PermissionModule, PermissionAction } from '@prisma/client';

export interface Permission {
  module: PermissionModule;
  action: PermissionAction;
}

export const PERMISSIONS_KEY = 'permissions';
export const Permissions = (...permissions: Permission[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);

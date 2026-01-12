// src/common/guards/permissions.guard.ts
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '@/prisma/prisma.service';
import { PERMISSIONS_KEY, Permission } from '../decorators/permissions.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.get<Permission[]>(
      PERMISSIONS_KEY,
      context.getHandler(),
    );

    if (!requiredPermissions) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    // SUPER_ADMIN can access everything
    if (user.role === 'SUPER_ADMIN') {
      return true;
    }

    // Check if user has dynamic role with permissions
    if (user.roleId) {
      const userWithPermissions = await this.prisma.user.findUnique({
        where: { id: user.id },
        include: {
          dynamicRole: {
            include: {
              permissions: true,
            },
          },
        },
      });

      if (!userWithPermissions?.dynamicRole?.permissions) {
        throw new ForbiddenException('User has no permissions');
      }

      const userPermissions = userWithPermissions.dynamicRole.permissions;

      // Check if user has all required permissions
      const hasAllPermissions = requiredPermissions.every((required) =>
        userPermissions.some(
          (userPerm) =>
            userPerm.module === required.module &&
            userPerm.action === required.action,
        ),
      );

      if (!hasAllPermissions) {
        throw new ForbiddenException(
          'You do not have the required permissions for this action',
        );
      }

      return true;
    }

    throw new ForbiddenException('User has no role assigned');
  }
}

// src/modules/roles/roles.service.ts
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { AssignPermissionDto } from './dto/assign-permission.dto';
import { PermissionModule, PermissionAction } from '@prisma/client';

@Injectable()
export class RolesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.role.findMany({
      include: {
        permissions: true,
        _count: {
          select: {
            users: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const role = await this.prisma.role.findUnique({
      where: { id },
      include: {
        permissions: true,
        users: {
          select: {
            id: true,
            email: true,
            username: true,
            nama: true,
            isActive: true,
          },
        },
      },
    });

    if (!role) {
      throw new NotFoundException(`Role with ID ${id} not found`);
    }

    return role;
  }

  async create(createRoleDto: CreateRoleDto) {
    // Check if role name already exists
    const existing = await this.prisma.role.findUnique({
      where: { name: createRoleDto.name },
    });

    if (existing) {
      throw new BadRequestException('Role name already exists');
    }

    // Create role with permissions
    return this.prisma.role.create({
      data: {
        name: createRoleDto.name,
        description: createRoleDto.description,
        isSystem: createRoleDto.isSystem || false,
        permissions: createRoleDto.permissions
          ? {
              create: createRoleDto.permissions.map((perm) => ({
                module: perm.module as PermissionModule,
                action: perm.action as PermissionAction,
              })),
            }
          : undefined,
      },
      include: {
        permissions: true,
      },
    });
  }

  async update(id: string, updateRoleDto: UpdateRoleDto) {
    const role = await this.prisma.role.findUnique({
      where: { id },
    });

    if (!role) {
      throw new NotFoundException(`Role with ID ${id} not found`);
    }

    // Cannot update system roles
    if (role.isSystem) {
      throw new BadRequestException('Cannot update system roles');
    }

    // Check name uniqueness if changing
    if (updateRoleDto.name && updateRoleDto.name !== role.name) {
      const existing = await this.prisma.role.findUnique({
        where: { name: updateRoleDto.name },
      });

      if (existing) {
        throw new BadRequestException('Role name already exists');
      }
    }

    // Update role
    await this.prisma.role.update({
      where: { id },
      data: {
        name: updateRoleDto.name,
        description: updateRoleDto.description,
      },
      include: {
        permissions: true,
      },
    });

    // Update permissions if provided
    if (updateRoleDto.permissions) {
      // Delete existing permissions
      await this.prisma.rolePermission.deleteMany({
        where: { roleId: id },
      });

      // Create new permissions
      await this.prisma.rolePermission.createMany({
        data: updateRoleDto.permissions.map((perm) => ({
          roleId: id,
          module: perm.module as PermissionModule,
          action: perm.action as PermissionAction,
        })),
      });
    }

    return this.findOne(id);
  }

  async remove(id: string) {
    const role = await this.prisma.role.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            users: true,
          },
        },
      },
    });

    if (!role) {
      throw new NotFoundException(`Role with ID ${id} not found`);
    }

    // Cannot delete system roles
    if (role.isSystem) {
      throw new BadRequestException('Cannot delete system roles');
    }

    // Cannot delete roles with users
    if (role._count.users > 0) {
      throw new BadRequestException(
        `Cannot delete role with ${role._count.users} assigned users`,
      );
    }

    await this.prisma.role.delete({
      where: { id },
    });

    return { message: 'Role deleted successfully' };
  }

  async assignPermission(id: string, assignPermissionDto: AssignPermissionDto) {
    const role = await this.prisma.role.findUnique({
      where: { id },
    });

    if (!role) {
      throw new NotFoundException(`Role with ID ${id} not found`);
    }

    // Check if permission already exists
    const existing = await this.prisma.rolePermission.findUnique({
      where: {
        roleId_module_action: {
          roleId: id,
          module: assignPermissionDto.module,
          action: assignPermissionDto.action,
        },
      },
    });

    if (existing) {
      throw new BadRequestException('Permission already exists for this role');
    }

    return this.prisma.rolePermission.create({
      data: {
        roleId: id,
        module: assignPermissionDto.module,
        action: assignPermissionDto.action,
      },
    });
  }

  async removePermission(id: string, permissionId: string) {
    const permission = await this.prisma.rolePermission.findUnique({
      where: { id: permissionId },
    });

    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    if (permission.roleId !== id) {
      throw new BadRequestException('Permission does not belong to this role');
    }

    await this.prisma.rolePermission.delete({
      where: { id: permissionId },
    });

    return { message: 'Permission removed successfully' };
  }

  async getAvailablePermissions() {
    return {
      modules: Object.values(PermissionModule),
      actions: Object.values(PermissionAction),
    };
  }
}

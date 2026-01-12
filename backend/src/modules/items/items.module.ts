// src/modules/items/items.module.ts
import { Module } from '@nestjs/common';
import { ItemsService } from './items.service';
import { ItemsController } from './items.controller';
import { PrismaService } from '@/prisma/prisma.service';
import { ExportService } from '@/common/services/export.service';

@Module({
  providers: [ItemsService, PrismaService, ExportService],
  controllers: [ItemsController],
})
export class ItemsModule {}

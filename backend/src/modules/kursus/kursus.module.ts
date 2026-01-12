// src/modules/kursus/kursus.module.ts
import { Module } from '@nestjs/common';
import { KursusController } from './kursus.controller';
import { KursusService } from './kursus.service';
import { PrismaService } from '@/prisma/prisma.service';

@Module({
  controllers: [KursusController],
  providers: [KursusService, PrismaService],
  exports: [KursusService],
})
export class KursusModule {}

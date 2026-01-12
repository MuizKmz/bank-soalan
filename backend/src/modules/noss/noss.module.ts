// src/modules/noss/noss.module.ts
import { Module } from '@nestjs/common';
import { NossController } from './noss.controller';
import { NossService } from './noss.service';
import { PrismaService } from '@/prisma/prisma.service';

@Module({
  controllers: [NossController],
  providers: [NossService, PrismaService],
  exports: [NossService],
})
export class NossModule {}

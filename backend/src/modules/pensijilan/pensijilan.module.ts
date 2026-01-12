// src/modules/pensijilan/pensijilan.module.ts
import { Module } from '@nestjs/common';
import { PensijilanController } from './pensijilan.controller';
import { PensijilanService } from './pensijilan.service';
import { PrismaService } from '../../prisma/prisma.service';

@Module({
  controllers: [PensijilanController],
  providers: [PensijilanService, PrismaService],
  exports: [PensijilanService],
})
export class PensijilanModule {}

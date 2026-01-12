// src/modules/kredit/kredit.module.ts
import { Module } from '@nestjs/common';
import { KreditController } from './kredit.controller';
import { KreditService } from './kredit.service';
import { PrismaService } from '../../prisma/prisma.service';

@Module({
  controllers: [KreditController],
  providers: [KreditService, PrismaService],
  exports: [KreditService],
})
export class KreditModule {}

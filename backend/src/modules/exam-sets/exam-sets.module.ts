// src/modules/exam-sets/exam-sets.module.ts
import { Module } from '@nestjs/common';
import { ExamSetsService } from './exam-sets.service';
import { ExamSetsController } from './exam-sets.controller';
import { ExamGeneratorService } from './exam-generator.service';
import { PrismaService } from '@/prisma/prisma.service';
import { ExportService } from '@/common/services/export.service';

@Module({
  providers: [ExamSetsService, ExamGeneratorService, PrismaService, ExportService],
  controllers: [ExamSetsController],
  exports: [ExamSetsService, ExamGeneratorService],
})
export class ExamSetsModule {}

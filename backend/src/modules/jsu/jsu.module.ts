// src/modules/jsu/jsu.module.ts
import { Module } from '@nestjs/common';
import { JsuService } from './jsu.service';
import { JsuController } from './jsu.controller';
import { JsuCalculatorService } from './jsu-calculator.service';
import { JsuRulesService } from './jsu-rules.service';
import { PrismaService } from '@/prisma/prisma.service';
import { ExportService } from '@/common/services/export.service';

@Module({
  providers: [JsuService, JsuCalculatorService, JsuRulesService, PrismaService, ExportService],
  controllers: [JsuController],
  exports: [JsuService, JsuCalculatorService, JsuRulesService],
})
export class JsuModule {}

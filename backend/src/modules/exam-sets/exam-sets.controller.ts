// src/modules/exam-sets/exam-sets.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Query,
  Res,
} from '@nestjs/common';
import { Response } from 'express';
import { ExamSetsService } from './exam-sets.service';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { ExportService } from '@/common/services/export.service';

@Controller('exam-sets')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ExamSetsController {
  constructor(
    private readonly examSetsService: ExamSetsService,
    private readonly exportService: ExportService,
  ) {}

  @Post('generate')
  @Roles(UserRole.PEMBANGUN_SET_SOALAN)
  generateExamSet(
    @Body('modulId') modulId: string,
    @Body('jsuSetId') jsuSetId?: string,
  ) {
    return this.examSetsService.generateExamSet(modulId, jsuSetId);
  }

  @Get()
  findAll(@Query('skip') skip?: string, @Query('take') take?: string) {
    const skipNum = skip ? parseInt(skip, 10) : 0;
    const takeNum = take ? parseInt(take, 10) : 10;
    return this.examSetsService.findAll(skipNum, takeNum);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.examSetsService.findOne(id);
  }

  @Post(':id/upload-version')
  @Roles(UserRole.PEMBANGUN_SET_SOALAN)
  uploadVersion(
    @Param('id') id: string,
    @Body('pdfPath') pdfPath?: string,
    @Body('wordPath') wordPath?: string,
    @Body('schemePath') schemePath?: string,
  ) {
    return this.examSetsService.uploadExamSetVersion(id, pdfPath, wordPath, schemePath);
  }

  @Post(':id/finalize')
  @Roles(UserRole.PEMBANGUN_SET_SOALAN)
  finalizeExamSet(@Param('id') id: string) {
    return this.examSetsService.finalizeExamSet(id);
  }

  @Post(':id/archive')
  @Roles(UserRole.ADMIN)
  archiveExamSet(@Param('id') id: string) {
    return this.examSetsService.archiveExamSet(id);
  }

  @Get(':id/export/excel')
  async exportExcel(@Param('id') id: string, @Res() res: Response) {
    const examSet = await this.examSetsService.findOne(id);
    const buffer = await this.exportService.exportExamSetToExcel(examSet);
    res.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename=exam-set-${id}.xlsx`,
    });
    res.send(buffer);
  }
}

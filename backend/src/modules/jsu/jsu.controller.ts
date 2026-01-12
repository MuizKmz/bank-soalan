// src/modules/jsu/jsu.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  UseGuards,
  Query,
  Res,
} from '@nestjs/common';
import { Response } from 'express';
import { JsuService } from './jsu.service';
import { CreateJsuDto } from './dto/create-jsu.dto';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { ExportService } from '@/common/services/export.service';

@Controller('jsu-sets')
@UseGuards(JwtAuthGuard, RolesGuard)
export class JsuController {
  constructor(
    private readonly jsuService: JsuService,
    private readonly exportService: ExportService,
  ) {}

  @Post()
  @Roles(UserRole.PEMBANGUN_JSU)
  create(@Body() createJsuDto: CreateJsuDto) {
    return this.jsuService.createJsuSet(createJsuDto);
  }

  @Get()
  findAll(
    @Query('modulId') modulId?: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    if (modulId) {
      return this.jsuService.findAllByModul(modulId);
    }
    
    const skipNum = skip ? parseInt(skip, 10) : 0;
    const takeNum = take ? parseInt(take, 10) : 10;
    
    return this.jsuService.findAll(skipNum, takeNum);
  }

  @Get('calculate/:modulId/:jsuType')
  @Roles(UserRole.PEMBANGUN_JSU, UserRole.ADMIN)
  calculateJsu(
    @Param('modulId') modulId: string,
    @Param('jsuType') jsuType: 'STANDARD' | 'INDIVIDU',
  ): Promise<any> {
    return this.jsuService.generateJsuWithCalculation(modulId, jsuType);
  }

  @Get('rules/:modulId/:jsuType')
  async getJsuRules(
    @Param('modulId') modulId: string,
    @Param('jsuType') jsuType: 'STANDARD' | 'INDIVIDU',
  ) {
    return this.jsuService.getJsuRulesForModule(modulId, jsuType);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.jsuService.findOne(id);
  }

  @Put(':id')
  @Roles(UserRole.PEMBANGUN_JSU)
  update(@Param('id') id: string, @Body() updateData: any) {
    return this.jsuService.updateJsuSet(id, updateData);
  }

  @Post(':id/approve')
  @Roles(UserRole.ADMIN)
  approveJsuSet(@Param('id') id: string) {
    return this.jsuService.approveJsuSet(id);
  }

  @Delete(':id')
  @Roles(UserRole.PEMBANGUN_JSU, UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.jsuService.deleteJsuSet(id);
  }

  @Get(':id/export/word')
  async exportWord(@Param('id') id: string, @Res() res: Response) {
    const jsu = await this.jsuService.findOne(id);
    const buffer = await this.exportService.exportJsuToWord(jsu);
    
    res.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': `attachment; filename="JSU-${jsu.modul?.kod || id}.docx"`,
    });
    res.send(buffer);
  }

  @Get(':id/export/pdf')
  async exportPdf(@Param('id') id: string, @Res() res: Response) {
    const jsu = await this.jsuService.findOne(id);
    const buffer = await this.exportService.exportJsuToPdf(jsu);
    
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="JSU-${jsu.modul?.kod || id}.pdf"`,
    });
    res.send(buffer);
  }
}

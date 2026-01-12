// src/modules/kursus/kursus.controller.ts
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
} from '@nestjs/common';
import { KursusService } from './kursus.service';
import { CreateKursusDto } from './dto/create-kursus.dto';
import { UpdateKursusDto } from './dto/update-kursus.dto';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@Controller('kursus')
@UseGuards(JwtAuthGuard, RolesGuard)
export class KursusController {
  constructor(private readonly kursusService: KursusService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  create(@Body() createKursusDto: CreateKursusDto) {
    return this.kursusService.create(createKursusDto);
  }

  @Get()
  findAll(
    @Query('skip') skip?: string,
    @Query('take') take?: string,
    @Query('nossId') nossId?: string,
  ) {
    const skipNum = skip ? parseInt(skip, 10) : 0;
    const takeNum = take ? parseInt(take, 10) : 10;
    return this.kursusService.findAll(skipNum, takeNum, nossId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.kursusService.findOne(id);
  }

  @Put(':id')
  @Roles(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() updateKursusDto: UpdateKursusDto) {
    return this.kursusService.update(id, updateKursusDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.kursusService.remove(id);
  }
}

// src/modules/modul/modul.controller.ts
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
import { ModulService } from './modul.service';
import { CreateModulDto } from './dto/create-modul.dto';
import { UpdateModulDto } from './dto/update-modul.dto';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@Controller('moduls')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ModulController {
  constructor(private readonly modulService: ModulService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  create(@Body() createModulDto: CreateModulDto) {
    return this.modulService.create(createModulDto);
  }

  @Get()
  findAll(
    @Query('skip') skip?: string,
    @Query('take') take?: string,
    @Query('kursusId') kursusId?: string,
  ) {
    const skipNum = skip ? parseInt(skip, 10) : 0;
    const takeNum = take ? parseInt(take, 10) : 10;
    return this.modulService.findAll(skipNum, takeNum, kursusId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.modulService.findOne(id);
  }

  @Put(':id')
  @Roles(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() updateModulDto: UpdateModulDto) {
    return this.modulService.update(id, updateModulDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.modulService.remove(id);
  }

  @Post(':modulId/assign-lecturer/:userId')
  @Roles(UserRole.ADMIN)
  assignLecturer(@Param('modulId') modulId: string, @Param('userId') userId: string) {
    return this.modulService.assignLecturer(modulId, userId);
  }

  @Delete(':modulId/remove-lecturer/:userId')
  @Roles(UserRole.ADMIN)
  removeLecturerAssignment(
    @Param('modulId') modulId: string,
    @Param('userId') userId: string,
  ) {
    return this.modulService.removeLecturerAssignment(modulId, userId);
  }
}

// src/modules/topik/topik.controller.ts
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
import { TopikService } from './topik.service';
import { CreateTopikDto } from './dto/create-topik.dto';
import { UpdateTopikDto } from './dto/update-topik.dto';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@Controller('topik')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TopikController {
  constructor(private readonly topikService: TopikService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.PEMBANGUN_JSU)
  create(@Body() createTopikDto: CreateTopikDto) {
    return this.topikService.create(createTopikDto);
  }

  @Get()
  findAll(
    @Query('skip') skip?: string,
    @Query('take') take?: string,
    @Query('modulId') modulId?: string,
  ) {
    const skipNum = skip ? parseInt(skip, 10) : 0;
    const takeNum = take ? parseInt(take, 10) : 10;
    return this.topikService.findAll(skipNum, takeNum, modulId);
  }

  @Get('modul/:modulId')
  findByModul(@Param('modulId') modulId: string) {
    return this.topikService.findByModul(modulId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.topikService.findOne(id);
  }

  @Put(':id')
  @Roles(UserRole.ADMIN, UserRole.PEMBANGUN_JSU)
  update(@Param('id') id: string, @Body() updateTopikDto: UpdateTopikDto) {
    return this.topikService.update(id, updateTopikDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.PEMBANGUN_JSU)
  remove(@Param('id') id: string) {
    return this.topikService.remove(id);
  }
}

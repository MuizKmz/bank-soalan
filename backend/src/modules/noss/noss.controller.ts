// src/modules/noss/noss.controller.ts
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
import { NossService } from './noss.service';
import { CreateNossDto } from './dto/create-noss.dto';
import { UpdateNossDto } from './dto/update-noss.dto';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@Controller('noss')
@UseGuards(JwtAuthGuard, RolesGuard)
export class NossController {
  constructor(private readonly nossService: NossService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  create(@Body() createNossDto: CreateNossDto) {
    return this.nossService.create(createNossDto);
  }

  @Get()
  findAll(
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    const skipNum = skip ? parseInt(skip, 10) : 0;
    const takeNum = take ? parseInt(take, 10) : 10;
    return this.nossService.findAll(skipNum, takeNum);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.nossService.findOne(id);
  }

  @Put(':id')
  @Roles(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() updateNossDto: UpdateNossDto) {
    return this.nossService.update(id, updateNossDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.nossService.remove(id);
  }
}

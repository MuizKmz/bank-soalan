// src/modules/pensijilan/pensijilan.controller.ts
import { Controller, Get, Query } from '@nestjs/common';
import { PensijilanService } from './pensijilan.service';

@Controller('pensijilan')
export class PensijilanController {
  constructor(private readonly pensijilanService: PensijilanService) {}

  @Get()
  findAll(
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    const skipNum = skip ? parseInt(skip, 10) : 0;
    const takeNum = take ? parseInt(take, 10) : 100;
    return this.pensijilanService.findAll(skipNum, takeNum);
  }
}

// src/modules/kredit/kredit.controller.ts
import { Controller, Get, Query } from '@nestjs/common';
import { KreditService } from './kredit.service';

@Controller('kredit')
export class KreditController {
  constructor(private readonly kreditService: KreditService) {}

  @Get()
  findAll(
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    const skipNum = skip ? parseInt(skip, 10) : 0;
    const takeNum = take ? parseInt(take, 10) : 100;
    return this.kreditService.findAll(skipNum, takeNum);
  }
}

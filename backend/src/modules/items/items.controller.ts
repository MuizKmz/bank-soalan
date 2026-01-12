// src/modules/items/items.controller.ts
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
import { ItemsService } from './items.service';
import { CreateItemDto } from './dto/create-item.dto';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { CurrentUser } from '@/common/decorators/current-user.decorator';
import { UserRole, ItemStatus } from '@prisma/client';
import { ExportService } from '@/common/services/export.service';

@Controller('items')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ItemsController {
  constructor(
    private readonly itemsService: ItemsService,
    private readonly exportService: ExportService,
  ) {}

  @Post()
  @Roles(UserRole.PEMBANGUN_ITEM_SOALAN)
  create(@Body() createItemDto: CreateItemDto) {
    return this.itemsService.createItem(createItemDto);
  }

  @Get()
  findAll(
    @Query('skip') skip?: string,
    @Query('take') take?: string,
    @Query('modulId') modulId?: string,
    @Query('status') status?: ItemStatus,
    @Query('topikId') topikId?: string,
    @Query('tingkatKesulitan') tingkatKesulitan?: string,
    @Query('skillCategory') skillCategory?: string,
    @Query('jenis') jenis?: string,
    @Query('search') searchQuery?: string,
  ) {
    const skipNum = skip ? parseInt(skip, 10) : 0;
    const takeNum = take ? parseInt(take, 10) : 10;
    return this.itemsService.findAll(
      skipNum,
      takeNum,
      modulId,
      status,
      topikId,
      tingkatKesulitan,
      skillCategory,
      jenis,
      searchQuery,
    );
  }

  @Post('bulk')
  @Roles(UserRole.PEMBANGUN_ITEM_SOALAN)
  bulkCreate(@Body('items') items: CreateItemDto[]) {
    return this.itemsService.bulkCreateItems(items);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.itemsService.findOne(id);
  }

  @Put(':id')
  @Roles(UserRole.PEMBANGUN_ITEM_SOALAN)
  update(@Param('id') id: string, @Body() updateData: any) {
    return this.itemsService.updateItem(id, updateData);
  }

  @Post(':id/submit-review')
  @Roles(UserRole.PEMBANGUN_ITEM_SOALAN)
  submitForReview(@Param('id') id: string) {
    return this.itemsService.submitForReview(id);
  }

  @Post(':id/approve')
  @Roles(UserRole.PENGAJAR_VALIDATOR)
  approveItem(@Param('id') id: string) {
    return this.itemsService.approveItem(id);
  }

  @Post(':id/reject')
  @Roles(UserRole.PENGAJAR_VALIDATOR)
  rejectItem(@Param('id') id: string) {
    return this.itemsService.rejectItem(id);
  }

  @Post(':id/comment')
  @Roles(UserRole.PENGAJAR_VALIDATOR)
  addComment(
    @Param('id') itemId: string,
    @Body('komentar') komentar: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.itemsService.addComment(itemId, userId, komentar);
  }

  @Delete(':id')
  @Roles(UserRole.PEMBANGUN_ITEM_SOALAN)
  delete(@Param('id') id: string) {
    return this.itemsService.deleteItem(id);
  }

  @Get('export/excel')
  async exportExcel(@Res() res: Response) {
    const items = await this.itemsService.findAll(0, 10000);
    const buffer = await this.exportService.exportItemBankToExcel(items.data);
    res.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename=item-bank.xlsx',
    });
    res.send(buffer);
  }
}

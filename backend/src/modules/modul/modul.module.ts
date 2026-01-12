// src/modules/modul/modul.module.ts
import { Module } from '@nestjs/common';
import { ModulService } from './modul.service';
import { ModulController } from './modul.controller';
import { PrismaService } from '@/prisma/prisma.service';
import { JsuModule } from '../jsu/jsu.module';

@Module({
  imports: [JsuModule],
  providers: [ModulService, PrismaService],
  controllers: [ModulController],
})
export class ModulModule {}

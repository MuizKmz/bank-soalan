// src/modules/topik/topik.module.ts
import { Module } from '@nestjs/common';
import { TopikController } from './topik.controller';
import { TopikService } from './topik.service';
import { PrismaService } from '@/prisma/prisma.service';
import { JsuModule } from '../jsu/jsu.module';

@Module({
  imports: [JsuModule],
  controllers: [TopikController],
  providers: [TopikService, PrismaService],
  exports: [TopikService],
})
export class TopikModule {}

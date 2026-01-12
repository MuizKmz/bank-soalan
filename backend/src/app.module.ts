// src/app.module.ts
import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ModulModule } from './modules/modul/modul.module';
import { JsuModule } from './modules/jsu/jsu.module';
import { ItemsModule } from './modules/items/items.module';
import { ExamSetsModule } from './modules/exam-sets/exam-sets.module';
import { KursusModule } from './modules/kursus/kursus.module';
import { NossModule } from './modules/noss/noss.module';
import { TopikModule } from './modules/topik/topik.module';
import { PensijilanModule } from './modules/pensijilan/pensijilan.module';
import { KreditModule } from './modules/kredit/kredit.module';
import { UsersModule } from './modules/users/users.module';
import { RolesModule } from './modules/roles/roles.module';
import { PrismaService } from './prisma/prisma.service';

@Module({
  imports: [
    AuthModule,
    UsersModule,
    RolesModule,
    ModulModule,
    JsuModule,
    ItemsModule,
    ExamSetsModule,
    KursusModule,
    NossModule,
    TopikModule,
    PensijilanModule,
    KreditModule,
  ],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {}

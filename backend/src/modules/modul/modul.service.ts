// src/modules/modul/modul.service.ts
import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateModulDto } from './dto/create-modul.dto';
import { UpdateModulDto } from './dto/update-modul.dto';
import { JsuRulesService } from '../jsu/jsu-rules.service';

@Injectable()
export class ModulService {
  constructor(
    private prisma: PrismaService,
    private jsuRulesService: JsuRulesService,
  ) {}

  /**
   * Apply JSU calculation rules to modul data
   * Adds calculated question counts and exam duration based on pensijilan + kredit
   */
  private applyJsuRulesToModul(modul: any) {
    if (modul.pensijilan?.jenis && modul.kredit?.jumlahKredit) {
      const jsuRules = this.jsuRulesService.getStandardRules(
        modul.pensijilan.jenis,
        modul.kredit.jumlahKredit,
      );
      
      // Add calculated JSU values to the response
      const totalQuestions = jsuRules.objektif + jsuRules.subjektif + jsuRules.esei;
      modul.kredit = {
        ...modul.kredit,
        // Add calculated fields (not in database)
        bilanganSoalan: totalQuestions,
        waktuUjian: jsuRules.examDuration,
        jenisSoalan: JSON.stringify({
          OBJEKTIF: jsuRules.objektif,
          SUBJEKTIF: jsuRules.subjektif,
          ESEI: jsuRules.esei,
        }),
      };
    }
    return modul;
  }

  async create(createModulDto: CreateModulDto) {
    const { kod, nama, learningOutcome, kursusId, pensijilianId, kreditId } = createModulDto;

    // Verify kursus exists
    const kursus = await this.prisma.kursus.findUnique({
      where: { id: kursusId },
    });
    if (!kursus) throw new NotFoundException('Kursus not found');

    // Verify pensijilan exists
    const pensijilan = await this.prisma.pensijilan.findUnique({
      where: { id: pensijilianId },
    });
    if (!pensijilan) throw new NotFoundException('Pensijilan not found');

    // Verify kredit exists
    const kredit = await this.prisma.kredit.findUnique({
      where: { id: kreditId },
    });
    if (!kredit) throw new NotFoundException('Kredit not found');

    // Check if modul kod already exists
    const existingModul = await this.prisma.modul.findUnique({
      where: { kod },
    });
    if (existingModul) throw new BadRequestException('Modul kod already exists');

    const modul = await this.prisma.modul.create({
      data: {
        kod,
        nama,
        learningOutcome,
        kursusId,
        pensijilianId,
        kreditId,
      },
      include: {
        kursus: true,
        pensijilan: true,
        kredit: true,
      },
    });

    return this.applyJsuRulesToModul(modul);
  }

  async findAll(skip = 0, take = 10, kursusId?: string) {
    const where = kursusId ? { kursusId } : {};

    const [moduls, total] = await Promise.all([
      this.prisma.modul.findMany({
        where,
        skip,
        take,
        include: {
          kursus: true,
          pensijilan: true,
          kredit: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.modul.count({ where }),
    ]);

    // Apply JSU rules to calculate correct bilanganSoalan for each modul
    const modulsWithJsuRules = moduls.map(modul => this.applyJsuRulesToModul(modul));

    return {
      data: modulsWithJsuRules,
      total,
      skip,
      take,
    };
  }

  async findOne(id: string) {
    const modul = await this.prisma.modul.findUnique({
      where: { id },
      include: {
        kursus: true,
        pensijilan: true,
        kredit: true,
        assignments: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                nama: true,
                role: true,
              },
            },
          },
        },
        topics: true,
      },
    });

    if (!modul) throw new NotFoundException('Modul not found');
    return this.applyJsuRulesToModul(modul);
  }

  async update(id: string, updateModulDto: UpdateModulDto) {
    await this.findOne(id);

    const modul = await this.prisma.modul.update({
      where: { id },
      data: updateModulDto,
      include: {
        kursus: true,
        pensijilan: true,
        kredit: true,
      },
    });

    return this.applyJsuRulesToModul(modul);
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.modul.delete({
      where: { id },
    });
  }

  async assignLecturer(modulId: string, userId: string) {
    await this.findOne(modulId);

    // Check if user exists
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) throw new NotFoundException('User not found');

    // Check if assignment already exists
    const existing = await this.prisma.modulAssignment.findUnique({
      where: {
        modulId_userId: {
          modulId,
          userId,
        },
      },
    });

    if (existing) throw new BadRequestException('User already assigned to this modul');

    return this.prisma.modulAssignment.create({
      data: {
        modulId,
        userId,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            nama: true,
            role: true,
          },
        },
      },
    });
  }

  async removeLecturerAssignment(modulId: string, userId: string) {
    return this.prisma.modulAssignment.delete({
      where: {
        modulId_userId: {
          modulId,
          userId,
        },
      },
    });
  }
}

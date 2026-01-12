// src/modules/jsu/jsu.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateJsuDto } from './dto/create-jsu.dto';
import { JsuCalculatorService } from './jsu-calculator.service';
import { JsuRulesService } from './jsu-rules.service';

@Injectable()
export class JsuService {
  constructor(
    private prisma: PrismaService,
    private jsuCalculator: JsuCalculatorService,
    private jsuRulesService: JsuRulesService,
  ) {}

  async createJsuSet(createJsuDto: CreateJsuDto) {
    const { nama, modulId, tipe, metadata } = createJsuDto;

    // Verify modul exists
    const modul = await this.prisma.modul.findUnique({
      where: { id: modulId },
      include: {
        pensijilan: true,
        kredit: true,
      },
    });
    if (!modul) throw new NotFoundException('Modul not found');

    // Check for duplicate (only one STANDARD and one INDIVIDU per module)
    const existing = await this.prisma.jsuSet.findFirst({
      where: {
        modulId,
        tipe,
      },
    });

    if (existing) {
      throw new BadRequestException(
        `JSU ${tipe} already exists for this module`,
      );
    }

    return this.prisma.jsuSet.create({
      data: {
        nama,
        modulId,
        kursusId: modul.kursusId,
        tipe,
        metadata: JSON.stringify(metadata),
        status: 'DRAFT',
      },
      include: {
        modul: true,
        kursus: true,
      },
    });
  }

  /**
   * Generate JSU with auto-calculation
   */
  async generateJsuWithCalculation(modulId: string, jsuType: 'STANDARD' | 'INDIVIDU'): Promise<any> {
    const modul = await this.prisma.modul.findUnique({
      where: { id: modulId },
      include: {
        pensijilan: true,
        kredit: true,
        topics: true,
      },
    });

    if (!modul) throw new NotFoundException('Modul not found');

    // Get topic weightages
    const topicWeightages = modul.topics.map((t) => ({
      topikId: t.id,
      nama: t.nama,
      pemberat: t.pemberat,
    }));

    // Validate topics sum to 100%
    const totalWeight = topicWeightages.reduce((sum, t) => sum + t.pemberat, 0);
    if (totalWeight !== 100) {
      throw new BadRequestException(
        `Topic weightages must sum to 100%. Current: ${totalWeight}%`,
      );
    }

    // Generate JSU breakdown
    const jsuBreakdown = this.jsuCalculator.generateJsuBreakdown(
      modul.pensijilan.jenis,
      modul.kredit.jumlahKredit,
      topicWeightages,
      jsuType,
    );

    return jsuBreakdown;
  }

  async findAll(skip = 0, take = 10) {
    const [data, total] = await Promise.all([
      this.prisma.jsuSet.findMany({
        skip,
        take,
        include: {
          modul: {
            include: {
              pensijilan: true,
              kredit: true,
            },
          },
          kursus: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.jsuSet.count(),
    ]);

    return { data, total };
  }

  async findAllByModul(modulId: string) {
    return this.prisma.jsuSet.findMany({
      where: { modulId },
      include: {
        modul: true,
        kursus: true,
      },
    });
  }

  async findOne(id: string) {
    const jsuSet = await this.prisma.jsuSet.findUnique({
      where: { id },
      include: {
        modul: true,
        kursus: true,
      },
    });

    if (!jsuSet) throw new NotFoundException('JSU Set not found');
    return jsuSet;
  }

  async updateJsuSet(id: string, updateData: any) {
    await this.findOne(id);

    return this.prisma.jsuSet.update({
      where: { id },
      data: {
        ...updateData,
        metadata:
          updateData.metadata && typeof updateData.metadata === 'object'
            ? JSON.stringify(updateData.metadata)
            : updateData.metadata,
      },
      include: {
        modul: true,
        kursus: true,
      },
    });
  }

  async approveJsuSet(id: string) {
    await this.findOne(id);

    return this.prisma.jsuSet.update({
      where: { id },
      data: { status: 'APPROVED' },
    });
  }

  async deleteJsuSet(id: string) {
    await this.findOne(id);

    return this.prisma.jsuSet.delete({
      where: { id },
    });
  }

  async getJsuRulesForModule(modulId: string, jsuType: 'STANDARD' | 'INDIVIDU') {
    const modul = await this.prisma.modul.findUnique({
      where: { id: modulId },
      include: {
        pensijilan: true,
        kredit: true,
      },
    });

    if (!modul) {
      throw new NotFoundException('Module not found');
    }

    const pensijilan = modul.pensijilan.jenis;
    const kredit = modul.kredit.jumlahKredit;

    const rules = jsuType === 'STANDARD'
      ? this.jsuRulesService.getStandardRules(pensijilan, kredit)
      : this.jsuRulesService.getIndividuRules(pensijilan, kredit);

    return {
      modulId,
      modulKod: modul.kod,
      modulNama: modul.nama,
      pensijilan,
      kredit,
      jsuType,
      rules,
      summary: this.jsuRulesService.getRulesSummary(pensijilan, kredit, jsuType),
    };
  }
}

// src/modules/topik/topik.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateTopikDto } from './dto/create-topik.dto';
import { UpdateTopikDto } from './dto/update-topik.dto';
import { JsuRulesService } from '../jsu/jsu-rules.service';

@Injectable()
export class TopikService {
  constructor(
    private prisma: PrismaService,
    private jsuRulesService: JsuRulesService,
  ) {}

  async create(createTopikDto: CreateTopikDto) {
    // Get module to check total question limit and JSU rules
    const modul = await this.prisma.modul.findUnique({
      where: { id: createTopikDto.modulId },
      include: {
        kredit: true,
        pensijilan: true,
      },
    });

    if (!modul) {
      throw new NotFoundException('Module not found');
    }

    // Get existing topics for this module
    const existing = await this.prisma.topik.findMany({
      where: { modulId: createTopikDto.modulId },
    });

    // Get JSU Standard rules for this module
    const jsuRules = this.jsuRulesService.getStandardRules(
      modul.pensijilan.jenis,
      modul.kredit.jumlahKredit,
    );

    // Group existing topics by jenisSoalan type
    const topicsByType = {
      OBJEKTIF: existing.filter(t => t.jenisSoalan === 'OBJEKTIF'),
      SUBJEKTIF: existing.filter(t => t.jenisSoalan === 'SUBJEKTIF'),
      ESEI: existing.filter(t => t.jenisSoalan === 'ESEI'),
    };

    // Calculate used questions for each type
    const usedByType = {
      OBJEKTIF: topicsByType.OBJEKTIF.reduce((sum, t) => sum + t.bilSoalan, 0),
      SUBJEKTIF: topicsByType.SUBJEKTIF.reduce((sum, t) => sum + t.bilSoalan, 0),
      ESEI: topicsByType.ESEI.reduce((sum, t) => sum + t.bilSoalan, 0),
    };

    // JSU rules allowed questions per type
    const allowedByType = {
      OBJEKTIF: jsuRules.objektif,
      SUBJEKTIF: jsuRules.subjektif,
      ESEI: jsuRules.esei,
    };

    // Check if adding this topic would exceed JSU rules for its type
    const newTotalForType = usedByType[createTopikDto.jenisSoalan] + createTopikDto.bilSoalan;
    const allowedForType = allowedByType[createTopikDto.jenisSoalan];

    if (newTotalForType > allowedForType) {
      throw new BadRequestException(
        `Cannot add ${createTopikDto.bilSoalan} ${createTopikDto.jenisSoalan} question(s). ` +
        `Already allocated: ${usedByType[createTopikDto.jenisSoalan]}, ` +
        `JSU rules allow only ${allowedForType} ${createTopikDto.jenisSoalan} question(s) ` +
        `for ${modul.pensijilan.jenis} ${modul.kredit.jumlahKredit}-credit modules.`
      );
    }

    // Validate total bilSoalan doesn't exceed module's total questions (from JSU rules)
    const totalExistingQuestions = existing.reduce((sum, t) => sum + t.bilSoalan, 0);
    const moduleMaxQuestions = jsuRules.totalQuestions;

    if (totalExistingQuestions + createTopikDto.bilSoalan > moduleMaxQuestions) {
      throw new BadRequestException(
        `Total questions cannot exceed ${moduleMaxQuestions}. Current: ${totalExistingQuestions}, Trying to add: ${createTopikDto.bilSoalan}`
      );
    }

    // Validate total weightage doesn't exceed 100%
    const totalExistingWeight = existing.reduce((sum, t) => sum + t.pemberat, 0);
    
    if (totalExistingWeight + createTopikDto.pemberat > 100) {
      throw new BadRequestException(
        `Total weightage cannot exceed 100%. Current: ${totalExistingWeight}%, Trying to add: ${createTopikDto.pemberat}%`
      );
    }

    return this.prisma.topik.create({
      data: createTopikDto,
      include: {
        modul: true,
      },
    });
  }

  async findAll(skip: number = 0, take: number = 10, modulId?: string) {
    const where = modulId ? { modulId } : {};

    const [data, total] = await Promise.all([
      this.prisma.topik.findMany({
        where,
        skip: Number(skip),
        take: Number(take),
        include: {
          modul: {
            select: {
              id: true,
              kod: true,
              nama: true,
            },
          },
        },
        orderBy: { pemberat: 'desc' },
      }),
      this.prisma.topik.count({ where }),
    ]);

    return { data, total, skip, take };
  }

  async findByModul(modulId: string) {
    const topics = await this.prisma.topik.findMany({
      where: { modulId },
      orderBy: { pemberat: 'desc' },
    });

    const totalWeight = topics.reduce((sum, t) => sum + t.pemberat, 0);

    return {
      topics,
      totalWeight,
      isComplete: totalWeight === 100,
    };
  }

  async findOne(id: string) {
    const topik = await this.prisma.topik.findUnique({
      where: { id },
      include: {
        modul: true,
      },
    });

    if (!topik) {
      throw new NotFoundException('Topik not found');
    }

    return topik;
  }

  async update(id: string, updateTopikDto: UpdateTopikDto) {
    const topik = await this.findOne(id);

    if (updateTopikDto.pemberat) {
      const otherTopics = await this.prisma.topik.findMany({
        where: {
          modulId: topik.modulId,
          NOT: { id },
        },
      });

      const totalOtherWeight = otherTopics.reduce((sum, t) => sum + t.pemberat, 0);
      
      if (totalOtherWeight + updateTopikDto.pemberat > 100) {
        throw new BadRequestException(
          `Total weightage cannot exceed 100%. Current other topics: ${totalOtherWeight}%, Trying to set: ${updateTopikDto.pemberat}%`
        );
      }
    }

    return this.prisma.topik.update({
      where: { id },
      data: updateTopikDto,
      include: {
        modul: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.topik.delete({
      where: { id },
    });
  }
}

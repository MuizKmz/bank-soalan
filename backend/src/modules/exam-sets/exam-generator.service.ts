// src/modules/exam-sets/exam-generator.service.ts
import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';

interface GenerationCriteria {
  modulId: string;
  jsuSetId?: string;
  distribution: {
    OBJEKTIF: number;
    SUBJEKTIF: number;
    ESEI: number;
  };
  difficultyDistribution: {
    RENDAH: number;
    SEDERHANA: number;
    TINGGI: number;
  };
  topicDistribution?: {
    topikId: string;
    count: number;
  }[];
}

@Injectable()
export class ExamGeneratorService {
  constructor(private prisma: PrismaService) {}

  /**
   * Intelligently generate exam set based on JSU rules
   */
  async generateExamSet(criteria: GenerationCriteria, _setName: string) {
    const { modulId, distribution, difficultyDistribution, topicDistribution } = criteria;

    // Fetch all approved items for this module
    const availableItems = await this.prisma.itemBank.findMany({
      where: {
        modulId,
        status: 'APPROVED',
      },
    });

    if (availableItems.length === 0) {
      throw new BadRequestException('No approved items available for this module');
    }

    const selectedItems = [];

    // Select OBJEKTIF questions
    if (distribution.OBJEKTIF > 0) {
      const objektifItems = await this.selectItems(
        availableItems.filter((i) => i.jenis === 'OBJEKTIF'),
        distribution.OBJEKTIF,
        difficultyDistribution,
        topicDistribution,
      );
      selectedItems.push(...objektifItems);
    }

    // Select SUBJEKTIF questions
    if (distribution.SUBJEKTIF > 0) {
      const subjektifItems = await this.selectItems(
        availableItems.filter((i) => i.jenis === 'SUBJEKTIF'),
        distribution.SUBJEKTIF,
        difficultyDistribution,
        topicDistribution,
      );
      selectedItems.push(...subjektifItems);
    }

    // Select ESEI questions
    if (distribution.ESEI > 0) {
      const eseiItems = await this.selectItems(
        availableItems.filter((i) => i.jenis === 'ESEI'),
        distribution.ESEI,
        difficultyDistribution,
        topicDistribution,
      );
      selectedItems.push(...eseiItems);
    }

    // Validate selection
    if (selectedItems.length === 0) {
      throw new BadRequestException('Failed to generate exam set with given criteria');
    }

    return {
      selectedItems,
      totalSelected: selectedItems.length,
      distribution: {
        OBJEKTIF: selectedItems.filter((i) => i.jenis === 'OBJEKTIF').length,
        SUBJEKTIF: selectedItems.filter((i) => i.jenis === 'SUBJEKTIF').length,
        ESEI: selectedItems.filter((i) => i.jenis === 'ESEI').length,
      },
      difficultyActual: {
        RENDAH: selectedItems.filter((i) => i.tingkatKesulitan === 'RENDAH').length,
        SEDERHANA: selectedItems.filter((i) => i.tingkatKesulitan === 'SEDERHANA').length,
        TINGGI: selectedItems.filter((i) => i.tingkatKesulitan === 'TINGGI').length,
      },
    };
  }

  /**
   * Smart item selection algorithm
   */
  private async selectItems(
    items: any[],
    count: number,
    difficultyDistribution: { RENDAH: number; SEDERHANA: number; TINGGI: number },
    _topicDistribution?: { topikId: string; count: number }[],
  ) {
    const selected = [];

    // Calculate target counts for each difficulty
    const totalDifficulty = difficultyDistribution.RENDAH + difficultyDistribution.SEDERHANA + difficultyDistribution.TINGGI;
    const rendahTarget = Math.round((count * difficultyDistribution.RENDAH) / totalDifficulty);
    const sederhanaTarget = Math.round((count * difficultyDistribution.SEDERHANA) / totalDifficulty);
    const tinggiTarget = count - rendahTarget - sederhanaTarget;

    // Separate items by difficulty
    const rendahItems = items.filter((i) => i.tingkatKesulitan === 'RENDAH');
    const sederhanaItems = items.filter((i) => i.tingkatKesulitan === 'SEDERHANA');
    const tinggiItems = items.filter((i) => i.tingkatKesulitan === 'TINGGI');

    // Randomly select from each difficulty level
    selected.push(...this.randomSelect(rendahItems, Math.min(rendahTarget, rendahItems.length)));
    selected.push(...this.randomSelect(sederhanaItems, Math.min(sederhanaTarget, sederhanaItems.length)));
    selected.push(...this.randomSelect(tinggiItems, Math.min(tinggiTarget, tinggiItems.length)));

    // If we don't have enough items, fill from remaining
    if (selected.length < count) {
      const remaining = items.filter((i) => !selected.includes(i));
      selected.push(...this.randomSelect(remaining, count - selected.length));
    }

    return selected;
  }

  /**
   * Randomly select N items from array
   */
  private randomSelect(items: any[], count: number) {
    const shuffled = [...items].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }

  /**
   * Generate multiple exam set versions (A, B, C)
   */
  async generateMultipleVersions(
    criteria: GenerationCriteria,
    baseName: string,
    versions: number = 3,
  ) {
    const results = [];

    for (let i = 0; i < versions; i++) {
      const versionName = `${baseName} - Version ${String.fromCharCode(65 + i)}`; // A, B, C...
      const examSet = await this.generateExamSet(criteria, versionName);
      results.push({
        version: String.fromCharCode(65 + i),
        name: versionName,
        ...examSet,
      });
    }

    return {
      versions: results.length,
      examSets: results,
    };
  }
}

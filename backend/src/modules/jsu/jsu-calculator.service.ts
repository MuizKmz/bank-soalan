// src/modules/jsu/jsu-calculator.service.ts
import { Injectable } from '@nestjs/common';
import { JenisPensijilan } from '@prisma/client';

interface QuestionDistribution {
  OBJEKTIF: number;
  SUBJEKTIF: number;
  ESEI: number;
}

interface DifficultyDistribution {
  RENDAH: number;    // 50%
  SEDERHANA: number; // 30%
  TINGGI: number;    // 20%
}

export interface SkillDistribution {
  FAKTA_TEORI: number;
  PROSEDUR: number;
  SIKAP_KESELAMATAN: number;
}

interface JsuStandardCalculation {
  pensijilan: JenisPensijilan;
  kredit: number;
  totalSoalan: number;
  questionDistribution: QuestionDistribution;
  waktuUjian: number; // in minutes
  difficultyDistribution: DifficultyDistribution;
  skillDistribution: SkillDistribution;
}

interface JsuIndividuCalculation extends JsuStandardCalculation {
  multiplier: number; // Always 2x for Individu
}

@Injectable()
export class JsuCalculatorService {
  /**
   * Calculate JSU Standard Distribution
   * Based on Pensijilan and Kredit
   */
  calculateJsuStandard(
    pensijilan: JenisPensijilan,
    kredit: number,
  ): JsuStandardCalculation {
    let questionDist: QuestionDistribution;
    let waktuUjian: number;
    let totalSoalan: number;

    // Apply distribution rules based on Pensijilan and Kredit
    if (pensijilan === 'SIJIL') {
      if (kredit <= 3) {
        totalSoalan = 20;
        questionDist = { OBJEKTIF: 20, SUBJEKTIF: 0, ESEI: 0 };
        waktuUjian = 30;
      } else if (kredit === 4) {
        totalSoalan = 30;
        questionDist = { OBJEKTIF: 30, SUBJEKTIF: 0, ESEI: 0 };
        waktuUjian = 45;
      } else {
        totalSoalan = 30;
        questionDist = { OBJEKTIF: 30, SUBJEKTIF: 0, ESEI: 0 };
        waktuUjian = 45;
      }
    } else if (pensijilan === 'DIPLOMA') {
      if (kredit <= 3) {
        totalSoalan = 41;
        questionDist = { OBJEKTIF: 40, SUBJEKTIF: 1, ESEI: 0 };
        waktuUjian = 90; // 1h 30m
      } else if (kredit === 4) {
        totalSoalan = 42;
        questionDist = { OBJEKTIF: 40, SUBJEKTIF: 1, ESEI: 1 };
        waktuUjian = 120; // 2h
      } else {
        totalSoalan = 42;
        questionDist = { OBJEKTIF: 40, SUBJEKTIF: 1, ESEI: 1 };
        waktuUjian = 120;
      }
    } else {
      // Default fallback
      totalSoalan = 20;
      questionDist = { OBJEKTIF: 20, SUBJEKTIF: 0, ESEI: 0 };
      waktuUjian = 30;
    }

    // Calculate difficulty distribution (50%, 30%, 20%)
    const difficultyDist = this.calculateDifficultyDistribution(totalSoalan);

    // Calculate skill distribution (roughly equal, can be customized)
    const skillDist = this.calculateSkillDistribution(totalSoalan);

    return {
      pensijilan,
      kredit,
      totalSoalan,
      questionDistribution: questionDist,
      waktuUjian,
      difficultyDistribution: difficultyDist,
      skillDistribution: skillDist,
    };
  }

  /**
   * Calculate JSU Individu Distribution
   * JSU Individu = JSU Standard × 2
   */
  calculateJsuIndividu(
    pensijilan: JenisPensijilan,
    kredit: number,
  ): JsuIndividuCalculation {
    const standard = this.calculateJsuStandard(pensijilan, kredit);

    return {
      ...standard,
      totalSoalan: standard.totalSoalan * 2,
      questionDistribution: {
        OBJEKTIF: standard.questionDistribution.OBJEKTIF * 2,
        SUBJEKTIF: standard.questionDistribution.SUBJEKTIF * 2,
        ESEI: standard.questionDistribution.ESEI * 2,
      },
      difficultyDistribution: {
        RENDAH: standard.difficultyDistribution.RENDAH * 2,
        SEDERHANA: standard.difficultyDistribution.SEDERHANA * 2,
        TINGGI: standard.difficultyDistribution.TINGGI * 2,
      },
      skillDistribution: {
        FAKTA_TEORI: standard.skillDistribution.FAKTA_TEORI * 2,
        PROSEDUR: standard.skillDistribution.PROSEDUR * 2,
        SIKAP_KESELAMATAN: standard.skillDistribution.SIKAP_KESELAMATAN * 2,
      },
      multiplier: 2,
    };
  }

  /**
   * Calculate Difficulty Distribution
   * 50% RENDAH, 30% SEDERHANA, 20% TINGGI
   */
  private calculateDifficultyDistribution(totalSoalan: number): DifficultyDistribution {
    return {
      RENDAH: Math.round(totalSoalan * 0.5),
      SEDERHANA: Math.round(totalSoalan * 0.3),
      TINGGI: Math.round(totalSoalan * 0.2),
    };
  }

  /**
   * Calculate Skill Distribution
   * Roughly equal distribution, can be customized based on module requirements
   */
  private calculateSkillDistribution(totalSoalan: number): SkillDistribution {
    const perSkill = Math.floor(totalSoalan / 3);
    const remainder = totalSoalan % 3;

    return {
      FAKTA_TEORI: perSkill + (remainder > 0 ? 1 : 0),
      PROSEDUR: perSkill + (remainder > 1 ? 1 : 0),
      SIKAP_KESELAMATAN: perSkill,
    };
  }

  /**
   * Generate complete JSU breakdown by Topic, Difficulty, and Skill
   */
  generateJsuBreakdown(
    pensijilan: JenisPensijilan,
    kredit: number,
    topicWeightages: { topikId: string; nama: string; pemberat: number }[],
    jsuType: 'STANDARD' | 'INDIVIDU',
  ) {
    const calculation =
      jsuType === 'STANDARD'
        ? this.calculateJsuStandard(pensijilan, kredit)
        : this.calculateJsuIndividu(pensijilan, kredit);

    // Distribute questions across topics based on weightage
    const topicDistribution = topicWeightages.map((topic) => {
      const topicQuestions = Math.round(
        (calculation.totalSoalan * topic.pemberat) / 100,
      );

      // Distribute by difficulty
      const topicDifficulty = {
        RENDAH: Math.round(topicQuestions * 0.5),
        SEDERHANA: Math.round(topicQuestions * 0.3),
        TINGGI: Math.round(topicQuestions * 0.2),
      };

      // Distribute by skill
      const perSkill = Math.floor(topicQuestions / 3);
      const topicSkills = {
        FAKTA_TEORI: perSkill + (topicQuestions % 3 > 0 ? 1 : 0),
        PROSEDUR: perSkill + (topicQuestions % 3 > 1 ? 1 : 0),
        SIKAP_KESELAMATAN: perSkill,
      };

      return {
        topikId: topic.topikId,
        nama: topic.nama,
        pemberat: topic.pemberat,
        totalSoalan: topicQuestions,
        byDifficulty: topicDifficulty,
        bySkill: topicSkills,
      };
    });

    return {
      jsuType,
      ...calculation,
      topicDistribution,
    };
  }
}

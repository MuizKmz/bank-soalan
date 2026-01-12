// src/modules/jsu/jsu-rules.service.ts
import { Injectable } from '@nestjs/common';

export interface JsuRules {
  objektif: number;
  subjektif: number;
  esei: number;
  totalQuestions: number;
  examDuration: number; // minutes
  difficultyDistribution: {
    rendah: number; // 50%
    sederhana: number; // 30%
    tinggi: number; // 20%
  };
}

@Injectable()
export class JsuRulesService {
  /**
   * Get JSU Standard rules based on Pensijilan and Kredit
   * 
   * Standard Rules:
   * - Sijil ≤3: 20 Objektif, 30 min
   * - Sijil 4: 30 Objektif, 45 min
   * - Diploma ≤3: 40 Objektif + 1 Subjektif, 90 min
   * - Diploma 4: 40 Objektif + 1 Subjektif + 1 Esei, 120 min
   */
  getStandardRules(pensijilan: 'SIJIL' | 'DIPLOMA', kredit: number): JsuRules {
    let objektif = 0;
    let subjektif = 0;
    let esei = 0;
    let examDuration = 0;

    if (pensijilan === 'SIJIL') {
      if (kredit <= 3) {
        objektif = 20;
        examDuration = 30; // 30 minutes
      } else if (kredit === 4) {
        objektif = 30;
        examDuration = 45; // 45 minutes
      }
    } else if (pensijilan === 'DIPLOMA') {
      if (kredit <= 3) {
        objektif = 40;
        subjektif = 1;
        examDuration = 90; // 1h 30m
      } else if (kredit >= 4) {
        objektif = 40;
        subjektif = 1;
        esei = 1;
        examDuration = 120; // 2h
      }
    }

    const totalQuestions = objektif + subjektif + esei;

    return {
      objektif,
      subjektif,
      esei,
      totalQuestions,
      examDuration,
      difficultyDistribution: this.calculateDifficultyDistribution(totalQuestions),
    };
  }

  /**
   * Get JSU Individu rules (2× Standard)
   * Multiplies all question counts by 2
   */
  getIndividuRules(pensijilan: 'SIJIL' | 'DIPLOMA', kredit: number): JsuRules {
    const standardRules = this.getStandardRules(pensijilan, kredit);

    return {
      objektif: standardRules.objektif * 2,
      subjektif: standardRules.subjektif * 2,
      esei: standardRules.esei * 2,
      totalQuestions: standardRules.totalQuestions * 2,
      examDuration: standardRules.examDuration * 2, // Double the time as well
      difficultyDistribution: this.calculateDifficultyDistribution(standardRules.totalQuestions * 2),
    };
  }

  /**
   * Calculate difficulty distribution
   * 50% Rendah, 30% Sederhana, 20% Tinggi
   */
  private calculateDifficultyDistribution(totalQuestions: number) {
    return {
      rendah: Math.round(totalQuestions * 0.5), // 50%
      sederhana: Math.round(totalQuestions * 0.3), // 30%
      tinggi: Math.round(totalQuestions * 0.2), // 20%
    };
  }

  /**
   * Validate if question distribution matches the rules
   */
  validateDistribution(
    pensijilan: 'SIJIL' | 'DIPLOMA',
    kredit: number,
    jsuType: 'STANDARD' | 'INDIVIDU',
    distribution: { objektif: number; subjektif: number; esei: number },
  ): { isValid: boolean; errors: string[] } {
    const rules = jsuType === 'STANDARD' 
      ? this.getStandardRules(pensijilan, kredit)
      : this.getIndividuRules(pensijilan, kredit);

    const errors: string[] = [];

    if (distribution.objektif !== rules.objektif) {
      errors.push(`Objektif questions must be ${rules.objektif}, got ${distribution.objektif}`);
    }

    if (distribution.subjektif !== rules.subjektif) {
      errors.push(`Subjektif questions must be ${rules.subjektif}, got ${distribution.subjektif}`);
    }

    if (distribution.esei !== rules.esei) {
      errors.push(`Esei questions must be ${rules.esei}, got ${distribution.esei}`);
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Get rules summary as string for display
   */
  getRulesSummary(pensijilan: 'SIJIL' | 'DIPLOMA', kredit: number, jsuType: 'STANDARD' | 'INDIVIDU'): string {
    const rules = jsuType === 'STANDARD' 
      ? this.getStandardRules(pensijilan, kredit)
      : this.getIndividuRules(pensijilan, kredit);

    const parts: string[] = [];
    
    if (rules.objektif > 0) parts.push(`${rules.objektif} Objektif`);
    if (rules.subjektif > 0) parts.push(`${rules.subjektif} Subjektif`);
    if (rules.esei > 0) parts.push(`${rules.esei} Esei`);

    const duration = rules.examDuration >= 60 
      ? `${Math.floor(rules.examDuration / 60)}h ${rules.examDuration % 60}m`
      : `${rules.examDuration}m`;

    return `${parts.join(' + ')} | ${duration} | Total: ${rules.totalQuestions} questions`;
  }
}

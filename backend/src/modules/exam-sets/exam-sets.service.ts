// src/modules/exam-sets/exam-sets.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';

@Injectable()
export class ExamSetsService {
  constructor(private prisma: PrismaService) {}

  async generateExamSet(modulId: string, jsuSetId?: string) {
    // Verify modul exists
    const modul = await this.prisma.modul.findUnique({
      where: { id: modulId },
    });
    if (!modul) throw new NotFoundException('Modul not found');

    // Create exam set
    const examSet = await this.prisma.examSet.create({
      data: {
        nama: `Exam Set - ${modul.nama}`,
        modulId,
        jsuSetId,
        status: 'GENERATED',
      },
    });

    // Get approved items for this module
    const approvedItems = await this.prisma.itemBank.findMany({
      where: {
        modulId,
        status: 'APPROVED',
      },
      take: 50, // Limit to prevent memory issues
    });

    if (approvedItems.length === 0) {
      throw new BadRequestException('No approved items found for this module');
    }

    // Add items to exam set
    for (let i = 0; i < approvedItems.length; i++) {
      await this.prisma.setItem.create({
        data: {
          setId: examSet.id,
          itemId: approvedItems[i].id,
          nomorUrut: i + 1,
        },
      });
    }

    return this.findOne(examSet.id);
  }

  async findAll(skip = 0, take = 10) {
    const [examSets, total] = await Promise.all([
      this.prisma.examSet.findMany({
        skip,
        take,
        include: {
          setItems: {
            include: {
              item: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.examSet.count(),
    ]);

    return { data: examSets, total, skip, take };
  }

  async findOne(id: string) {
    const examSet = await this.prisma.examSet.findUnique({
      where: { id },
      include: {
        setItems: {
          include: {
            item: true,
          },
        },
        examSetVersions: true,
      },
    });

    if (!examSet) throw new NotFoundException('Exam set not found');
    return examSet;
  }

  async uploadExamSetVersion(
    id: string,
    pdfPath?: string,
    wordPath?: string,
    schemePath?: string,
  ) {
    const examSet = await this.findOne(id);

    const latestVersion = examSet.examSetVersions.length;
    const newVersion = latestVersion + 1;

    return this.prisma.examSetVersion.create({
      data: {
        setId: id,
        versi: newVersion,
        pdfPath,
        wordPath,
        schemePath,
      },
    });
  }

  async finalizeExamSet(id: string) {
    await this.findOne(id);

    return this.prisma.examSet.update({
      where: { id },
      data: { status: 'FINALIZED' },
    });
  }

  async archiveExamSet(id: string) {
    await this.findOne(id);

    return this.prisma.examSet.update({
      where: { id },
      data: { status: 'ARCHIVED' },
    });
  }
}

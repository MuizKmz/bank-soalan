// src/modules/noss/noss.service.ts
import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateNossDto } from './dto/create-noss.dto';
import { UpdateNossDto } from './dto/update-noss.dto';

@Injectable()
export class NossService {
  constructor(private prisma: PrismaService) {}

  async create(createNossDto: CreateNossDto) {
    const existing = await this.prisma.noss.findUnique({
      where: { kod: createNossDto.kod },
    });

    if (existing) {
      throw new ConflictException('NOSS code already exists');
    }

    return this.prisma.noss.create({
      data: createNossDto,
    });
  }

  async findAll(skip: number = 0, take: number = 10) {
    const [data, total] = await Promise.all([
      this.prisma.noss.findMany({
        skip: Number(skip),
        take: Number(take),
        include: {
          kursus: {
            select: {
              id: true,
              kod: true,
              nama: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.noss.count(),
    ]);

    return { data, total, skip, take };
  }

  async findOne(id: string) {
    const noss = await this.prisma.noss.findUnique({
      where: { id },
      include: {
        kursus: true,
      },
    });

    if (!noss) {
      throw new NotFoundException('NOSS not found');
    }

    return noss;
  }

  async update(id: string, updateNossDto: UpdateNossDto) {
    await this.findOne(id);

    if (updateNossDto.kod) {
      const existing = await this.prisma.noss.findFirst({
        where: {
          kod: updateNossDto.kod,
          NOT: { id },
        },
      });

      if (existing) {
        throw new ConflictException('NOSS code already exists');
      }
    }

    return this.prisma.noss.update({
      where: { id },
      data: updateNossDto,
    });
  }

  async remove(id: string) {
    // Verify NOSS exists
    await this.findOne(id);

    // Check if there are related Kursus records
    const relatedKursus = await this.prisma.kursus.count({
      where: { nossId: id },
    });

    if (relatedKursus > 0) {
      throw new BadRequestException(
        `Cannot delete NOSS. It is being used by ${relatedKursus} course(s). Please delete or reassign those courses first.`,
      );
    }

    return this.prisma.noss.delete({
      where: { id },
    });
  }
}

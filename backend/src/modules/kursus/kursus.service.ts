// src/modules/kursus/kursus.service.ts
import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateKursusDto } from './dto/create-kursus.dto';
import { UpdateKursusDto } from './dto/update-kursus.dto';

@Injectable()
export class KursusService {
  constructor(private prisma: PrismaService) {}

  async create(createKursusDto: CreateKursusDto) {
    const existing = await this.prisma.kursus.findUnique({
      where: { kod: createKursusDto.kod },
    });

    if (existing) {
      throw new ConflictException('Kursus code already exists');
    }

    return this.prisma.kursus.create({
      data: createKursusDto,
      include: {
        noss: true,
        moduls: true,
      },
    });
  }

  async findAll(skip: number = 0, take: number = 10, nossId?: string) {
    const where = nossId ? { nossId } : {};

    const [data, total] = await Promise.all([
      this.prisma.kursus.findMany({
        where,
        skip: Number(skip),
        take: Number(take),
        include: {
          noss: true,
          moduls: {
            select: {
              id: true,
              kod: true,
              nama: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.kursus.count({ where }),
    ]);

    return { data, total, skip, take };
  }

  async findOne(id: string) {
    const kursus = await this.prisma.kursus.findUnique({
      where: { id },
      include: {
        noss: true,
        moduls: {
          include: {
            kredit: true,
            pensijilan: true,
          },
        },
      },
    });

    if (!kursus) {
      throw new NotFoundException('Kursus not found');
    }

    return kursus;
  }

  async update(id: string, updateKursusDto: UpdateKursusDto) {
    await this.findOne(id);

    if (updateKursusDto.kod) {
      const existing = await this.prisma.kursus.findFirst({
        where: {
          kod: updateKursusDto.kod,
          NOT: { id },
        },
      });

      if (existing) {
        throw new ConflictException('Kursus code already exists');
      }
    }

    return this.prisma.kursus.update({
      where: { id },
      data: updateKursusDto,
      include: {
        noss: true,
        moduls: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    // Check if there are related Modul records
    const relatedModuls = await this.prisma.modul.count({
      where: { kursusId: id },
    });

    if (relatedModuls > 0) {
      throw new BadRequestException(
        `Cannot delete Kursus. It is being used by ${relatedModuls} module(s). Please delete or reassign those modules first.`,
      );
    }

    return this.prisma.kursus.delete({
      where: { id },
    });
  }
}

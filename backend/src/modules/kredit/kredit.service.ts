// src/modules/kredit/kredit.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class KreditService {
  constructor(private prisma: PrismaService) {}

  async findAll(skip = 0, take = 100) {
    const [data, total] = await Promise.all([
      this.prisma.kredit.findMany({
        skip,
        take,
        orderBy: { jumlahKredit: 'asc' },
      }),
      this.prisma.kredit.count(),
    ]);

    return {
      data,
      total,
      skip,
      take,
    };
  }
}

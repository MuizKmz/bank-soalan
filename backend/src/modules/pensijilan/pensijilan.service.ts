// src/modules/pensijilan/pensijilan.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class PensijilanService {
  constructor(private prisma: PrismaService) {}

  async findAll(skip = 0, take = 100) {
    const [data, total] = await Promise.all([
      this.prisma.pensijilan.findMany({
        skip,
        take,
        orderBy: { jenis: 'asc' },
      }),
      this.prisma.pensijilan.count(),
    ]);

    return {
      data,
      total,
      skip,
      take,
    };
  }
}

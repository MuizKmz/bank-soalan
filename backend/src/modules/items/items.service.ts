// src/modules/items/items.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateItemDto } from './dto/create-item.dto';
import { ItemStatus } from '@prisma/client';

@Injectable()
export class ItemsService {
  constructor(private prisma: PrismaService) {}

  async createItem(createItemDto: CreateItemDto) {
    const { modulId, topikId, pertanyaan, jenis, tingkatKesulitan, skillCategory } =
      createItemDto;

    // Verify modul exists
    const modul = await this.prisma.modul.findUnique({
      where: { id: modulId },
    });
    if (!modul) throw new NotFoundException('Modul not found');

    return this.prisma.itemBank.create({
      data: {
        modulId,
        topikId,
        pertanyaan,
        jenis,
        tingkatKesulitan,
        skillCategory,
        status: ItemStatus.DRAFT,
      },
      include: {
        modul: true,
        comments: true,
        files: true,
      },
    });
  }

  async findAll(
    skip = 0,
    take = 10,
    modulId?: string,
    status?: ItemStatus,
    topikId?: string,
    tingkatKesulitan?: string,
    skillCategory?: string,
    jenis?: string,
    searchQuery?: string,
  ) {
    const where: any = {};
    if (modulId) where.modulId = modulId;
    if (status) where.status = status;
    if (topikId) where.topikId = topikId;
    if (tingkatKesulitan) where.tingkatKesulitan = tingkatKesulitan;
    if (skillCategory) where.skillCategory = skillCategory;
    if (jenis) where.jenis = jenis;
    
    // Full-text search on pertanyaan field
    if (searchQuery) {
      where.pertanyaan = {
        contains: searchQuery,
        mode: 'insensitive',
      };
    }

    const [items, total] = await Promise.all([
      this.prisma.itemBank.findMany({
        where,
        skip,
        take,
        include: {
          modul: true,
          comments: {
            include: {
              user: {
                select: {
                  id: true,
                  nama: true,
                  email: true,
                },
              },
            },
          },
          files: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.itemBank.count({ where }),
    ]);

    return { data: items, total, skip, take };
  }

  async findOne(id: string) {
    const item = await this.prisma.itemBank.findUnique({
      where: { id },
      include: {
        modul: true,
        comments: {
          include: {
            user: true,
          },
        },
        files: true,
      },
    });

    if (!item) throw new NotFoundException('Item not found');
    return item;
  }

  async updateItem(id: string, updateData: any) {
    await this.findOne(id);

    return this.prisma.itemBank.update({
      where: { id },
      data: updateData,
      include: {
        modul: true,
        comments: true,
        files: true,
      },
    });
  }

  async submitForReview(id: string) {
    await this.findOne(id);

    return this.prisma.itemBank.update({
      where: { id },
      data: { status: ItemStatus.SUBMITTED_FOR_REVIEW },
    });
  }

  async approveItem(id: string) {
    await this.findOne(id);

    return this.prisma.itemBank.update({
      where: { id },
      data: { status: ItemStatus.APPROVED },
    });
  }

  async rejectItem(id: string) {
    await this.findOne(id);

    return this.prisma.itemBank.update({
      where: { id },
      data: { status: ItemStatus.REJECTED },
    });
  }

  async addComment(itemId: string, userId: string, komentar: string) {
    await this.findOne(itemId);

    return this.prisma.itemComment.create({
      data: {
        itemId,
        userId,
        komentar,
      },
      include: {
        user: {
          select: {
            id: true,
            nama: true,
            email: true,
          },
        },
      },
    });
  }

  async deleteItem(id: string) {
    await this.findOne(id);

    return this.prisma.itemBank.delete({
      where: { id },
    });
  }

  /**
   * Bulk upload items from JSON array
   */
  async bulkCreateItems(items: CreateItemDto[]) {
    const results = {
      successful: [],
      failed: [],
    };

    for (const item of items) {
      try {
        const created = await this.createItem(item);
        results.successful.push({ item: created });
      } catch (error) {
        results.failed.push({
          item,
          error: error.message,
        });
      }
    }

    return {
      total: items.length,
      successful: results.successful.length,
      failed: results.failed.length,
      results,
    };
  }
}

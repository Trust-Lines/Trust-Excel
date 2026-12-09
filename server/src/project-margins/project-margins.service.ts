import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpsertProjectMarginDto } from './project-margins.dto';

@Injectable()
export class ProjectMarginsService {
  constructor(private prisma: PrismaService) {}

  async list() {
    const rows = await this.prisma.projectMargin.findMany({
      where: { value: { not: null } },
      select: { projectId: true, typeKey: true, value: true },
    });
    return rows.map((r) => ({ projectId: r.projectId, typeKey: r.typeKey, value: r.value != null ? Number(r.value) : null }));
  }

  async upsert(dto: UpsertProjectMarginDto, userId?: string) {
    const project = await this.prisma.project.findUnique({ where: { id: dto.projectId }, select: { id: true } });
    if (!project) throw new NotFoundException('Project not found');

    const value = dto.value === undefined || dto.value === null ? null : dto.value;
    if (value === null) {
      await this.prisma.projectMargin.deleteMany({ where: { projectId: dto.projectId, typeKey: dto.typeKey } });
      return { projectId: dto.projectId, typeKey: dto.typeKey, value: null };
    }
    const row = await this.prisma.projectMargin.upsert({
      where: { projectId_typeKey: { projectId: dto.projectId, typeKey: dto.typeKey } },
      create: { projectId: dto.projectId, typeKey: dto.typeKey, value, updatedByUserId: userId || null },
      update: { value, updatedByUserId: userId || null },
    });
    return { projectId: row.projectId, typeKey: row.typeKey, value: row.value != null ? Number(row.value) : null };
  }
}

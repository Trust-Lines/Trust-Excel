import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { ProjectMarginsController } from './project-margins.controller';
import { ProjectMarginsService } from './project-margins.service';

@Module({
  imports: [PrismaModule],
  controllers: [ProjectMarginsController],
  providers: [ProjectMarginsService],
})
export class ProjectMarginsModule {}

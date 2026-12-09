import { Controller, Get, Put, Body, UseGuards, Request, ValidationPipe, UsePipes, ForbiddenException } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ProjectMarginsService } from './project-margins.service';
import { UpsertProjectMarginDto } from './project-margins.dto';
import { canAccessProjectMargin, PROJECT_MARGIN_PAGE_KEY } from './project-margins.access';

@Controller('project-margins')
@UseGuards(JwtAuthGuard)
export class ProjectMarginsController {
  constructor(private readonly service: ProjectMarginsService) {}

  private assertAccess(req: any) {
    if (!canAccessProjectMargin(req.user)) {
      throw new ForbiddenException({ code: 'ACCESS_DENIED', pageKey: PROJECT_MARGIN_PAGE_KEY, message: 'Access denied' });
    }
  }

  @Get()
  list(@Request() req: any) {
    this.assertAccess(req);
    return this.service.list();
  }

  @Put()
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  upsert(@Body() dto: UpsertProjectMarginDto, @Request() req: any) {
    this.assertAccess(req);
    return this.service.upsert(dto, req.user?.userId || req.user?.id);
  }
}

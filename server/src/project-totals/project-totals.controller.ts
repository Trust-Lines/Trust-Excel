import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { applyOptInColumns } from '../common/helpers/opt-in-columns';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PageAccessGuard } from '../auth/guards/page-access.guard';
import { RequirePageAccess } from '../auth/decorators/page-access.decorator';
import { ProjectTotalsService } from './project-totals.service';

@Controller('project-totals')
@UseGuards(JwtAuthGuard, PageAccessGuard)
@RequirePageAccess('suppliers_vendors')
export class ProjectTotalsController {
  constructor(private readonly service: ProjectTotalsService) {}

  @Get()
  getProjectTotals(@Request() req: any) {
    // PO / USD is opt-in: only roles allowed to see it in Projects get PO totals at all
    const role = req.user?.role;
    const hidden: string[] = (role?.roleColumnVisibility || [])
      .filter((cv: any) => cv.isHidden)
      .map((cv: any) => cv.columnKey);
    applyOptInColumns(role?.roleColumnVisibility || [], hidden, !!role?.isSystem);
    return this.service.getProjectTotals(!!role && !hidden.includes('poUsd'));
  }
}

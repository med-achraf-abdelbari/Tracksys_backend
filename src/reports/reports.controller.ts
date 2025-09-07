import {
  Controller,
  Get,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { ProjectSummaryQueryDto, MaterialUsageQueryDto, ResourcePerformanceQueryDto } from './dto/report.dto';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../common/enums';

@ApiTags('Reports')
@Controller('reports')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('project-summary')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Get project summary report' })
  @ApiResponse({ status: 200, description: 'Project summary report generated successfully' })
  getProjectSummary(@Query() query: ProjectSummaryQueryDto) {
    return this.reportsService.getProjectSummaryReport(query);
  }

  @Get('material-usage')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Get material usage report' })
  @ApiResponse({ status: 200, description: 'Material usage report generated successfully' })
  getMaterialUsage(@Query() query: MaterialUsageQueryDto) {
    return this.reportsService.getMaterialUsageReport(query);
  }

  @Get('resource-performance')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Get resource performance report' })
  @ApiResponse({ status: 200, description: 'Resource performance report generated successfully' })
  getResourcePerformance(@Query() query: ResourcePerformanceQueryDto) {
    return this.reportsService.getResourcePerformanceReport(query);
  }
}

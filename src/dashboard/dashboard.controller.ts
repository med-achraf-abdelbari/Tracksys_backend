import { Controller, Get, UseGuards, Query } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';

@ApiTags('Dashboard')
@Controller('dashboard')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Get dashboard statistics' })
  @ApiResponse({ status: 200, description: 'Dashboard stats retrieved successfully' })
  getStats() {
    return this.dashboardService.getStats();
  }

  @Get('project-progress')
  @ApiOperation({ summary: 'Get project progress overview' })
  @ApiResponse({ status: 200, description: 'Project progress data retrieved successfully' })
  getProjectProgress() {
    return this.dashboardService.getProjectProgress();
  }

  @Get('resource-utilization')
  @ApiOperation({ summary: 'Get resource utilization data' })
  @ApiResponse({ status: 200, description: 'Resource utilization data retrieved successfully' })
  getResourceUtilization() {
    return this.dashboardService.getResourceUtilization();
  }

  @Get('recent-activities')
  @ApiOperation({ summary: 'Get recent system activities' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Recent activities retrieved successfully' })
  getRecentActivities(@Query('limit') limit?: number) {
    return this.dashboardService.getRecentActivities(limit);
  }
}
